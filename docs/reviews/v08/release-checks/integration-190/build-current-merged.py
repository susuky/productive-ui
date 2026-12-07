#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,shutil,os,re,difflib
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-190';E=R/'evidence/v08/release-checks/integration-190';W=R/'.artifacts/release-integration-190'
OLD=R/'.artifacts/atlas-evolution-185/source';S=W/'source-merged';B=W/'dist-merged'
M=json.loads((R/'docs/reviews/v08/atlas-evolution-185/changed-source-manifest.json').read_text())
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
assert not S.exists()
shutil.copytree(OLD,S,symlinks=True)
(S/'packages').unlink()
shutil.copytree(A/'packages',S/'packages',symlinks=True,ignore=shutil.ignore_patterns('node_modules','.cache'))
shutil.rmtree(S/'apps/web/src');shutil.copytree(A/'apps/web/src',S/'apps/web/src',symlinks=True)
for name in ['package.json']:
 shutil.copy2(A/name,S/name)
for name in ['index.html','vite.config.ts']:
 shutil.copy2(A/'apps/web'/name,S/'apps/web'/name)
scoped={x['path']for x in M['changedFiles']};preserved=[];concurrent=[]
for rel in subprocess.check_output(['rg','--files','apps/web/src','packages'],cwd=A,text=True).splitlines():
 p=A/rel;q=S/rel
 if p.is_file()and p.suffix in {'.ts','.tsx','.js','.jsx','.css','.json','.html'}and rel not in scoped:
  assert q.read_bytes()==p.read_bytes(),rel;preserved.append(rel)
  old=OLD/rel
  if old.is_file()and old.read_bytes()!=p.read_bytes():
   concurrent.append(rel)
   for folder,src in [('concurrent-before185',old),('concurrent-preserved',p)]:
    target=E/folder/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,target)
for item in M['changedFiles']:
 rel=item['path'];assert (A/rel).read_bytes()==Path(item['preimage']).read_bytes(),rel
 shutil.copy2(item['after'],S/rel)
 assert(S/rel).read_bytes()==Path(item['after']).read_bytes()
inputs={'capturedAt':datetime.now(timezone.utc).isoformat(),'actualSource':str(A),'source':str(S),'dist':str(B),'productSourceMutated':False,'preservedCurrentFiles':preserved,'concurrentChangesIncluded':concurrent,'overlaySourceManifest':str(R/'docs/reviews/v08/atlas-evolution-185/changed-source-manifest.json'),'df':disk}
(E/'merged-source-inputs.json').write_text(json.dumps(inputs,indent=2)+'\n')
(E/'observed-current-index.html').write_bytes((A/'apps/web/dist/index.html').read_bytes())
(E/'observed-current-sw.js').write_bytes((A/'apps/web/dist/sw.js').read_bytes())
build=(R/'docs/reviews/v08/atlas-evolution-185/build-thin.mjs').read_text().replace(str(OLD),str(S)).replace(str(R/'.artifacts/release-integration-171/dist-frozen-layout'),str(A/'apps/web/dist')).replace('atlas-evolution-185-','atlas-merged-190-')
(D/'build-merged-thin.mjs').write_text(build)
results=[]
for name,args in [('build',['node','--experimental-transform-types',str(D/'build-merged-thin.mjs'),str(B)]),('typecheck',['node',str(A/'node_modules/typescript/bin/tsc'),'--noEmit'])]:
 with (E/(name+'-merged.log')).open('w')as log:
  result=subprocess.run(args,cwd=S,stdout=log,stderr=subprocess.STDOUT)
 results.append({'name':name,'exitCode':result.returncode,'log':str(E/(name+'-merged.log'))})
 print('MERGED190_GATE',json.dumps(results[-1]),flush=True)
 if result.returncode:break
out={'at':datetime.now(timezone.utc).isoformat(),'results':results,'complete':len(results)==2 and all(x['exitCode']==0 for x in results),'concurrentChangesIncluded':concurrent,'productSourceMutated':False}
if out['complete']:
 out['entries']=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(B/'index.html').read_text())
 out['allOverlayFilesExact']=all((S/x['path']).read_bytes()==Path(x['after']).read_bytes()for x in M['changedFiles'])
 out['allOtherSourceStillCurrent']=all((S/rel).read_bytes()==(A/rel).read_bytes()for rel in preserved)
(E/'merged-build-results.json').write_text(json.dumps(out,indent=2)+'\n')
print('MERGED190_RESULT',json.dumps(out),flush=True)
assert out['complete']and out['allOverlayFilesExact']and out['allOtherSourceStillCurrent']
