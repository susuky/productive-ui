"""Integrate only the five reviewed frontend edits, preserving the observed concurrent tab-navigation change."""
from pathlib import Path
from datetime import datetime, timezone
import json, subprocess, os, difflib
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/kanso-evolution-113';E=R/'evidence/v08/kanso-evolution-113'
W=R/'.artifacts/kanso-evolution-113';BUILD=W/'dist-integrated-actual'
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
freeze=json.loads((E/'freeze-cleanup.json').read_text());assert freeze['actual_source_preimages_exact'] and freeze['candidate_source_equals_built_input'];assert json.loads((E/'results.json').read_text())['matrix']['final_all_native_completed']
manifest=json.loads((D/'changed-manifest.json').read_text())
actual={};after={};records=[]
for row in manifest['files']:
 rel=row['source'];actual[rel]=(A/rel).read_bytes()
 old=W/'root-actual-before'/rel;old.parent.mkdir(parents=True,exist_ok=True);assert not old.exists();old.write_bytes(actual[rel])
 base=Path(row['preimage']);candidate=Path(row['candidate'])
 if actual[rel]==base.read_bytes():
  after[rel]=candidate.read_bytes();mode='exact reviewed change'
 else:
  result=subprocess.run(['git','merge-file','--stdout',str(old),str(base),str(candidate)],cwd=R,capture_output=True)
  if result.returncode:
   (E/'actual-source-merge-conflict.txt').write_bytes(result.stdout+result.stderr)
   raise RuntimeError('Resolve observed concurrent change before writing '+rel)
  after[rel]=result.stdout;mode='three-way merge preserves concurrent source edits'
 out=W/'root-source-after'/rel;out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(after[rel])
 records.append({'path':rel,'mode':mode,'actualPreimage':str(old),'sourceAfter':str(out)})
for rel in actual:assert (A/rel).read_bytes()==actual[rel],rel+' changed during preparation'
for rel in after:(A/rel).write_bytes(after[rel])
(D/'root-actual-source.patch').write_text(''.join(''.join(difflib.unified_diff(actual[rel].decode().splitlines(True),after[rel].decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel)) for rel in actual))
save('actual-source-integration',{'at':datetime.now(timezone.utc).isoformat(),'sourcePaths':list(actual),'files':records,'observedConcurrentChange':'Existing App back/forward history is retained in the frozen preimages; each file records its actual integration mode.','actualSourceStaged':False,'actualSourceCommitted':False,'backendModified':False,'configurationModified':False})
print('INTEGRATED113',len(after),flush=True)
checks=[]
with (E/'actual-typecheck.log').open('w') as f:p=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=A,stdout=f,stderr=subprocess.STDOUT)
checks.append({'label':'typecheck','exitCode':p.returncode});save('actual-checks',{'checks':checks,'passed':False});assert p.returncode==0,'actual typecheck'
assert not BUILD.exists();BUILD.mkdir();shared=0
for source in (A/'public').rglob('*'):
 if not source.is_file():continue
 rel=source.relative_to(A/'public')
 if str(rel)=='sw.js':continue
 target=BUILD/rel;target.parent.mkdir(parents=True,exist_ok=True);os.link(source,target);shared+=1
code="import {build} from 'vite';await build({configFile:'vite.config.ts',build:{outDir:"+json.dumps(str(BUILD))+",emptyOutDir:false,copyPublicDir:false}})"
with (E/'actual-build.log').open('w') as f:p=subprocess.run(['node','--input-type=module','-e',code],cwd=A,stdout=f,stderr=subprocess.STDOUT)
checks.append({'label':'build','exitCode':p.returncode})
save('actual-checks',{'at':datetime.now(timezone.utc).isoformat(),'checks':checks,'passed':all(x['exitCode']==0 for x in checks),'build':str(BUILD),'sharedPublicFiles':shared,'sourcePaths':list(actual),'concurrentNavigationPreserved':True})
assert p.returncode==0,'actual build'
print('ACTUAL_KANSO113_READY',str(BUILD),flush=True)
