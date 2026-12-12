# Skill 01 preflight in Rust

Experimental port of the JavaScript preflight at 6da648c88345ef9a18614b9685fa6202cb35e621. The installed skill and JavaScript CLI are unchanged.

From the repository root, with Rust and Cargo installed (tested with 1.88.0):

```sh
cd experiments/preflight-rust
cargo build --locked
printf '%s\n' '{"prompt":"We have chosen Rust."}' | ./target/debug/preflight
cargo test --locked
node compare.mjs
```

The first build fetches regex, serde_json and their locked dependencies. The binary runs offline without Node. The optional comparison uses Node 22+ and accepts a binary path if the build directory differs.

Supply one UTF-8 JSON object containing a prompt string and optional context string. Output follows the existing preflight 1.0.0 schema. Offsets count UTF-16 code units from zero with exclusive ends. Key order differs from JavaScript. Use well-formed Unicode since Rust strings cannot represent isolated UTF-16 surrogates.

The same conservative rules and limitations apply as described in [the original report](../../tests/skill01/preflight.md). Keep the complete input for Skill 01. The evidence alone cannot establish intent or permission.

Four Rust tests passed. The comparison checked 14 existing prompts and 25 additional inputs, running Rust twice per input. All 39 matched the parsed JavaScript result and passed the JavaScript source validator. The 47 existing focused Node checks also passed. These checks establish agreement on this sample only. No accuracy or performance advantage was measured. Keep the port experimental while the rules are duplicated.

## Run the prebuilt executable

From experiments/preflight-rust on x86-64 Linux (including compatible WSL2 distributions) with glibc 2.34+ and libgcc_s:

```sh
sha256sum -c dist/SHA256SUMS &&
mkdir -p target/prebuilt &&
tar -xzf dist/preflight-linux-x86_64.tar.gz -C target/prebuilt &&
printf '%s\n' '{"prompt":"We have chosen Rust."}' | ./target/prebuilt/preflight
```

This archive contains the executable built from a086f602cc0aa09ab748d7b5f14c06f9d966dc05 with Rust 1.88.0 on Debian 13. It runs without Cargo, Node or Python. For a native Windows or ARM build, compile from source on the target platform.

Build command after fetching the locked dependencies:

```sh
CARGO_PROFILE_RELEASE_STRIP=symbols CARGO_PROFILE_RELEASE_OPT_LEVEL=s cargo build --locked --offline --release
```
