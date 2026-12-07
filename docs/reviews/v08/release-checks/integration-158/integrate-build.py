#!/usr/bin/env python3
"""Integrate the frozen Kanso155 frontend and preserve the current mobile notebook rule."""
from pathlib import Path
from datetime import datetime, timezone
import difflib, json, os, shutil, subprocess, time

R=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/release-checks/integration-158'
E=R/'evidence/v08/release-checks/integration-158'
W=R/'.artifacts/release-integration-158'
F=R/'evidence/v08/kanso-evolution-155'
for p in (D,E,W): p.mkdir(parents=True,exist_ok=True)
def save(name,value):
    (E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True)
assert int(disk.splitlines()[-1].split()[4].rstrip('%'))<80
manifest=json.loads((R/'docs/reviews/v08/kanso-evolution-155/manifest.json').read_text())
assert manifest['actual_app']==str(A)
assert manifest['candidate_dist']=='.artifacts/kanso-evolution-155/dist-final2'
assert set(manifest['build'][k] for k in ['TypeScript','Vite'])=={'passed'}
allowed={'src/App.tsx','src/components/WorkspaceNavigation.tsx','src/lib/useWorkspaceLayout.ts','src/components/NoteTabs.tsx','src/components/NoteTasks.tsx','src/components/CommandPalette.tsx','src/writing-desk.css'}
assert {r['path'] for r in manifest['changed_files']}==allowed
facts=json.loads((F/'final-validation-summary.json').read_text())
assert facts['final_dist']==manifest['candidate_dist']
assert facts['cold_notes']==18 and facts['cold_blocks']==97
assert facts['cold_title_matches']==18 and facts['cold_text_differences']==0 and facts['cold_all_offline']
assert facts['pageerrors']==[]
native=[]
for name in ['final2-online-roundtrip-raw-diff.json','final2-offline-fresh-restore-raw-diff.json']:
    observed=json.loads((F/name).read_text())
    assert observed['left_counts']==observed['right_counts']=={'notes':18,'notebooks':10,'versions':24,'attachments':2}
    assert {x['path'] for x in observed['manifest_diffs']}=={'$.sourceOrigins[0]','$.exported_at','$.attachments[0].path','$.attachments[1].path'}
    values=[x for x in observed['entries'] if x['name'].startswith(('documents/','versions/'))]
    assert len(values)==42 and all(x['direct_bytes_equal'] for x in values)
    assert len(observed['media'])==2 and all(x['direct_bytes_equal'] for x in observed['media'])
    native.append({'evidence':str(F/name),'counts':observed['left_counts'],'rawManifestDifferences':observed['manifest_diffs'],'media':observed['media']})
closed=json.loads((F/'34-final-all-owned-closed.json').read_text())
assert all(not v for v in closed.values())
before=E/'actual-preimages'
after=E/'actual-source'
build=W/'dist-integrated-actual'
assert not before.exists() and not after.exists() and not build.exists()
records=[]; patch=[]; merge={}
for row in manifest['changed_files']:
    rel=row['path']; target=A/rel
    pre=(R/row['preimage']).read_bytes()
    post=(R/row['postimage']).read_bytes()
    current=target.read_bytes()
    assert len(pre)==row['before_bytes'] and len(post)==row['after_bytes']
    assert (R/manifest['candidate_root']/rel).read_bytes()==post
    if rel=='src/writing-desk.css':
        observed=(R/manifest['concurrent_change']['observed_copy']).read_bytes()
        assert current==observed and current.startswith(pre) and post.startswith(pre)
        concurrent=current[len(pre):]
        assert len(concurrent)==237
        old=b'.content-toolbar .mobile-current-identity .mobile-current-notebook { display:block; min-inline-size:0; max-block-size:none; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; overflow-wrap:normal; }'
        new=old.replace(b'white-space:nowrap',b'white-space:normal').replace(b'overflow-wrap:normal',b'overflow-wrap:anywhere')
        assert post.count(old)==1
        integrated=post.replace(old,new)+concurrent
        assert integrated.endswith(concurrent)
        merge={'path':rel,'concurrentBytes':len(concurrent),'concurrentSource':manifest['concurrent_change']['observed_copy'],'concurrentBlockPreservedVerbatim':True,'candidateAdjustment':'Allow wrapping in the candidate notebook label so the preserved concurrent two-line rule remains effective.','followup':'Actual integrated build at narrow normal and true 2x text; header, native location menu and manuscript.'}
    else:
        assert current==pre,'Concurrent target changed: '+rel
        integrated=post
    b=before/rel; a=after/rel
    b.parent.mkdir(parents=True,exist_ok=True); a.parent.mkdir(parents=True,exist_ok=True)
    b.write_bytes(current); a.write_bytes(integrated)
    patch.extend(difflib.unified_diff(current.decode().splitlines(True),integrated.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
    records.append({'path':rel,'before':str(b),'after':str(a),'frozenBefore':row['preimage'],'frozenAfter':row['postimage'],'beforeMatchesFrozen':current==pre,'afterMatchesFrozen':integrated==post})
(D/'actual-source.patch').write_text(''.join(patch))
for row in records:
    assert (A/row['path']).read_bytes()==Path(row['before']).read_bytes()
for row in records: shutil.copy2(row['after'],A/row['path'])
save('actual-source-integration',{'at':datetime.now(timezone.utc).isoformat(),'sourcePaths':sorted(allowed),'files':records,'concurrentMerge':merge,'nativeEvidence':native,'actualSourceStaged':False,'actualSourceCommitted':False,'backendModified':False,'configurationModified':False})
print('KANSO155_INTEGRATED',len(records),flush=True)
checks=[]
def run_check(label,argv,logname):
    started=time.monotonic()
    with (E/logname).open('w') as log:
        result=subprocess.run(argv,cwd=A,stdout=log,stderr=subprocess.STDOUT)
    checks.append({'label':label,'exitCode':result.returncode,'durationSeconds':round(time.monotonic()-started,3)})
    save('actual-checks',{'checks':checks,'passed':False})
    assert result.returncode==0,label
run_check('TypeScript',['node','node_modules/typescript/bin/tsc','--noEmit'],'actual-typecheck.log')
build.mkdir(); shared=0
for source in (A/'public').rglob('*'):
    if not source.is_file(): continue
    rel=source.relative_to(A/'public')
    if str(rel)=='sw.js': continue
    target=build/rel; target.parent.mkdir(parents=True,exist_ok=True)
    os.link(source,target); shared+=1
code="import {build} from 'vite';await build({configFile:'vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
run_check('Vite production build',['node','--input-type=module','-e',code],'actual-build.log')
for row in records: assert (A/row['path']).read_bytes()==Path(row['after']).read_bytes()
result={'at':datetime.now(timezone.utc).isoformat(),'checks':checks,'passed':True,'build':str(build),'sharedPublicFiles':shared,'sourcePaths':sorted(allowed),'concurrentMerge':merge,'candidateProofScope':'Exact dist-final2; six source files integrated unchanged. Actual CSS also preserves the concurrent two-line mobile notebook rule.','actualFollowupScope':'Narrow normal/true2x header, native location menu and manuscript.'}
save('actual-checks',result)
print(json.dumps(result,ensure_ascii=False),flush=True)
