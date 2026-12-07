from pathlib import Path
from datetime import datetime,timezone
import json,shutil,subprocess,re,difflib,sys
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-202';E=R/'evidence/v08/release-checks/integration-202/atlas/qualified';W=R/'.artifacts/release-integration-202'
C=R/'.artifacts/atlas-evolution-196/candidate';S=W/'atlas-source-current';B=W/'atlas-dist-current'
M=json.loads((R/'docs/reviews/v08/atlas-evolution-196/changed-source-manifest.json').read_text())
assert json.loads((R/'evidence/v08/atlas-evolution-196/12-closure-and-freeze.json').read_text())['module']==['index-CItDdhC8.js']
assert S.exists()and not B.exists()
E.mkdir(parents=True,exist_ok=True)
def dump(name,data):(E/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4][:-1])<80
configs=['package.json','package-lock.json','tsconfig.json','apps/web/index.html','apps/web/vite.config.ts']
testfiles=[rel for rel in subprocess.check_output(['rg','--files','tests'],cwd=A,text=True).splitlines()if(A/rel).is_file()and(A/rel).suffix in{'.ts','.tsx','.js','.mjs','.json'}]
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
 elif rel=='apps/web/src/pages/Training.tsx':
  text=before.decode()
  oldlabel="const moreLabel = reusable ? c('重用與更多操作', 'Reuse and more actions', '再利用とその他の操作') : c('更多操作', 'More actions', 'その他の操作');"
  newlabel="const moreLabel = c('更多操作', 'More actions', 'その他の操作');"
  oldvisible="{c('重用', 'Reuse', '再利用')}";newvisible="{c('更多', 'More', 'その他')}"
  assert text.count(oldlabel)==1 and text.count(oldvisible)==1
  merged=text.replace(oldlabel,newlabel,1).replace(oldvisible,newvisible,1).encode()
  assert b'setOpened(true)' in merged and b'this.revealAddedBlock' in merged and b'data-training-block-id' in merged
  method='Manual composition: preserve current lazy action mounting and added-block reveal; apply only the two196 More labels'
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
(D/'atlas-current-qualified-merge.patch').write_text(''.join(patch))
for name in ['index.html','sw.js']:shutil.copy2(A/'apps/web/dist'/name,E/('observed-'+name))
dump('current-source-inputs',{'at':datetime.now(timezone.utc).isoformat(),'source':str(S),'dist':str(B),'files':inputs,'preservedFiles':preserved,'concurrentChangesFrom196Input':concurrent,'changes':changes,'actualSourceMutated':False,'actualGitOperations':False,'disk':disk})
build=(R/'docs/reviews/v08/release-checks/integration-190/build-current-thin.mjs').read_text()
build=build.replace('/home/nvidia/ping/productive-ui/.artifacts/release-integration-190/source-current',str(S)).replace("from '/home/nvidia/ping/training-atlas/scripts/offline-worker.ts'","from '"+str(S/'scripts/offline-worker.ts')+"'").replace('atlas-current-190-','atlas-current-202-')
script=D/'build-atlas-current-qualified-thin.mjs';assert not script.exists();script.write_text(build)
results=[]
for name,args in [('build',['node','--experimental-transform-types',str(script),str(B)]),('typecheck',['node',str(A/'node_modules/typescript/bin/tsc'),'--noEmit'])]:
 with(E/(name+'.log')).open('w')as log:run=subprocess.run(args,cwd=S,stdout=log,stderr=subprocess.STDOUT,timeout=300)
 results.append({'name':name,'exitCode':run.returncode});dump('build-results',{'complete':False,'steps':results});print(json.dumps(results[-1]),flush=True)
 assert run.returncode==0,(name,run.returncode)
entries=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(B/'index.html').read_text())
dump('build-results',{'at':datetime.now(timezone.utc).isoformat(),'complete':True,'steps':results,'entries':entries,'module':next(Path(x).name for x in entries if x.endswith('.js')),'allUnscopedSourceStillCurrent':all((S/rel).read_bytes()==(A/rel).read_bytes()for rel in preserved)})
print(json.dumps({'complete':True,'entries':entries,'changes':changes,'concurrentPathsPreserved':concurrent,'inputFiles':len(inputs)}),flush=True)
