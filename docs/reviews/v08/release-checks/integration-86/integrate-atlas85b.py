#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,shutil,os,difflib
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/training-atlas')
W=R/'.artifacts/release-integration-86/atlas85'; W.mkdir(parents=True,exist_ok=True)
E=R/'evidence/v08/release-checks/integration-86/atlas85'; E.mkdir(parents=True,exist_ok=True)
D=R/'.artifacts/atlas-evolution-85/dist-integrated-actual'
manifest=json.loads((R/'docs/reviews/v08/atlas-evolution-85/frontend-manifest.json').read_text())
def save(name,obj):(E/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
assert not D.exists(),'Existing build: observe previous execution.'
disk=shutil.disk_usage('/'); assert disk.used/disk.total<.80
plans=[];report=[]
for row in manifest['files']:
 rel=row['path']; actual=A/rel; before=Path(row['before']).read_bytes(); after=Path(row['after']).read_bytes(); current=actual.read_bytes()
 saved=W/'source-before'/rel; saved.parent.mkdir(parents=True,exist_ok=True); saved.write_bytes(current)
 if current==before: merged=after; mode='exact-preimage'
 else:
  final=W/'source-after'/rel; final.parent.mkdir(parents=True,exist_ok=True)
  result=subprocess.run(['git','merge-file','-p',str(saved),row['before'],row['after']],capture_output=True)
  (E/(Path(rel).name+'.merge.log')).write_bytes(result.stderr)
  assert result.returncode==0,(rel,result.returncode,result.stderr.decode())
  merged=result.stdout;mode='three-way-preserved-concurrent-source'
 final=W/'source-after'/rel;final.parent.mkdir(parents=True,exist_ok=True);final.write_bytes(merged)
 plans.append((actual,current,merged))
 report.append({'path':rel,'mode':mode,'currentBytes':len(current),'integratedBytes':len(merged)})
testrel='tests/training-mobile-hierarchy.test.ts'
testnow=(A/testrel).read_bytes()
testcopy=W/'test-patch'/testrel;testcopy.parent.mkdir(parents=True,exist_ok=True);testcopy.write_bytes(testnow)
testtext=testnow.decode()
old="node.props.className === 'session-save-state' && node.props.children === '已存本機'"
new="node.props.className === 'session-save-state' && node.props.role === 'status' && serverRender(node).includes('已存本機')"
assert testtext.count(old)==2,testtext.count(old)
testtext=testtext.replace(old,new)
needle="    const save = nodes(view.render()).find(node => node.props['data-ux-action'] === 'save_workout');"
assert testtext.count(needle)==1
testtext=testtext.replace(needle,needle+"\n    assert(save, 'pending input exposes the existing save action');")
testcopy.write_text(testtext)
(E/'test-adaptation.log').write_text('Kept current ready() and save action/aria selectors; updated two saved status assertions and added save presence assertion.\n')
plans.append((A/testrel,testnow,testcopy.read_bytes()));report.append({'path':testrel,'mode':'apply-existing-affected-test-adaptation','currentBytes':len(testnow),'integratedBytes':testcopy.stat().st_size})
save('integration-plan',{'at':datetime.now(timezone.utc).isoformat(),'files':report})
assert all(path.read_bytes()==old for path,old,new in plans),'Source changed during preparation.'
for path,old,new in plans:path.write_bytes(new)
save('actual-source-integration',{'at':datetime.now(timezone.utc).isoformat(),'files':report,'actualSourceStaged':False,'actualSourceCommitted':False,'backendOrConfigurationChanged':False})
patchtext=''.join(''.join(difflib.unified_diff(old.decode().splitlines(True),new.decode().splitlines(True),fromfile='a/'+str(path.relative_to(A)),tofile='b/'+str(path.relative_to(A)))) for path,old,new in plans)
(R/'docs/reviews/v08/release-checks/integration-86/atlas85-actual-integration.patch').write_text(patchtext)
checks=[]
for label,cmd in [('typecheck',['npm','run','typecheck']),('affected-tests',['node','--experimental-transform-types','--test','tests/training-mobile-hierarchy.test.ts','tests/training-save-planned.test.ts','tests/page-coach-ui.test.ts','tests/backup-bundles.test.ts','tests/backup-polling-ui.test.ts','tests/workout-recovery.test.ts'])]:
 with (E/(label+'.log')).open('w') as f:p=subprocess.run(cmd,cwd=A,stdout=f,stderr=subprocess.STDOUT)
 checks.append({'label':label,'command':cmd,'exitCode':p.returncode});save('actual-checks',{'checks':checks,'passed':False})
 print(label,p.returncode,flush=True); assert p.returncode==0,label
D.mkdir();shared=0;copied=0
public=A/'apps/web/public'
for source in public.rglob('*'):
 if not source.is_file():continue
 target=D/source.relative_to(public);target.parent.mkdir(parents=True,exist_ok=True)
 if 'exercise-media' in source.parts:os.link(source,target);shared+=1
 else:shutil.copy2(source,target);copied+=1
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(D))+",emptyOutDir:false,copyPublicDir:false}})"
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None)
with (E/'build.log').open('w') as f:p=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=f,stderr=subprocess.STDOUT)
checks.append({'label':'build','exitCode':p.returncode})
save('actual-checks',{'checks':checks,'passed':all(c['exitCode']==0 for c in checks),'build':str(D),'sharedMediaFiles':shared,'copiedPublicFiles':copied})
assert p.returncode==0,'build'
print('ATLAS85_ACTUAL_BUILD_READY',str(D),flush=True)
