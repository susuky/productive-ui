from pathlib import Path
import json
repo=Path('/home/nvidia/ping/productive-ui');W=repo/'.artifacts/integration-318-exact-source'
D=repo/'docs/reviews/v08/interface-refinement-319';E=repo/'evidence/v08/interface-refinement-319'
changed=json.loads((E/'changed-files.json').read_text())
fixes=[
 ('docs/studies/borrowed-workshop/candidate-v2/sw.js','c.addAll(FILES)',"c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))",'refinement319','refinement319-refresh'),
 ('docs/studies/frame-studio/sw.js','cache.addAll(ASSETS)',"cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))",'refinement309','refinement319')
]
for rel,old,new,version,next_version in fixes:
 p=W/rel;before=p.read_text()
 assert old in before and version in before
 frozen=D/'source/before'/rel
 if not frozen.exists():frozen.parent.mkdir(parents=True,exist_ok=True);frozen.write_text(before)
 saved=E/'cache-repair-preimages'/rel;saved.parent.mkdir(parents=True,exist_ok=True);saved.write_text(before)
 p.write_text(before.replace(old,new,1).replace(version,next_version,1))
 if rel not in changed:changed.append(rel)
(E/'changed-files.json').write_text(json.dumps(changed,indent=2)+'\n')
print(json.dumps({'repaired':['borrowed','frame'],'method':'Existing precache request reloads actual app responses; existing worker cache version updated.','totalChangedFiles':len(changed)}))
