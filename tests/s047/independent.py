"""Independent full-trace scorer. Run as independent.py [tasks.json [tables.json]]."""
import json
import sys
from collections import Counter, defaultdict
from itertools import product
from pathlib import Path

EVENTS = "abcd"
STATES = "012345"
SELF = "".join(s * 4 for s in STATES)
SHORT = [w for n in (1, 2, 3) for w in product(range(4), repeat=n)]
LONG = list(product(range(4), repeat=7))


def flatten(rows, partial=False):
    if len(rows) != 6 or any(len(row) != 4 for row in rows):
        raise ValueError(f"Bad table shape {rows!r}")
    cells = [str(x) for row in rows for x in row]
    if any(x not in list(STATES) + (["?"] if partial else []) for x in cells):
        raise ValueError(f"Bad destination in {rows!r}")
    return "".join(cells)


def cells(mask):
    return [str(i // 4) + EVENTS[i % 4] for i in range(24) if mask & (1 << i)]


def difference(a, b):
    return sum(1 << i for i, (x, y) in enumerate(zip(a, b)) if x != y)


def paths(gold, words):
    # A candidate agrees throughout a word iff it agrees at every cell on
    # the gold path. The first differing cell already breaks the trace.
    counts, covered = Counter(), 0
    for word in words:
        state = mask = 0
        for event in word:
            i = 4 * state + event
            mask |= 1 << i
            state = gold[i]
        counts[mask] += 1
        covered |= mask
    return counts, covered


def evaluate(task, runs):
    gold = flatten(task["gold"])
    analog = flatten(task["analog"])
    partial = flatten(task["partial"], partial=True)
    known = difference(partial, "?" * 24)
    filled = "".join(s if x == "?" else x for s, x in zip(SELF, partial))
    probe = tuple(EVENTS.index(x) for x in task["probe"])
    if len(probe) != 6:
        raise ValueError("Probe must have length six")
    reached = {0}
    dest = tuple(map(int, gold))
    for _ in range(5):
        reached |= {dest[4 * s + e] for s in reached for e in range(4)}
    active, a = paths(dest, SHORT + [probe[:n] for n in (4, 5, 6)])
    hidden, h = paths(dest, LONG)
    coverage = {"active": a, "hidden": h, "both": a & h,
                "active_only": a & ~h, "hidden_only": h & ~a}
    conflicts = {"analog_gold": difference(analog, gold),
                 "partial_gold": known & difference(partial, gold),
                 "analog_partial": known & difference(analog, partial)}
    baseline = difference(SELF, gold)

    def score(table):
        wrong = difference(table, gold)
        result = {}
        for name, counts in (("active", active), ("hidden", hidden)):
            result[name] = sum(n for mask, n in counts.items() if not mask & wrong)
            result["lost_" + name] = sum(n for mask, n in counts.items()
                                         if mask & wrong and not mask & baseline)
        return result

    return {
        "id": task["id"], "reachable_count": len(reached), "reachable_states": sorted(reached),
        "active_tests": active.total(), "hidden_tests": hidden.total(),
        "coverage": {k: v.bit_count() for k, v in coverage.items()},
        "covered_cells": {k: cells(v) for k, v in coverage.items()},
        "partial_count": known.bit_count(), "partial_cells": cells(known),
        "partial_coverage": {k: (v & known).bit_count() for k, v in coverage.items()},
        "conflicts": {k: v.bit_count() for k, v in conflicts.items()},
        "conflicting_cells": {k: cells(v) for k, v in conflicts.items()},
        "scores": {k: score(v) for k, v in
                   (("self", SELF), ("analog", analog), ("partial", filled), ("reference", gold))},
        "runs": [{"run": r["run"], **score(flatten(r["table"]))} for r in runs],
    }


def main():
    tasks = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).with_name("tasks.json")).read_text())
    runs = defaultdict(list)
    if len(sys.argv) > 2:
        for r in json.loads(Path(sys.argv[2]).read_text()):
            runs[r["id"]].append(r)
    ids = {t["id"] for t in tasks}
    if len(ids) != len(tasks) or runs.keys() - ids:
        raise ValueError("Duplicate task ID or unknown run task ID")
    print(json.dumps([evaluate(t, runs[t["id"]]) for t in tasks], indent=2))


if __name__ == "__main__":
    main()
