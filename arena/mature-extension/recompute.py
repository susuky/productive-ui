#!/usr/bin/env python3
"""Recompute the complete mature external product extension study from its preserved anonymous judgments."""
from collections import Counter
from datetime import datetime
from pathlib import Path
import json
import statistics

ROOT = Path(__file__).resolve().parent
load = lambda path: json.loads(path.read_text())
def recorded_elapsed(delivery):
    start = delivery.get("startedAt")
    end = delivery.get("endedAt") or delivery.get("completedAt")
    if not start or not end:
        return None
    return (datetime.fromisoformat(end.replace("Z", "+00:00")) - datetime.fromisoformat(start.replace("Z", "+00:00"))).total_seconds()

protocol = load(ROOT / 'protocol.json')
tasks = protocol['tasks']
conditions = protocol['conditions']
repeats = protocol['attemptsPerTaskCondition']
# Complete the anonymous judgments before opening the identity reveal.
for task in tasks:
    for rep in range(1, repeats + 1):
        folder = ROOT / 'reviews' / task / f'group-{rep}'
        for name in ['visual-first.json', 'first-judgments.json', 'functions.json']:
            if not (folder / name).is_file():
                raise SystemExit(f'Anonymous review still pending: {task}, group {rep}, {name}')
identity = load(ROOT / 'identity-reveal.json')
assert len(identity) == protocol['plannedSubmissions']
comparisons, products = [], {}
metrics = {'visual': 'visualOrder', 'ease': 'easeOrder', 'overall': 'overallOrder'}
for task in tasks:
    for rep in range(1, repeats + 1):
        folder = ROOT / 'reviews' / task / f'group-{rep}'
        visual_first = load(folder / 'visual-first.json')
        first = load(folder / 'first-judgments.json')
        review = load(folder / 'functions.json')
        group = next(x for x in first['groups'] if x['group'] == rep)
        rows = [x for x in identity if x['task'] == task and x['repetition'] == rep]
        aliases = {x['condition']: x['alias'] for x in rows}
        assert set(aliases) == set(conditions)
        outcomes = {}
        for metric, key in metrics.items():
            order = visual_first['visualOrder'] if metric == 'visual' else group[key]
            ranks = {alias: rank for rank, tied in enumerate(order) for alias in tied}
            assert set(ranks) == set(aliases.values())
            outcomes[metric] = {}
            for other in ['oil-ui', 'release', 'no-skill']:
                a, b = ranks[aliases['candidate']], ranks[aliases[other]]
                outcomes[metric][other] = 'win' if a < b else 'tie' if a == b else 'loss'
        comparisons.append(dict(task=task, repetition=rep, outcomes=outcomes))
        for row in rows:
            product = review['products'][row['alias']]
            assert {c['number'] for c in product['checks']} == set(range(1, 13))
            products[row['id']] = product


def preferences(rows):
    result = {}
    for metric in metrics:
        result[metric] = {}
        for other in ['oil-ui', 'release', 'no-skill']:
            count = Counter(row['outcomes'][metric][other] for row in rows)
            result[metric][other] = dict(wins=count['win'], ties=count['tie'], losses=count['loss'], denominator=len(rows), winRate=count['win'] / len(rows) if rows else None)
    return result


functions = {task: {} for task in tasks}
for task in tasks:
    for condition in conditions:
        rows = [x for x in identity if x['task'] == task and x['condition'] == condition]
        count = Counter(c['status'] for row in rows for c in products[row['id']]['checks'])
        times, elapsed_times = [], []
        for row in rows:
            delivery = load(ROOT / 'firsts' / row['id'] / 'delivery.json')
            elapsed = recorded_elapsed(delivery)
            if elapsed is not None:
                elapsed_times.append(elapsed)
            seconds = delivery.get('observedWorkingSeconds')
            timing = delivery.get('timing', {})
            if seconds is None and isinstance(timing, dict):
                seconds = next((timing[key] for key in ['observedWorkingSeconds', 'workingSeconds', 'seconds'] if timing.get(key) is not None), None)
            if isinstance(seconds, (int, float)) and not isinstance(seconds, bool):
                times.append(seconds)
        functions[task][condition] = dict(runs=[row['id'] for row in rows], passed=count['passed'], failed=count['failed'], unassessed=sum(n for state, n in count.items() if state not in ['passed', 'failed']), total=sum(count.values()), statusCounts=dict(count), medianWorkingSeconds=statistics.median(times) if times else None, observedTimeCount=len(times), medianElapsedSeconds=statistics.median(elapsed_times) if elapsed_times else None, observedElapsedTimeCount=len(elapsed_times), actualMedianTokens=None)
preference = preferences(comparisons)
per_task = {task: preferences([row for row in comparisons if row['task'] == task]) for task in tasks}
core_checks, regressions = {}, []
for task in tasks:
    core_checks[task] = []
    for number in range(1, 13):
        counts = {}
        for condition in conditions:
            rows = [row for row in identity if row['task'] == task and row['condition'] == condition]
            checks = [next(check for check in products[row['id']]['checks'] if check['number'] == number) for row in rows]
            counts[condition] = sum(check['status'] == 'passed' for check in checks)
        core_checks[task].append(dict(number=number, passes=counts, attemptsPerCondition=repeats))
        if counts['candidate'] < counts['release']:
            regressions.append(dict(task=task, number=number, candidate=counts['candidate'], release=counts['release']))
visual_rule, overall_rule = protocol['adoption']['visual'], protocol['adoption']['overall']
visual_wins = preference['visual'][visual_rule['pair'][1]]['wins']
overall_wins = preference['overall'][overall_rule['pair'][1]]['wins']
per_task_wins = {task: per_task[task]['overall'][overall_rule['pair'][1]]['wins'] for task in tasks}
calculated_gates = dict(
    visual=dict(wins=visual_wins, minimumWins=visual_rule['minimumWins'], denominator=len(comparisons), passed=visual_wins >= visual_rule['minimumWins']),
    overall=dict(wins=overall_wins, minimumWins=overall_rule['minimumWins'], denominator=len(comparisons), winsByTask=per_task_wins,
                 minimumWinsPerTask=overall_rule['minimumWinsPerTask'], passed=overall_wins >= overall_rule['minimumWins'] and all(wins >= overall_rule['minimumWinsPerTask'] for wins in per_task_wins.values())),
    coreFunction=dict(passed=not regressions, regressions=regressions),
    taskFunctionTotals=dict(passed=all(functions[task]['candidate']['passed'] >= functions[task]['release']['passed'] for task in tasks)),
    majorDataLoss='Requires the independent adoption review of the original operational evidence.',
)
result = dict(firstSubmissions=len(identity), anonymousGroups=len(comparisons), comparisons=comparisons, preference=preference, preferenceByTask=per_task, functions=functions, coreChecks=core_checks, calculatedGates=calculated_gates, actualTokens=None, actualCostUSD=None, efficiencyGate='unmet')
if (ROOT / 'results.json').exists():
    reported = load(ROOT / 'results.json')
    for key in ['comparisons', 'preference', 'preferenceByTask', 'functions', 'coreChecks', 'calculatedGates']:
        assert result[key] == reported[key], f'{key} differs from the preserved judgments'
    result['matchesPublished'] = True
print(json.dumps(result, ensure_ascii=False, indent=2))
