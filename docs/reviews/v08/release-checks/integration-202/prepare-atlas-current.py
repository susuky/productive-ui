from pathlib import Path
from datetime import datetime,timezone
import json,shutil,subprocess,re,difflib,sys
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-202';E=R/'evidence/v08/release-checks/integration-202/atlas';W=R/'.artifacts/release-integration-202'
C=R/'.artifacts/atlas-evolution-196/candidate';S=W/'atlas-source-current';B=W/'atlas-dist-current'
M=json.loads((R/'docs/reviews/v08/atlas-evolution-196/changed-source-manifest.json').read_text())
assert json.loads((R/'evidence/v08/atlas-evolution-196/12-closure-and-freeze.json').read_text())['module']==['index-CItDdhC8.js']
assert not S.exists()and not B.exists()
E.mkdir(parents=True,exist_ok=True)
def dump(name,data):(E/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4][:-1])<80
shutil.copytree(C,S,symlinks=True)
for rel in ['apps/web/src','packages']:
 target=S/rel;assert target.is_dir()and not target.is_symlink()
 shutil.rmtree(target);shutil.copytree(A/rel,target,symlinks=True,ignore=shutil.ignore_patterns('node_modules','.cache','__pycache__'))
# Freeze the small actual test input set used by the current TypeScript project.
if(S/'tests').is_symlink():(S/'tests').unlink()
elif(S/'tests').exists():shutil.rmtree(S/'tests')
(S/'tests').mkdir()
testfiles=[]
for rel in subprocess.check_output(['rg','--files','tests'],cwd=A,text=True).splitlines():
 p=A/rel
 if p.is_file()and p.suffix in{'.ts','.tsx','.js','.mjs','.json'}:
  q=S/rel;q.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,q);testfiles.append(rel)
configs=['package.json','package-lock.json','tsconfig.json','apps/web/index.html','apps/web/vite.config.ts']
for rel in configs:shutil.copy2(A/rel,S/rel)
# Snapshot the existing worker generator used for this frontend build.
if(S/'scripts').is_symlink():(S/'scripts').unlink()
elif(S/'scripts').exists():shutil.rmtree(S/'scripts')
shutil.copytree(A/'scripts',S/'scripts',symlinks=True,ignore=shutil.ignore_patterns('node_modules','.cache','__pycache__'))
scoped={x['path']for x in M['files']}
inputs=[];concurrent=[];preserved=[]
source_paths=subprocess.check_output(['rg','--files','apps/web/src','packages','scripts'],cwd=A,text=True).splitlines()+testfiles+configs
for rel in sorted(set(source_paths)):
 p=A/rel
 if not p.is_file()or p.is_symlink():continue
 fixed=S/rel;assert fixed.is_file(),rel
 raw=p.read_bytes();assert fixed.read_bytes()==raw,'Concurrent change during capture: '+rel
 old=C/rel
 different=old.is_file()and not old.is_symlink()and old.read_bytes()!=raw
 if different:concurrent.append(rel)
 inputs.append({'path':rel,'bytes':len(raw),'differentFrom196Input':different})
 if rel not in scoped:preserved.append(rel)
changes=[]
for item in M['files']:
 rel=item['path'];before=(A/rel).read_bytes();base=Path(item['preimage']).read_bytes();candidate=Path(item['postimage']).read_bytes()
 for folder,data in [('current-preimages',before),('baseline196',base),('candidate196',candidate)]:
  p=E/folder/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
 if before==base:merged=candidate;method='exact preimage'
 else:
  result=subprocess.run(['git','merge-file','-p',str(E/'current-preimages'/rel),str(E/'baseline196'/rel),str(E/'candidate196'/rel)],cwd=R,capture_output=True)
  out=E/'merge-results'/rel;out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(result.stdout);out.with_suffix(out.suffix+'.stderr').write_bytes(result.stderr)
  assert result.returncode==0,('Concurrent source requires manual merge',rel,result.returncode)
  merged=result.stdout;method='three-way merge'
 (S/rel).write_bytes(merged)
 post=E/'merged-postimages'/rel;post.parent.mkdir(parents=True,exist_ok=True);post.write_bytes(merged)
 changes.append({'path':rel,'method':method,'beforeBytes':len(before),'afterBytes':len(merged)})
assert all((S/rel).read_bytes()==(A/rel).read_bytes()for rel in preserved),'Concurrent unscoped change during capture'
patch=[]
for item in changes:
 rel=item['path'];before=(E/'current-preimages'/rel).read_text();after=(S/rel).read_text()
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel,n=4))
(D/'atlas-current-merge.patch').write_text(''.join(patch))
for name in ['index.html','sw.js']:shutil.copy2(A/'apps/web/dist'/name,E/('observed-'+name))
dump('current-source-inputs',{'at':datetime.now(timezone.utc).isoformat(),'source':str(S),'dist':str(B),'files':inputs,'preservedFiles':preserved,'concurrentChangesFrom196Input':concurrent,'changes':changes,'actualSourceMutated':False,'actualGitOperations':False,'disk':disk})
build=(R/'docs/reviews/v08/release-checks/integration-190/build-current-thin.mjs').read_text()
build=build.replace('/home/nvidia/ping/productive-ui/.artifacts/release-integration-190/source-current',str(S)).replace("from '/home/nvidia/ping/training-atlas/scripts/offline-worker.ts'","from '"+str(S/'scripts/offline-worker.ts')+"'").replace('atlas-current-190-','atlas-current-202-')
script=D/'build-atlas-current-thin.mjs';assert not script.exists();script.write_text(build)
results=[]
for name,args in [('build',['node','--experimental-transform-types',str(script),str(B)]),('typecheck',['node',str(A/'node_modules/typescript/bin/tsc'),'--noEmit'])]:
 with(E/(name+'.log')).open('w')as log:run=subprocess.run(args,cwd=S,stdout=log,stderr=subprocess.STDOUT,timeout=300)
 results.append({'name':name,'exitCode':run.returncode});dump('build-results',{'complete':False,'steps':results});print(json.dumps(results[-1]),flush=True)
 assert run.returncode==0,(name,run.returncode)
entries=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(B/'index.html').read_text())
dump('build-results',{'at':datetime.now(timezone.utc).isoformat(),'complete':True,'steps':results,'entries':entries,'module':next(Path(x).name for x in entries if x.endswith('.js')),'allUnscopedSourceStillCurrent':all((S/rel).read_bytes()==(A/rel).read_bytes()for rel in preserved)})
print(json.dumps({'complete':True,'entries':entries,'changes':changes,'concurrentPathsPreserved':concurrent,'inputFiles':len(inputs)}),flush=True)
