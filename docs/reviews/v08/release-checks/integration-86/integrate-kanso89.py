from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,shutil,os,difflib
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/kanso')
W=R/'.artifacts/release-integration-86/kanso89';E=R/'evidence/v08/release-checks/integration-86/kanso89'
W.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
D=R/'.artifacts/kanso-evolution-89/dist-integrated-actual'
M=json.loads((R/'.artifacts/kanso-evolution-89/manifest.json').read_text())
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
assert not D.exists(),'Observe the existing integration build.'
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
plans=[];records=[]
for row in M['changedFiles']:
 rel=row['path'];target=A/rel;current=target.read_bytes();before=Path(row['preimage']).read_bytes();after=Path(row['candidate']).read_bytes()
 saved=W/'source-before'/rel;saved.parent.mkdir(parents=True,exist_ok=True);saved.write_bytes(current)
 if current==before:merged=after;mode='exact-preimage'
 else:
  p=subprocess.run(['git','merge-file','-p',str(saved),row['preimage'],row['candidate']],capture_output=True)
  (E/(Path(rel).name+'.merge.log')).write_bytes(p.stderr);assert p.returncode==0,(rel,p.returncode)
  merged=p.stdout;mode='three-way-preserved-current'
 dest=W/'source-after'/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(merged)
 plans.append((target,current,merged));records.append({'path':rel,'mode':mode,'beforeBytes':len(current),'afterBytes':len(merged)})
assert all(p.read_bytes()==before for p,before,after in plans),'Source changed during preparation.'
for p,before,after in plans:p.write_bytes(after)
save('actual-source-integration',{'at':datetime.now(timezone.utc).isoformat(),'sourcePaths':[r['path'] for r in records],'files':records,'actualSourceStaged':False,'actualSourceCommitted':False,'backendChanged':False,'databaseWrites':False})
patch=''.join(''.join(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+str(p.relative_to(A)),tofile='b/'+str(p.relative_to(A)))) for p,before,after in plans)
(R/'docs/reviews/v08/release-checks/integration-86/kanso89-actual-integration.patch').write_text(patch)
checks=[]
with (E/'typecheck.log').open('w') as f:p=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=A,stdout=f,stderr=subprocess.STDOUT)
checks.append({'label':'typecheck','exitCode':p.returncode});save('actual-checks',{'checks':checks,'passed':False});print('TYPECHECK',p.returncode,flush=True);assert p.returncode==0
D.mkdir();shared=0
for source in (A/'public').rglob('*'):
 if not source.is_file():continue
 rel=source.relative_to(A/'public')
 if str(rel)=='sw.js':continue
 target=D/rel;target.parent.mkdir(parents=True,exist_ok=True);os.link(source,target);shared+=1
code="import {build} from 'vite';await build({configFile:'vite.config.ts',build:{outDir:"+json.dumps(str(D))+",emptyOutDir:false,copyPublicDir:false}})"
with (E/'build.log').open('w') as f:p=subprocess.run(['node','--input-type=module','-e',code],cwd=A,stdout=f,stderr=subprocess.STDOUT)
checks.append({'label':'build','exitCode':p.returncode});save('actual-checks',{'checks':checks,'passed':all(x['exitCode']==0 for x in checks),'build':str(D),'sharedPublicFiles':shared})
assert p.returncode==0,'build'
print('KANSO89_ACTUAL_BUILD_READY',str(D),flush=True)
