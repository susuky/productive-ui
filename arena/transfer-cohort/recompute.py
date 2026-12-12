#!/usr/bin/env python3
"""Recompute published scores from original anonymous judgments and checks."""
from pathlib import Path
from collections import Counter
import json
import statistics

ROOT = Path(__file__).resolve().parent
load = lambda p: json.loads(p.read_text())
identity = load(ROOT / 'identity-reveal.json')
reported = load(ROOT / 'results.json')
conditions = ['no-skill', 'release', 'candidate', 'oil-ui']
tasks = ['dilution-desk', 'ceramic-shelves', 'markdown-workbench']
comparisons = []
functions = {t: {} for t in tasks}
products = {}
for task in tasks:
    for repetition in range(1, 4):
        folder = ROOT / 'reviews' / task / 'review' / f'group-{repetition}'
        selection = load(folder / 'judgment-selection.json') if (folder / 'judgment-selection.json').exists() else {}
        first = load(folder / selection.get('acceptedVisualJudgment', 'first-judgments.json'))
        review = load(folder / selection.get('functionalJudgment', 'functions.json'))
        group = next(x for x in first['groups'] if x['group'] == repetition)
        rows = [x for x in identity if x['task'] == task and x['repetition'] == repetition]
        aliases = {x['condition']: x['alias'] for x in rows}
        assert set(aliases) == set(conditions)
        outcomes = {}
        for metric, key in [('visual', 'visualOrder'), ('ease', 'easeOrder')]:
            ranks = {a: n for n, rank in enumerate(group[key]) for a in rank}
            assert set(ranks) == set(aliases.values())
            outcomes[metric] = {}
            for other in ['oil-ui', 'release', 'no-skill']:
                a, b = ranks[aliases['candidate']], ranks[aliases[other]]
                outcomes[metric][other] = 'win' if a < b else 'tie' if a == b else 'loss'
        comparisons.append(outcomes)
        for row in rows:
            products[row['id']] = review['products'][row['alias']]
preference = {}
for metric in ['visual', 'ease']:
    preference[metric] = {}
    for other in ['oil-ui', 'release', 'no-skill']:
        counts = Counter(c[metric][other] for c in comparisons)
        preference[metric][other] = dict(wins=counts['win'], ties=counts['tie'], losses=counts['loss'], denominator=len(comparisons), winRate=counts['win']/len(comparisons))
for task in tasks:
    for condition in conditions:
        rows = [x for x in identity if x['task'] == task and x['condition'] == condition]
        counts = Counter(c['status'] for row in rows for c in products[row['id']]['checks'])
        observed = []
        for row in rows:
            delivery = load(ROOT / 'builders' / row['id'] / 'delivery.json')
            seconds = delivery.get('observedWorkingSeconds')
            timing = delivery.get('timing', {})
            if seconds is None and isinstance(timing, dict):
                seconds = next((timing[k] for k in ['observedWorkingSeconds', 'workingSeconds', 'seconds'] if timing.get(k) is not None), None)
            if seconds is not None:
                observed.append(seconds)
        functions[task][condition] = dict(runs=['transfer-'+x['id'] for x in rows], passed=counts['passed'], failed=counts['failed'], unassessed=counts['unassessed'], total=sum(counts.values()), medianWorkingSeconds=statistics.median(observed) if observed else None, observedTimeCount=len(observed), actualMedianTokens=None)
assert preference == reported['preference'], 'preference differs from published scores'
assert functions == reported['functions'], 'task outcomes differ from published scores'
assert len(identity) == 36 and len(comparisons) == 9
print(json.dumps({'firstSubmissions':len(identity), 'anonymousGroups':len(comparisons), 'preference':preference, 'functions':functions, 'actualTokens':None, 'matchesPublished':True}, ensure_ascii=False, indent=2))
