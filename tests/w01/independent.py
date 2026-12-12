"""A direct numerical cross-check run independently of the repository code."""
from datetime import datetime
from math import fsum, inf
from pathlib import Path
import json
import sys

DATA = Path(__file__).parent / 'data'
DAYS = (1, 3, 7, 14, 30, 60)
STRATEGIES = ('A', 'B', 'C', 'B_days', 'oracle')
SCORE_MODELS = ('A', 'B', 'C')


def month(offset):
    """Zero is January 2025."""
    years, m = divmod(offset, 12)
    return f'{2025 + years:04d}-{m + 1:02d}'


def age(row):
    _, opened, closed = row
    if closed is None:
        return inf
    def date(s):
        return datetime.fromisoformat(s.replace('Z', '+00:00'))
    delta = date(closed) - date(opened)
    if delta.total_seconds() < 0:
        raise ValueError(f'Closure precedes issue creation: {row}')
    return delta.total_seconds() / 86400


def estimates(durations):
    if not durations:
        return [None] * len(DAYS), None
    return ([sum(t > d for t in durations) / len(durations) for d in DAYS],
            fsum(min(t, 60) for t in durations) / len(durations))


def half(a, b):
    return None if a is None or b is None else (a + b) / 2


def ratio(a, b):
    return None if a is None or not b else a / b


def metrics(rows):
    """Each row is (repo index, horizon, realized survival, (A, B, C) forecasts)."""
    result = {'eligible': len(rows)}
    joint = [row for row in rows if None not in row[3]]
    for i, model in enumerate(SCORE_MODELS):
        errors = [(y - p[i]) ** 2 for _, _, y, p in rows if p[i] is not None]
        result[model] = {'brier': ratio(fsum(errors), len(errors)), 'n': len(errors),
                         'missing': len(rows) - len(errors), 'sse': fsum(errors)}
    result['common'] = {'n': len(joint), **{
        model: ratio(fsum((y - p[i]) ** 2 for _, _, y, p in joint), len(joint))
        for i, model in enumerate(SCORE_MODELS)}}
    return result


def pick(scores):
    return sorted(range(len(scores)), key=lambda i: (-round(scores[i], 12), i))[:2]


def capture(ranks):
    """Restrict all comparisons to jointly evaluable calendar months."""
    by_month = {}
    skipped = []
    for name, scores in ranks.items():
        if any(None in a for a in scores.values()):
            skipped.append(name)
            continue
        realized = scores['oracle']
        choices = {s: pick(scores[s]) for s in STRATEGIES}
        captured = {s: fsum(realized[i] for i in group) for s, group in choices.items()}
        best = max(round(captured[s], 12) for s in 'ABC')
        winners = [s for s in 'ABC' if round(captured[s], 12) == best]
        by_month[name] = {
            'realized_days': realized, 'total_days': fsum(realized),
            'picks': choices, 'days': captured, 'winners': winners,
            'fraction': {s: ratio(total, fsum(realized)) for s, total in captured.items()}}
    months = list(by_month.values())
    days = fsum(m['total_days'] for m in months)
    captured = {s: fsum(m['days'][s] for m in months) for s in STRATEGIES}
    return {
        'total_days': days, 'days': captured, 'missing_months': skipped,
        'fraction': {s: ratio(total, days) for s, total in captured.items()},
        'wins': {s: sum(s in m['winners'] for m in months) for s in 'ABC'},
        'sole_wins': {s: sum(m['winners'] == [s] for m in months) for s in 'ABC'},
        'tie_months': sum(len(m['winners']) > 1 for m in months),
        'by_month': by_month}


def run(inputs):
    repo_names = [item['repo'] for item in inputs]
    scores = {'opening': [], 'conditional': []}
    ranks = {month(k): {s: [] for s in STRATEGIES} for k in range(12)}
    support = {}
    for i, item in enumerate(inputs):
        data = {name: [age(row) for row in rows] for name, rows in item['months'].items()}
        support[item['repo']] = {month(k): len(data.get(month(k), [])) for k in range(-9, 12)}
        for k in range(12):
            test = data.get(month(k), [])
            latest = data.get(month(k - 4), [])
            older = [t for j in range(k - 9, k - 4) for t in data.get(month(j), [])]
            last, last_days = estimates(latest)
            prior, prior_days = estimates(older)
            blended = [half(a, b) for a, b in zip(last, prior)]
            _, realized = estimates(test)
            for s, value in zip(STRATEGIES,
                                (last[-1], blended[-1], last_days,
                                 half(last_days, prior_days), realized)):
                ranks[month(k)][s].append(value)
            for j, d in enumerate(DAYS):
                p = (last[j], blended[j], last[j])
                previous = (last[j-1], blended[j-1], last[j-1]) if j else (1, 1, 1)
                q = tuple(ratio(x, y) for x, y in zip(p, previous))
                for t in test:
                    y = int(t > d)
                    scores['opening'].append((i, d, y, p))
                    if j == 0 or t > DAYS[j - 1]:
                        scores['conditional'].append((i, d, y, q))

    def group(repo=None, day=None):
        return {kind: metrics([row for row in rows
                               if (repo is None or row[0] == repo)
                               and (day is None or row[1] == day)])
                for kind, rows in scores.items()}
    return {'repos': repo_names, 'overall': group(), 'by_horizon': {d: group(day=d) for d in DAYS},
            'by_repo': {name: group(repo=i) for i, name in enumerate(repo_names)},
            'captures': capture(ranks), 'support': support}


def self_test():
    def row(d):
        from datetime import timedelta
        start = datetime.fromisoformat('2024-01-01T00:00:00+00:00')
        end = None if d is None else (start + timedelta(days=d)).isoformat()
        return [1, start.isoformat(), end]
    assert month(-9) == '2024-04' and month(-4) == '2024-09' and month(11) == '2025-12'
    assert estimates(list(map(age, map(row, [0, .5, 1, 3, 60, 61, None])))) == (
        [4/7, 3/7, 3/7, 3/7, 3/7, 2/7], 184.5/7)
    assert pick([1e-15, 0, 2e-15, 0, .02, .01]) == [4, 5]
    assert pick([1e-15, 0, 2e-15, 0, 0, 0]) == [0, 1]
    # One recent cohort, a pooled earlier sample with unequal monthly sizes, and three test cases.
    m = {'2024-04': [row(3)], '2024-05': [row(None), row(None), row(None)],
         '2024-09': [row(0), row(2)], '2025-01': [row(0), row(1), row(None)]}
    out = run([{'repo': str(i), 'months': m} for i in range(6)])
    assert out['by_horizon'][1]['conditional']['eligible'] == 18
    level = out['by_horizon'][3]['conditional']
    assert level['eligible'] == 6 and level['A']['brier'] == 1 and level['B']['brier'] == .25
    assert out['by_horizon'][7]['conditional']['A']['missing'] == 6
    assert out['overall']['opening']['A']['n'] == 18*6
    assert out['captures']['wins'] == {'A': 1, 'B': 1, 'C': 1}
    assert out['captures']['fraction']['B_days'] == 1/3
    assert len(out['captures']['missing_months']) == 11
    print('Synthetic checks passed.')


if __name__ == '__main__':
    if sys.argv[1:] == ['--self-test']:
        self_test()
    else:
        print(json.dumps(run([json.loads((DATA / f'{i}.json').read_text()) for i in range(6)]),
                         allow_nan=False, indent=2))
