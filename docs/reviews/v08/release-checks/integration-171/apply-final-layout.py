#!/usr/bin/env python3
"""Apply the verified 174 layout corrections and the observed shell repairs."""
from pathlib import Path
import json,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-171'
E=R/'evidence/v08/release-checks/integration-171'
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.80
changes={}
for row in json.loads((R/'docs/reviews/v08/atlas-evolution-174/source-manifest.json').read_text()):
 p=A/row['path'];before=p.read_bytes()
 assert before==Path(row['before']).read_bytes(),row['path']+' changed since 174'
 changes[row['path']]=(before,Path(row['after']).read_bytes())
edits={
 'apps/web/src/components/WorkoutCalendar.tsx':[
 ("{ weekday: 'short', timeZone: 'UTC' }","{ weekday: 'narrow', timeZone: 'UTC' }")],
 'apps/web/src/styles/shell.css':[
 ('.mobile-nav {display:flex;gap:0;padding-inline:2px}', '.mobile-nav {display:flex;gap:4px;padding-inline:2px}')],
 'apps/web/src/App.tsx':[
 ("coachText('訓練', 'Train', '記録')","coachText('訓練', 'Log', '記録')"),
 ("{path.startsWith('/nutrition') && <span id=\"nutrition-shell-coach-anchor\" className=\"page-coach-anchor\"/>}",
  "<span id=\"shell-coach-anchor\" className=\"page-coach-anchor\"/>")],
 'apps/web/src/components/PageCoach.tsx':[
 ("const target = route.startsWith('/nutrition') && phone.matches ? document.getElementById('nutrition-shell-coach-anchor') || pageAnchor : pageAnchor;",
  "const shellAnchor = phone.matches && document.querySelector('.topbar')?.getClientRects().length ? document.getElementById('shell-coach-anchor') : null;\n            const target = route.startsWith('/nutrition') && phone.matches ? shellAnchor || pageAnchor : pageAnchor || shellAnchor;")]
}
for rel,pairs in edits.items():
 before=(A/rel).read_bytes();after=before.decode()
 for old,new in pairs:
  assert after.count(old)==1,(rel,old)
  after=after.replace(old,new,1)
 changes[rel]=(before,after.encode())
assert not (E/'layout-preimages').exists()
rows=[];patch=[]
for rel,(before,after) in changes.items():
 pre=E/'layout-preimages'/rel;post=E/'layout-source'/rel
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
 pre.write_bytes(before);post.write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
 rows.append({'path':rel,'before':str(pre),'after':str(post),'beforeBytes':len(before),'afterBytes':len(after)})
for rel,(before,after) in changes.items():assert (A/rel).read_bytes()==before
for rel,(before,after) in changes.items():(A/rel).write_bytes(after)
(D/'final-layout.patch').write_text(''.join(patch))
(E/'layout-source-integration.json').write_text(json.dumps({'files':rows,'actualGitIndexTouched':False,'backendChanged':False,'databaseChanged':False,'configurationChanged':False},indent=2)+'\n')
print(json.dumps({'appliedFiles':len(rows),'paths':list(changes)}),flush=True)
