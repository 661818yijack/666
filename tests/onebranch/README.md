# One forward branch · v1

Run from this directory with Python 3.11+ and jsonschema 4 (tested on 3.12.16 and 4.26.0). Keep the repository layout. Use a local filesystem with hard links and one writer per run directory.

    python3 -B test_engine.py
    python3 -B replay.py run
    python3 -B replay.py run | cmp - replay.json

The first command creates temporary fixtures. The second is read-only and makes no model calls. Compare its printed summary to the saved file. The controller also revalidates previously recorded attempts on resume. Never point a new experiment at the archived run.

## Adapter

For a separately authorized new run, use a fresh directory. Pass a model command that reads the generated UTF-8 prompt on stdin, writes one JSON object on stdout and exits successfully. Supply credentials through your own environment, outside the evidence directory.

    python3 -B engine.py auto NEW_DIRECTORY MODEL_COMMAND

The loop invokes the command once per attempt with a 120-second timeout. The interactive equivalent starts with the following command.

    python3 -B engine.py next NEW_DIRECTORY

Send the printed prompt to the model. Supply its original JSON response through stdin.

    python3 -B engine.py reply NEW_DIRECTORY < RESPONSE_FILE

Each submission prints either the next generated prompt or the terminal result. The Work Mode bridge used this mode with the active assistant generating each object and the host serializing it to compact JSON. No nested inference endpoint or automatic model service was available. Automation of process invocation was tested with a fixture command. Do not confuse a fixture with model evidence.

The same directory resumes a committed prefix. A pending request with no response is held for recovery of that original output. Use the same adapter. For a pending command run, restore the missing original stdout as NN.raw with exclusive creation and rerun auto. Do not replay a paid invocation to recover missing data. An external command failure may leave only a diagnostic. Treat missing original data as interrupted. Single-writer file publication protects against overwrites, not concurrent operators or power loss.

## Reading records

input.json holds the frozen question, metadata and root. NN.request and NN.raw contain the generated prompt and serialized response. NN.json records hashes, attempt status, alternatives, selections and child. Chain hashes cover canonical UTF-8 JSON with sorted keys, no extra spaces. Terminal metadata is separately hashed by replay. Generated IDs are owned by the controller. All valid transition numbers are integer basis points. The run basis and source apply to every estimate. The transition's shared horizon and assumption apply to all its actions and outcomes. A child carries all preceding premises. Only the root question is supplied evidence.

Generate the versioned JSON Schema with make_schema.py. Its default entry validates model responses. Named definitions cover state, transition and stop. The reader enforces cross-record constraints. Unknown action estimates require a stop. Unavailable outcome distributions use a typed stop instead of fabricated categories. Optional cost is text. Measured claims are outside this contract. Direction, candidate sequence and the open decision are fixed at the run level. Phase meaning and real-world causality require human inspection.

The verifier reconstructs live selections and state links without calling resolve or run. It shares the schema, source, prompt and serialization helpers. For failed fixture attempts it verifies the recorded failure envelope and hashes rather than separately diagnosing every parser error. A valid replay of a failed run still reports failed.
