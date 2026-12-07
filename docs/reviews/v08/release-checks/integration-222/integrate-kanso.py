#!/usr/bin/env python3
"""Merge the three reviewed frontend edits with the current Kanso source, then replay and deploy."""
from pathlib import Path
from datetime import datetime,timezone
import json,os,re,shutil,subprocess,sys,difflib
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/release-checks/integration-222';E=R/'evidence/v08/release-checks/integration-222'
W=R/'.artifacts/release-integration-222';S=W/'kanso-source';BASE=W/'kanso-before';B=W/'kanso-dist';Q=E/'kanso'
D221=R/'docs/reviews/v08/release-checks/integration-221';E221=R/'evidence/v08/release-checks/integration-221'
W221=R/'.artifacts/release-integration-221'
I221=json.loads((E221/'kanso/source-inputs.json').read_text())
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.8
assert not E.exists() and not W.exists()
E.mkdir(parents=True);W.mkdir();Q.mkdir();S.mkdir();BASE.mkdir()
nodebin=Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin')
env={**os.environ,'PATH':str(nodebin)+':'+os.environ['PATH']}
def save(path,value):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
files=sorted(set(subprocess.check_output(['rg','--files','src','public','shared','scripts'],cwd=A,text=True).splitlines()+['AGENTS.md','index.html','package-lock.json','package.json','tsconfig.json','vite.config.ts']))
scoped={x['path']for x in I221['changes']}
assert scoped=={'src/App.tsx','src/lib/collab.ts','src/components/knowledge-desk.css'}
for rel in scoped:assert(A/rel).read_bytes()==(W221/'kanso-before'/rel).read_bytes(),'New overlapping source edit: '+rel
concurrent=set(I221['concurrentChangesPreserved'])
for rel in files:
 raw=(A/rel).read_bytes()
 for folder in [S,BASE]:
  dest=folder/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(raw)
 prior=W221/'kanso-before'/rel
 if not prior.is_file()or prior.read_bytes()!=raw:concurrent.add(rel)
for folder in [S,BASE]:
 (folder/'node_modules').symlink_to(A/'node_modules',target_is_directory=True)
 (folder/'server').symlink_to(A/'server',target_is_directory=True)
patch=[]
for rel in sorted(scoped):
 before=(BASE/rel).read_bytes();after=(W221/'kanso-source'/rel).read_bytes()
 for side,raw in [('preimages',before),('postimages',after)]:
  dest=Q/side/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(raw)
 (S/rel).write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
assert all((A/rel).read_bytes()==(BASE/rel).read_bytes()for rel in files)
save(Q/'source-inputs.json',{'at':datetime.now(timezone.utc).isoformat(),'beforeSource':str(BASE),'source':str(S),'files':[{'path':rel,'bytes':(BASE/rel).stat().st_size}for rel in files],'changes':[{'path':rel}for rel in sorted(scoped)],'concurrentChangesPreserved':sorted(concurrent)})
(D/'kanso-current-source.patch').write_text(''.join(patch))
print('CURRENT_SOURCE',json.dumps({'files':len(files),'changes':sorted(scoped),'concurrentChangesPreserved':sorted(concurrent)}),flush=True)
with (E/'kanso-build.log').open('w')as log:
 p=subprocess.run([str(nodebin/'npm'),'run','build','--','--outDir',str(B)],cwd=S,env=env,stdout=log,stderr=subprocess.STDOUT,text=True)
save(Q/'build-results.json',{'at':datetime.now(timezone.utc).isoformat(),'complete':p.returncode==0,'steps':[{'name':'current','exitCode':p.returncode}]})
assert p.returncode==0,'Current source build failed'
entry=re.search(r'/assets/index-[^"]+\.js',(B/'index.html').read_text()).group()
record=json.loads((Q/'build-results.json').read_text());record['entry']=entry;save(Q/'build-results.json',record)
print('BUILT',entry,flush=True)
for name in ['verify-kanso-native.py','deploy-kanso-current.py','capture-kanso-settled-pair.py']:
 source=(D221/name).read_text().replace('integration-221','integration-222').replace('/assets/index-Bsj9EiKp.js',entry).replace('kanso221-next','kanso222-next').replace('KANSO221_','KANSO222_')
 (D/name).write_text(source)
for name,logname in [('verify-kanso-native.py','kanso-native-root.log'),('deploy-kanso-current.py','kanso-deploy-root.log'),('capture-kanso-settled-pair.py','kanso-clean-root.log')]:
 with (E/logname).open('w')as log:
  p=subprocess.run([sys.executable,str(D/name)],cwd=R,env=env,stdout=log,stderr=subprocess.STDOUT,text=True)
 print('FINISHED',name,p.returncode,flush=True)
 assert p.returncode==0,name+' failed; preserve the original output'
print('COMPLETE',json.dumps({'entry':entry,'source':str(S),'dist':str(B),'evidence':str(E)}),flush=True)
