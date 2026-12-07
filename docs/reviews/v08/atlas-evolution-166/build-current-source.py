from pathlib import Path
from datetime import datetime,timezone
import json,os,subprocess,shutil,difflib,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/atlas-evolution-166';E=R/'evidence/v08/atlas-evolution-166';W=R/'.artifacts/atlas-evolution-166'
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
# Freeze only the small frontend and imported domain sources while actual work continues.
snap=W/'current-source';assert not snap.exists()
for rel in ['apps/web/src','packages/domain']:
 shutil.copytree(A/rel,snap/rel)
manifest=json.loads((D/'source-manifest.json').read_text())
for row in manifest:
 rel=row['path'];p=D/'source-candidate2'/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(Path(row['after']).read_bytes())
for rel in ['apps/web/src/pages/Training.tsx','apps/web/src/components/WorkoutPlanReference.tsx']:
 text=(snap/rel).read_text()
 for directory in ['source-before','source-after']:
  out=D/directory/rel;out.parent.mkdir(parents=True,exist_ok=True);assert not out.exists();out.write_text(text)
 manifest.append({'path':rel,'before':str(D/'source-before'/rel),'after':str(D/'source-after'/rel),'beforeBytes':len(text.encode()),'afterBytes':len(text.encode()),'concurrentFunctionalityPreserved':True})
rel='apps/web/src/pages/Training.tsx';p=D/'source-after'/rel;t=p.read_text()
old="{reusable ? <span>{c('重用', 'Reuse', '再利用')}</span> : <Icon name=\"more\" size={22}/>}"
new="{reusable ? <><span className=\"workout-more-label\">{c('重用', 'Reuse', '再利用')}</span><span className=\"workout-more-symbol\"><Icon name=\"more\" size={22}/></span></> : <Icon name=\"more\" size={22}/>}"
assert t.count(old)==1;t=t.replace(old,new);p.write_text(t)
rel='apps/web/src/components/WorkoutPlanReference.tsx';p=D/'source-after'/rel;t=p.read_text()
old='<Icon name="journal" size={18}/>{c(\'課表\', \'Plan\', \'プラン\')}</Button>'
new='<Icon name="journal" size={18}/><span className="workout-plan-reference-label">{c(\'課表\', \'Plan\', \'プラン\')}</span></Button>'
assert t.count(old)==1;t=t.replace(old,new);p.write_text(t)
css='''
/* The current source keeps plan access in a sticky command bar. Share its first row. */
.workout-more-symbol {display:none}
.main-content .workout-editor:has(>.workout-command-bar) {display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 16px}
.main-content .workout-editor:has(>.workout-command-bar)>header.workout-session-header {display:contents}
.main-content .workout-editor:has(>.workout-command-bar)>header>.training-date {grid-column:1;grid-row:1;align-self:center;min-inline-size:0}
.main-content .workout-editor:has(>.workout-command-bar)>header>.compact-session-top {grid-column:1/-1;grid-row:2;margin:0;padding-block-end:20px;border-block-end:1px solid var(--line)}
.main-content .workout-editor:has(>.workout-command-bar)>.workout-command-bar {grid-column:2;grid-row:1;align-self:center;margin:0;padding:0;border:0;top:var(--atlas-activity-dock-height,0px);flex-wrap:nowrap}
.main-content .workout-editor:has(>.workout-command-bar)>:not(header):not(.workout-command-bar) {grid-column:1/-1;grid-row:auto}
@media(max-width:760px) {
 .main-content .workout-editor:has(>.workout-command-bar) {gap:4px 8px}
 .main-content .workout-editor:has(>.workout-command-bar)>header>.compact-session-top {padding-block-end:4px}
 .main-content .workout-editor:has(>.workout-command-bar)>.workout-command-bar {top:calc(52px + var(--atlas-activity-dock-height,0px));gap:2px}
 .main-content .workout-editor>.workout-command-bar .session-status-label {display:none}
 .main-content .workout-editor .workout-plan-reference-label {display:none}
 .main-content .workout-editor .workout-command-bar .workout-plan-reference {inline-size:44px;min-inline-size:44px;padding:0;justify-content:center}
}
@media(max-width:359px) {
 .main-content .workout-editor .workout-command-bar .workout-more-label,
 .main-content .workout-editor .workout-command-bar .workout-settings-action>span {display:none}
 .main-content .workout-editor .workout-command-bar .workout-more-symbol {display:flex}
 .main-content .workout-editor .workout-command-bar .workout-settings-action>svg {display:block}
 .main-content .workout-editor .workout-command-bar .workout-reuse-toggle,
 .main-content .workout-editor .workout-command-bar .workout-settings-action {inline-size:44px;min-inline-size:44px;padding:0;justify-content:center}
}
'''
p=D/'source-after/apps/web/src/components/TrainingComposition.css';p.write_text(p.read_text()+css)
(D/'current-source-layout.css').write_text(css)
patch=[]
for row in manifest:
 rel=row['path'];a=Path(row['after']).read_text();b=Path(row['before']).read_text();row['afterBytes']=len(a.encode())
 patch.extend(difflib.unified_diff(b.splitlines(True),a.splitlines(True),fromfile='before/'+rel,tofile='after/'+rel))
(D/'source-manifest-current.json').write_text(json.dumps(manifest,indent=2)+'\n');(D/'source-current.patch').write_text(''.join(patch))
build=W/'dist-current';assert not build.exists();build.mkdir()
for p in (A/'apps/web/public').iterdir():
 dst=build/p.name
 if p.name=='exercise-media':dst.symlink_to(p,target_is_directory=True)
 elif p.is_dir():
  for f in p.rglob('*'):
   if f.is_file():
    out=dst/f.relative_to(p);out.parent.mkdir(parents=True,exist_ok=True);os.link(f,out)
 else:os.link(p,dst)
overrides={str(A/p.relative_to(snap)):str(p) for p in snap.rglob('*') if p.is_file() and p.suffix in {'.ts','.tsx','.js','.jsx','.mts','.cts','.css','.json'}}
overrides.update({str(A/r['path']):r['after'] for r in manifest})
mapping=W/'source-inputs.json';mapping.write_text(json.dumps(overrides))
code="import {build} from 'vite';import {readFileSync} from 'node:fs';const overrides=JSON.parse(readFileSync("+json.dumps(str(mapping))+",'utf8'));await build({configFile:'apps/web/vite.config.ts',plugins:[{name:'atlas-current-recording166',enforce:'pre',load(id){if(overrides[id])return readFileSync(overrides[id],'utf8')}}],build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}});"
script=W/'build-current.mjs';script.write_text(code)
# Run through the actual Vite package while keeping every source input explicit.
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None);start=time.monotonic()
with (E/'current-build.log').open('w') as log:
 p=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
assert p.returncode==0,(E/'current-build.log').read_text()[-3000:]
result={'at':datetime.now(timezone.utc).isoformat(),'exitCode':p.returncode,'seconds':round(time.monotonic()-start,3),'build':str(build),'sourceSnapshot':str(snap),'frozenInputFiles':len(overrides),'sourceBytes':sum(p.stat().st_size for p in snap.rglob('*') if p.is_file()),'actualSourceEdited':False,'sourcePaths':[r['path'] for r in manifest],'preservedConcurrentChanges':['sticky plan access','pending plan access','previous-set values','advanced set fields','reference-only plan creation']}
(E/'current-build.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
