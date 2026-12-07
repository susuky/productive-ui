#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,shutil,re,difflib,sys
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-190';E=R/'evidence/v08/release-checks/integration-190';W=R/'.artifacts/release-integration-190'
S=W/'source-current';B=W/'dist-current';OLD=W/'source-final'
M=json.loads((R/'docs/reviews/v08/atlas-evolution-185/changed-source-manifest.json').read_text())
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def replace_exact(text,before,after):
 assert text.count(before)==1,(before,text.count(before))
 return text.replace(before,after)
assert not S.exists()
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[1].split()[4].strip('%'))<80
shutil.copytree(OLD,S,symlinks=True)
shutil.rmtree(S/'packages');shutil.copytree(A/'packages',S/'packages',symlinks=True,ignore=shutil.ignore_patterns('node_modules','.cache'))
shutil.rmtree(S/'apps/web/src');shutil.copytree(A/'apps/web/src',S/'apps/web/src',symlinks=True)
shutil.copy2(A/'package.json',S/'package.json')
for name in ['index.html','vite.config.ts']:shutil.copy2(A/'apps/web'/name,S/'apps/web'/name)
scoped={x['path']for x in M['changedFiles']};preserved=[];latest=[]
for rel in subprocess.check_output(['rg','--files','apps/web/src','packages'],cwd=A,text=True).splitlines():
 p=A/rel
 if p.is_file()and p.suffix in {'.ts','.tsx','.js','.jsx','.css','.json','.html'}and rel not in scoped:
  assert(S/rel).read_bytes()==p.read_bytes(),rel;preserved.append(rel)
  if(OLD/rel).is_file()and(OLD/rel).read_bytes()!=p.read_bytes():latest.append(rel)
for item in M['changedFiles']:
 rel=item['path'];actual=A/rel;base=Path(item['preimage']);wanted=OLD/rel
 before=actual.read_bytes();pre=E/'current-target-preimages'/rel;pre.parent.mkdir(parents=True,exist_ok=True);pre.write_bytes(before)
 if before==base.read_bytes():after=wanted.read_bytes()
 else:
  assert rel=='apps/web/src/App.tsx',('New concurrent scoped change',rel)
  merge=subprocess.run(['git','merge-file','-p',str(pre),str(base),str(wanted)],cwd=R,capture_output=True)
  (E/'current-App-merge.stdout').write_bytes(merge.stdout);(E/'current-App-merge.stderr').write_bytes(merge.stderr)
  assert merge.returncode==0,('App merge conflict',merge.returncode)
  after=merge.stdout
  assert after!=before and 'hotRouteViews' in after.decode()and'finishOfflineRestoreSync'in after.decode()
  (D/'current-App-preserved.patch').write_text(''.join(difflib.unified_diff(wanted.read_text().splitlines(True),after.decode().splitlines(True),fromfile='tested190/App.tsx',tofile='merged-current/App.tsx')))
 (S/rel).write_bytes(after)
 post=E/'current-target-after'/rel;post.parent.mkdir(parents=True,exist_ok=True);post.write_bytes(after)
assert all((S/rel).read_bytes()==(A/rel).read_bytes()for rel in preserved)
for name in ['index.html','sw.js']:(E/('current-observed-'+name)).write_bytes((A/'apps/web/dist'/name).read_bytes())
previous=json.loads((E/'merged-source-inputs.json').read_text())['concurrentChangesIncluded']
inputs={'capturedAt':datetime.now(timezone.utc).isoformat(),'source':str(S),'dist':str(B),'preservedCurrentFiles':preserved,'concurrentChangesIncluded':sorted(set(previous+latest+['apps/web/src/App.tsx'])),'newChangesSinceFinal':latest,'appThreeWayMergeExit':0,'productSourceMutated':False}
save('current-source-inputs',inputs);print('CURRENT190_CAPTURED',json.dumps({k:v for k,v in inputs.items()if k!='preservedCurrentFiles'}),flush=True)
build=(D/'build-final-thin.mjs').read_text().replace(str(OLD),str(S)).replace('atlas-final-190-','atlas-current-190-')
(D/'build-current-thin.mjs').write_text(build)
results=[]
for name,args in [('build',['node','--experimental-transform-types',str(D/'build-current-thin.mjs'),str(B)]),('typecheck',['node',str(A/'node_modules/typescript/bin/tsc'),'--noEmit'])]:
 with(E/(name+'-current.log')).open('w')as log:run=subprocess.run(args,cwd=S,stdout=log,stderr=subprocess.STDOUT)
 results.append({'name':name,'exitCode':run.returncode});print('CURRENT190_GATE',json.dumps(results[-1]),flush=True)
 assert run.returncode==0
entries=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(B/'index.html').read_text());module=next(Path(x).name for x in entries if x.endswith('.js'))
save('current-build-results',{'at':datetime.now(timezone.utc).isoformat(),'complete':True,'results':results,'entries':entries,'module':module})
native=(D/'verify-final-native-cold.py').read_text().replace("W/'dist-final'","W/'dist-current'").replace('native-runtime-final-cold','native-runtime-current-cold').replace('profile-final-cold','profile-current-cold').replace("E/'native-final-cold'","E/'native-current-cold'").replace('index-CEogAmdy.js',module)
nativePath=D/'verify-current-native-cold.py';assert not nativePath.exists();nativePath.write_text(native)
with(E/'native-current-cold-process.log').open('w')as log:run=subprocess.run([sys.executable,'-u',str(nativePath)],cwd=R,stdout=log,stderr=subprocess.STDOUT)
print('CURRENT190_NATIVE_COLD_EXIT',run.returncode,flush=True);assert run.returncode==0
deploy=(D/'integrate-and-deploy-final190.py').read_text()
deploy=deploy.replace('/source-final','/source-current').replace('/dist-final','/dist-current').replace('merged-source-inputs.json','current-source-inputs.json').replace('final-build-results.json','current-build-results.json').replace('native-final-qualified/verification.json','native-current-cold/verification.json').replace('native-final-cold/verification.json','native-current-cold/verification.json').replace('index-CEogAmdy.js',module).replace("E/'observed-current-index.html'","E/'current-observed-index.html'")
deploy=replace_exact(deploy,"before=Path(item['preimage']).read_bytes();after=(S/rel).read_bytes()","before=(E/'current-target-preimages'/rel).read_bytes();after=(S/rel).read_bytes()")
deploy=replace_exact(deploy,"expected=E/'opfs-cache-after.ts'if rel=='apps/web/src/lib/offline-backup.ts'else Path(item['after'])","expected=E/'current-target-after'/rel")
deployPath=D/'integrate-and-deploy-current190.py';assert not deployPath.exists();deployPath.write_text(deploy)
with(E/'deployment-current-process.log').open('w')as log:run=subprocess.run([sys.executable,'-u',str(deployPath)],cwd=R,stdout=log,stderr=subprocess.STDOUT)
print('CURRENT190_DEPLOY_EXIT',run.returncode,flush=True);assert run.returncode==0
print('CURRENT190_COMPLETE',module,flush=True)
