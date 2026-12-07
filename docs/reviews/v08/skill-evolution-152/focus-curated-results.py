from pathlib import Path
from datetime import datetime,timezone
import json,difflib,ast
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/skill-evolution-152';E=R/'evidence/v08/skill-evolution-152'
path=R/'skills/productive-ui/scripts/design-catalog.py';before=path.read_text()
anchor='    ranked.sort(key=lambda row: (-row[0], -row[1], row[2]))\n    selected = '
assert before.count(anchor)==1
after=before.replace(anchor,'    ranked.sort(key=lambda row: (-row[0], -row[1], row[2]))\n    if ranked:\n        ranked = [row for row in ranked if row[0] == ranked[0][0]]\n    selected = ')
after=after.replace('Rank actual query-term coverage, then the curator\'s original q label and filename. Image rights come from each current Commons record.','Keep the strongest actual query-term coverage, then rank the curator\'s original q label and filename. Image rights come from each current Commons record.')
ast.parse(after)
initial=E/'source-first-implementation/skills/productive-ui/scripts/design-catalog.py';initial.parent.mkdir(parents=True,exist_ok=True);assert not initial.exists();initial.write_text(before)
(D/'first-implementation.patch').write_text((D/'source.patch').read_text())
assert path.read_text()==before;path.write_text(after)
(E/'source-after/skills/productive-ui/scripts/design-catalog.py').write_text(after)
diff=[]
for rel in ['skills/productive-ui/scripts/design-catalog.py','skills/productive-ui/references/brand-production.md','skills/productive-ui/data/HALLMARK-MIT-LICENSE.txt']:
 old=E/'source-before'/rel;prior=old.read_text() if old.exists() else '';current=(R/rel).read_text()
 diff.extend(difflib.unified_diff(prior.splitlines(True),current.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'source.patch').write_text(''.join(diff))
(E/'focus-finding.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'query':'pottery hands warm','observedBefore':'One complete subject match was followed by three weaker matches about violin, bread and a moped. Original results and complete provider metadata remain in pottery-curated-sources.json.','change':'Return only the strongest actual query-term coverage before applying the original curator-label tie-breaker, consistent with the existing design-direction search.','newIntegrityMechanism':False},indent=2)+'\n')
print('CURATED_RESULTS_FOCUSED',flush=True)
