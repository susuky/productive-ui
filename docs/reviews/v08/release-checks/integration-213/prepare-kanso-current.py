#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime, timezone
import json, shutil, subprocess
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/kanso')
W=R/'.artifacts/release-integration-213'; E=R/'evidence/v08/release-checks/integration-213'
S=W/'kanso-source-current'; BASE=W/'kanso-source-before-current'; Q=E/'kanso/qualified'
P=R/'evidence/v08/kanso-evolution-212'; OLD=R/'.artifacts/kanso-evolution-212/baseline-source'
assert not S.exists() and not BASE.exists()
Q.mkdir(parents=True,exist_ok=False)
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<0.8
paths=subprocess.check_output(['rg','--files','src','shared','scripts','public'],cwd=A,text=True).splitlines()
paths+=['package.json','package-lock.json','tsconfig.json','index.html','vite.config.ts','AGENTS.md']
paths=sorted(set(p for p in paths if(A/p).is_file()))
inputs=[];concurrent=[]
for folder in [S,BASE]:
 folder.mkdir()
 (folder/'node_modules').symlink_to(A/'node_modules',target_is_directory=True)
 (folder/'server').symlink_to(A/'server',target_is_directory=True)
for rel in paths:
 raw=(A/rel).read_bytes()
 for folder in [S,BASE]:
  target=folder/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(raw)
 inputs.append({'path':rel,'bytes':len(raw)})
 if not(OLD/rel).exists()or(OLD/rel).read_bytes()!=raw:concurrent.append(rel)
changes=[]
for p in sorted((P/'preimages').rglob('*')):
 if not p.is_file():continue
 rel=str(p.relative_to(P/'preimages'));before=p.read_bytes();after=(P/'candidate-files'/rel).read_bytes()
 assert(A/rel).read_bytes()==before,'Concurrent overlapping edit: '+rel
 for sub,raw in [('preimages',before),('postimages',after)]:
  target=Q/sub/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(raw)
 (S/rel).write_bytes(after);changes.append({'path':rel,'beforeBytes':len(before),'afterBytes':len(after)})
assert len(changes)==6
for name in ['index.html','sw.js']:
 if(A/'dist'/name).is_file():shutil.copy2(A/'dist'/name,Q/('observed-'+name))
record={'at':datetime.now(timezone.utc).isoformat(),'actualSource':str(A),'source':str(S),'beforeSource':str(BASE),'files':inputs,'changes':changes,'concurrentChangesPreserved':concurrent,'actualWrites':False,'actualGitOperations':False}
(Q/'source-inputs.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(paths),'changes':changes,'concurrentChangesPreserved':concurrent},ensure_ascii=False),flush=True)
