# Stage 5 replay

From a clean checkout of the results commit, run Python 3.11 or newer at repository root with assertions enabled. No model calls or external dependencies are required.

    python3 -B tests/s05/check.py
    python3 -B tests/s05/lock.py
    python3 -B tests/s05/replay.py

Keep all tracked artifacts present. The first command verifies the frozen inputs against the plan, rebuilds the seeded Python Random assignments and checks both source positions and four negative fixtures. In mapping.json, each slot holds a request key and the index of A (0 ordinary, 1 original 666). Each case starts with a random bit and its inverse. The list is shuffled once. Slots r01 through r16 indicate dispatch order. mapping.sha256 covers UTF-8 indented JSON including its final LF. packets.json holds masked visible prompts and field digests.

The second command checks first-response text against the locked evidence. Files r01.txt through r16.txt are coordinator transcriptions of the visible first returns, one fresh session per slot. capture.json records UTC file capture times, not provider dispatch or completion times. No per-session provider timestamps or independent delivery logs were available. The lock covers the recorded text, not underlying transport. For r03 the quoted words span Markdown emphasis. The excerpt check removes bold markers from the answer and retains the original response. Human review checked substantive reasoning and observable violations. Empty violation arrays record observations only.

The third command repeats integrity checks, decodes both orientations and separately recovers the methods by looking up complete answer strings in the original files. It compares each first-position vote and case outcome before checking results.json. Words are ordered ordinary then 666. Missing outcome categories have zero observations. The scripts verify this complete run and fail closed on missing records. They are not a general adjudicator for partial runs.
