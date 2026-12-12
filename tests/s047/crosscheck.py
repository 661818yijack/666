"""Independently score accepted states from raw logs using Python standard library."""
import json
import sys
from pathlib import Path
from independent import evaluate

if not __debug__:
    sys.exit("Assertions must be enabled")
folder = Path(__file__).resolve().parent
data = lambda name: json.loads((folder / name).read_text(encoding="utf-8"))
tasks = data("tasks.json")
raw = [json.loads(line) for line in (folder / "trials.jsonl").read_text(encoding="utf-8").splitlines()]
results = data("results.json")
rows = {r["run"]: r for r in results["results"]}
assert len(raw) == len(rows) == 24
assert set(rows) == {x[0]["run"] for x in raw}
attempts = 0
for t in tasks:
    tables = []
    for log in raw:
        name = log[0]["run"]
        if not name.startswith(t["id"]):
            continue
        assert rows[name]["table"] == log[-1]["next"]["table"]
        for n, line in enumerate(log[2::2]):
            assert line["action"] == "advance"
            assert line["next"]["table"] == log[2*n+1]["args"][0]
            tables.append({"run": [name, n], "table": line["next"]["table"].split("/")})
    result = evaluate(t, tables)
    assert result["coverage"]["hidden"] == 24
    assert result["partial_count"] == 12 and result["conflicts"]["partial_gold"] == 0
    baselines = next(x for x in results["inputs"] if x["id"] == t["id"])
    for src, dst in [("self", "base"), ("analog", "analog"), ("partial", "draft")]:
        for metric in ("active", "hidden"):
            assert result["scores"][src][metric] == baselines[dst][metric]
    for x in result["runs"]:
        name, n = x["run"]
        a = rows[name]["attempts"][n]
        assert (x["active"], x["hidden"]) == (a["active"], a["hidden"])
        assert x["lost_active"] == x["lost_hidden"] == 0
        attempts += 1
assert attempts == 50
print("Python independently matched all 50 retained revisions, 24 sessions and 18 baselines.")
