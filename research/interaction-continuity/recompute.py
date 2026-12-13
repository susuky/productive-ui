#!/usr/bin/env python3
"""Recompute the three disclosed pilot comparisons from saved anonymous judgments."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
identity=json.loads((root/'identity-reveal.json').read_text())
protocol=json.loads((root/'pilot/protocol.json').read_text())
tasks=[]
for task in protocol['tasks']:
 rows=[r for r in identity['mapping'] if r['task']==task]
 aliases={r['condition']:r['alias'] for r in rows}
 folder=root/'pilot/reviews'/task
 judgments=json.loads((folder/'first-judgments.json').read_text())
 functions=json.loads((folder/'functions.json').read_text())['products']
 outcomes={}
 for metric in ['visual','ease','overall']:
  ranks={a:i for i,group in enumerate(judgments[metric]) for a in group}
  delta=ranks[aliases['prototype']]-ranks[aliases['release']]
  outcomes[metric]='win' if delta<0 else 'tie' if delta==0 else 'loss'
 core={c:sum(x['status']=='passed' for x in functions[a]['checks']) for c,a in aliases.items()}
 assert all(len(functions[a]['checks'])==12 for a in aliases.values())
 tasks.append(dict(task=task,aliases=aliases,outcomes=outcomes,core=core,coreDenominator=12))
summary={m:{result:sum(r['outcomes'][m]==result for r in tasks) for result in ['win','tie','loss']} for m in ['visual','ease','overall']}
reported=json.loads((root/'pilot/results.json').read_text())
assert tasks==reported['tasks'] and summary==reported['summary']
print(json.dumps(dict(tasks=tasks,summary=summary,actualTokens=None,costUSD=None,adoptionBenchmark=False),ensure_ascii=False,indent=2))
