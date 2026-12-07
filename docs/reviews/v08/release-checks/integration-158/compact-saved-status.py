#!/usr/bin/env python3
"""Keep the completed save state compact while preserving all actionable save states."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,json,os,shutil,subprocess,time
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/release-checks/integration-158'
E=R/'evidence/v08/release-checks/integration-158'
W=R/'.artifacts/release-integration-158'
target=A/'src/writing-desk.css'
current=target.read_bytes()
assert current==(E/'actual-source/src/writing-desk.css').read_bytes()
preserved=E/'before-compact-saved-state'
assert not preserved.exists()
preserved.mkdir()
for rel in ['actual-source-integration.json','actual-checks.json']:
    shutil.copy2(E/rel,preserved/rel)
shutil.copy2(target,preserved/'writing-desk.css')
shutil.copy2(D/'actual-source.patch',preserved/'actual-source.patch')
old='.content-toolbar .mobile-current-identity .mobile-current-notebook { display:block; min-inline-size:0; max-block-size:none; white-space:normal; overflow:hidden; text-overflow:ellipsis; overflow-wrap:anywhere; }'
new=old.replace('white-space:normal','white-space:nowrap').replace('overflow-wrap:anywhere','overflow-wrap:normal')
text=current.decode();assert text.count(old)==1
text=text.replace(old,new)
text+='''
/* Completed sync stays accessible through the existing status control. */
@media(max-width:760px) {
 .content-toolbar.has-note .mobile-current-identity .mobile-current-notebook { white-space:normal; overflow-wrap:anywhere; }
 .content-toolbar.has-note .save-status.is-saved .save-status-trigger { inline-size:44px; min-inline-size:44px; justify-content:center; padding-inline:0; }
 .content-toolbar.has-note .save-status.is-saved .save-status-trigger > .save-status-label,
 .content-toolbar.has-note .save-status.is-saved .save-status-trigger > .save-status-compact { display:none; }
}
'''
observed=(R/'evidence/v08/kanso-evolution-155/source-freeze/actual-observed/src/writing-desk.css').read_bytes()
original=(R/'evidence/v08/kanso-evolution-155/source-freeze/preimages/src/writing-desk.css').read_bytes()
assert observed.startswith(original) and observed[len(original):] in text.encode()
target.write_text(text);shutil.copy2(target,E/'actual-source/src/writing-desk.css')
record=json.loads((E/'actual-source-integration.json').read_text())
record['concurrentMerge']['candidateAdjustment']='Preserved concurrent two-line mobile notebook block verbatim, scoped wrapping to mobile, and kept only completed sync icon-sized using the existing fully labelled status popover. Pending, local-only, failure and conflict labels remain unchanged.'
record['finalMobileRefinement']={'at':datetime.now(timezone.utc).isoformat(),'firstPassSource':str(preserved/'writing-desk.css'),'firstPassViews':str(E/'actual-ui-verification.json'),'sourcePath':'src/writing-desk.css','behavior':'Only data-state saved is compact on mobile. Existing button aria-label, title, live status and detail popover retain the full saved state.'}
(E/'actual-source-integration.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
patch=[]
for row in record['files']:
    patch.extend(difflib.unified_diff(Path(row['before']).read_text().splitlines(True),Path(row['after']).read_text().splitlines(True),fromfile='a/'+row['path'],tofile='b/'+row['path']))
(D/'actual-source.patch').write_text(''.join(patch))
build=W/'dist-integrated-final';assert not build.exists()
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
build.mkdir();shared=0
for source in (A/'public').rglob('*'):
    if not source.is_file():continue
    rel=source.relative_to(A/'public')
    if str(rel)=='sw.js':continue
    dest=build/rel;dest.parent.mkdir(parents=True,exist_ok=True);os.link(source,dest);shared+=1
code="import {build} from 'vite';await build({configFile:'vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
started=time.monotonic()
with (E/'actual-final-build.log').open('w') as log:
    proc=subprocess.run(['node','--input-type=module','-e',code],cwd=A,stdout=log,stderr=subprocess.STDOUT)
result={'at':datetime.now(timezone.utc).isoformat(),'passed':proc.returncode==0,'build':str(build),'checks':[json.loads((preserved/'actual-checks.json').read_text())['checks'][0],{'label':'Vite production build after CSS refinement','exitCode':proc.returncode,'durationSeconds':round(time.monotonic()-started,3)}],'sharedPublicFiles':shared,'sourcePaths':record['sourcePaths'],'concurrentMerge':record['concurrentMerge'],'originalBuild':str(W/'dist-integrated-actual')}
(E/'actual-checks.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
assert proc.returncode==0
for row in record['files']:assert (A/row['path']).read_bytes()==Path(row['after']).read_bytes()
print(json.dumps(result,ensure_ascii=False),flush=True)
