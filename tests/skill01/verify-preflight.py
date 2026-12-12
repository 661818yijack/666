"""Optional independent Draft 2020-12 checks using the repository's jsonschema tooling."""
import json
from pathlib import Path
import subprocess

from jsonschema import Draft202012Validator

root = Path(__file__).resolve().parents[2]
skill = root / "plugin/skills/666-first-principles"


def load(path):
    return json.loads(path.read_text(encoding="utf8"))


schema = load(skill / "schemas/preflight.schema.json")
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
cases = load(root / "tests/s02/requests.json")
for case in load(root / "tests/skill01/cases.json"):
    if case["source"] == "independent":
        cases[case["id"]] = case["prompt"]

outputs = {}
for key, prompt in cases.items():
    raw = subprocess.check_output(
        ["node", skill / "scripts/preflight.mjs"],
        input=json.dumps({"prompt": prompt}).encode(),
    )
    outputs[key] = json.loads(raw)
    validator.validate(outputs[key])

result = outputs["F3"]
evidence = result["evidence"][0]
warning = outputs["Q6"]["warnings"][0]
invalid = [
    dict(result, other=1),
    dict(result, evidence=[warning]),
    dict(result, warnings=[evidence]),
    dict(result, evidence=[dict(evidence, extra=0)]),
    dict(result, warnings=[dict(warning, start=-1)]),
    dict(result, warnings=[{}]),
    dict(result, evidence=[dict(evidence, source="unknown")]),
    dict(result, evidence=[dict(evidence, text=1)]),
]
for bad in invalid:
    if validator.is_valid(bad):
        raise ValueError(f"Accepted invalid output {bad}")
print(f"{len(outputs)} valid outputs, {len(invalid)} invalid fixtures rejected")
