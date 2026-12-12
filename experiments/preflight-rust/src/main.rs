use regex::Regex;
use serde_json::{json, Value};
use std::io;

fn trim(s: &str) -> &str {
    s.trim_matches(|c: char| c == '\u{feff}' || (c.is_whitespace() && c != '\u{85}'))
}

// ASCII folding preserves byte positions and matches the JS non-Unicode /i rules.
fn pattern(s: &str) -> Regex {
    Regex::new(&s.to_ascii_lowercase()).expect("invalid built-in rule")
}

fn preflight(prompt: &str, context: &str) -> Value {
    let product = pattern(r"^we need an? (?:(?:csv|json|xml) )?(?:checker|parser|validator)$");
    let rules = [
        ("stated_goal", product.clone()),
        (
            "constraint",
            pattern(r"(?:^|, and )(a full investigation takes (?:half a day|[0-9]+ hours?))$"),
        ),
        (
            "constraint",
            pattern(
                r"^we can afford (?:one|[0-9]+) (?:such )?(?:investigations?|reviews?) per (?:week|day)$",
            ),
        ),
        (
            "constraint",
            pattern(r"^the (?:reporting|sales) guide excludes (?:them|cancelled orders)$"),
        ),
        (
            "constraint",
            pattern(r"^(?:do not change languages|不要改变截止日期)$"),
        ),
        (
            "observation",
            pattern(
                r"^(?:a|the) model (?:left|included) cancelled orders in (?:a|the) sales total$",
            ),
        ),
        (
            "observation",
            pattern(r"^the parser (?:already )?passed tests$"),
        ),
        (
            "stated_unknown",
            pattern(r"^(?:we have the wrong output but )?(no record of what the model saw)$"),
        ),
        (
            "stated_goal",
            pattern(r"^make (?:this|my) message less harsh$"),
        ),
    ];
    let language = "(?:typescript|python|rust|go)";
    let settled = pattern(&format!(
        "^(?:we have (?:now )?chosen|our current choice is) {language}(?: for this release)?$"
    ));
    let open = pattern(&format!(
        "^the choice between {language} and {language} (?:is|remains) open$"
    ));
    let previous = pattern(&format!("^we (?:previously chose|had chosen) {language}$"));
    let background = pattern(
        r"^(?:we have a tested [a-z0-9_]+ parser(?: and a release pipeline that ships [a-z0-9_]+ tools)?|either language can be deployed)$",
    );
    let followup = pattern(
        r"^give me the (?:language|implementation step)(?: to use)?(?: and the first implementation step)?(?:, with a brief reason)?$",
    );
    let approval = pattern(r"^(?:sounds good, )?(go ahead with that)$");
    let proposal = pattern(r"^proposal: (?:run the tests|add a csv checker|update the parser)\.?$");
    let has_proposal = proposal.is_match(&trim(context).to_ascii_lowercase());
    let parts = Regex::new(r"[^.!?。！？\r\n]+[.!?。！？]?").unwrap();
    let quoted = Regex::new(r#"["'“”‘’「」『』`>]"#).unwrap();
    let mut evidence = vec![];
    let mut warnings = vec![];

    for (source, raw) in [("context", context), ("prompt", prompt)] {
        if quoted.is_match(raw) {
            continue;
        }
        let segments: Vec<_> = parts.find_iter(raw).collect();
        let statements: Vec<_> = segments
            .iter()
            .map(|m| {
                let s = trim(m.as_str());
                s.strip_suffix(['.', '!', '。', '！'])
                    .unwrap_or(s)
                    .to_ascii_lowercase()
            })
            .collect();
        // Advance once through each source, counting JS code units, not Rust bytes.
        let (mut byte, mut units) = (0, 0);
        for (i, s) in statements.iter().enumerate() {
            let part = segments[i];
            units += raw[byte..part.start()].encode_utf16().count();
            byte = part.start();
            let original = trim(part.as_str());
            let mut add = |kind: &str, range: std::ops::Range<usize>| {
                let text = &original[range];
                let prefix = part.as_str().find(text).unwrap();
                let start = units + part.as_str()[..prefix].encode_utf16().count();
                let end = start + text.encode_utf16().count();
                let item =
                    json!({ "kind":kind, "source":source, "text":text, "start":start, "end":end });
                if kind == "unresolved_reference" {
                    warnings.push(item)
                } else {
                    evidence.push(item)
                }
            };
            for (kind, rule) in &rules {
                if let Some(c) = rule.captures(s) {
                    add(kind, c.get(1).unwrap_or_else(|| c.get(0).unwrap()).range());
                }
            }
            if source != "prompt" {
                continue;
            }
            if !has_proposal {
                if let Some(c) = approval.captures(s) {
                    add("unresolved_reference", c.get(1).unwrap().range());
                }
            }
            if statements.len() > 5 {
                continue;
            }
            let before = &statements[..i];
            let after = &statements[i + 1..];
            if !after.is_empty() && !(after.len() == 1 && followup.is_match(&after[0])) {
                continue;
            }
            let brief = before
                .iter()
                .all(|x| product.is_match(x) || background.is_match(x));
            if !brief && !(i == 1 && previous.is_match(&before[0])) {
                continue;
            }
            if settled.is_match(s) {
                add("settled_decision", 0..s.len());
            }
            if open.is_match(s) {
                add("open_decision", 0..s.len());
            }
        }
    }
    json!({"schema_version":"1.0.0","evidence":evidence,"warnings":warnings})
}

fn run(input: &Value) -> Result<Value, &'static str> {
    let prompt = input["prompt"].as_str().ok_or("expected prompt string")?;
    let context = match input.get("context") {
        None => "",
        Some(x) => x.as_str().ok_or("expected context string")?,
    };
    Ok(preflight(prompt, context))
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let input = serde_json::from_reader(io::stdin().lock())?;
    println!("{}", run(&input)?);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn utf16_and_original_case() {
        let output = preflight("🙂。不要改变截止日期。", "The parser passed tests.");
        assert_eq!(output["evidence"][0]["text"], "The parser passed tests");
        assert_eq!(
            output["evidence"][1],
            json!({"source":"prompt","text":"不要改变截止日期","kind":"constraint","start":3,"end":11})
        );
    }

    #[test]
    fn approval_requires_context() {
        let p = "Sounds good, go ahead with that.";
        assert_eq!(preflight(p, "")["warnings"][0]["start"], 13);
        assert_eq!(
            preflight(p, "Proposal: run the tests.")["warnings"],
            json!([])
        );
    }

    #[test]
    fn decisions() {
        for (p, kind) in [
            ("We have chosen Rust.", "settled_decision"),
            ("The choice between Rust and Go is open.", "open_decision"),
        ] {
            assert_eq!(preflight(p, "")["evidence"][0]["kind"], kind);
        }
        for p in [
            "We might choose Go.",
            "We have chosen Rust. That decision was reversed.",
            "“We have chosen Go.”",
        ] {
            assert_eq!(preflight(p, "")["evidence"], json!([]));
        }
    }

    #[test]
    fn reject_bad_input() {
        for input in [
            json!({}),
            json!({"prompt":false}),
            json!({"prompt":"","context":null}),
        ] {
            assert!(run(&input).is_err());
        }
    }
}
