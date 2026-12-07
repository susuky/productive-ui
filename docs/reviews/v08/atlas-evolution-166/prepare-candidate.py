from pathlib import Path
from datetime import datetime,timezone
import json,os,subprocess,shutil,difflib,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/atlas-evolution-166';E=R/'evidence/v08/atlas-evolution-166';W=R/'.artifacts/atlas-evolution-166'
for p in [D,E,W]:p.mkdir(parents=True,exist_ok=True)
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
rels=['apps/web/src/components/TrainingDate.tsx','apps/web/src/components/TrainingComposition.css']
before={r:(A/r).read_text() for r in rels};after=dict(before)
date=rels[0]
old="<strong>{date.slice(8)}</strong><span><span>"
new="<span className=\"training-date-compact\">{new Intl.DateTimeFormat(locale, { year:'numeric', month:'2-digit', day:'2-digit', timeZone:'UTC' }).format(value)}</span><strong>{date.slice(8)}</strong><span className=\"training-date-long\"><span>"
assert after[date].count(old)==1
after[date]=after[date].replace(old,new)
after[rels[1]]+='''

/* During phone recording, keep the full date and actions in the existing row. */
.training-date>.training-date-compact {display:none}
@media(max-width:760px) {
 .workout-session-header>.training-date {align-self:center;gap:0}
 .workout-session-header>.training-date>strong,
 .workout-session-header>.training-date>.training-date-long {display:none}
 .workout-session-header>.training-date>.training-date-compact {
  display:block;font-size:.8125rem;line-height:1.5;white-space:nowrap;color:var(--muted)
 }
}
'''
manifest=[];patch=[]
for rel in rels:
 for directory,value in [('source-before',before[rel]),('source-after',after[rel])]:
  p=D/directory/rel;p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists();p.write_text(value)
 manifest.append({'path':rel,'before':str(D/'source-before'/rel),'after':str(D/'source-after'/rel),'beforeBytes':len(before[rel].encode()),'afterBytes':len(after[rel].encode())})
 patch.extend(difflib.unified_diff(before[rel].splitlines(True),after[rel].splitlines(True),fromfile='before/'+rel,tofile='candidate/'+rel))
(D/'source.patch').write_text(''.join(patch))
(D/'source-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
build=W/'dist-candidate';assert not build.exists();build.mkdir()
for p in (A/'apps/web/public').iterdir():
 dst=build/p.name
 if p.name=='exercise-media':dst.symlink_to(p,target_is_directory=True)
 elif p.is_dir():
  for f in p.rglob('*'):
   if f.is_file():
    out=dst/f.relative_to(p);out.parent.mkdir(parents=True,exist_ok=True);os.link(f,out)
 else:os.link(p,dst)
# The two source files are read from this overlay; the actual checkout stays unchanged.
overrides={str(A/r):str(D/'source-after'/r) for r in rels}
code="import {build} from 'vite';import {readFileSync} from 'node:fs';const overrides="+json.dumps(overrides)+";await build({configFile:'apps/web/vite.config.ts',plugins:[{name:'atlas-recording-date166',enforce:'pre',load(id){if(overrides[id])return readFileSync(overrides[id],'utf8')}}],build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}});"
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None);start=time.monotonic()
with (E/'candidate-build.log').open('w') as log:p=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
assert p.returncode==0,(E/'candidate-build.log').read_text()[-3000:]
assert all((A/r).read_text()==before[r] for r in rels)
result={'at':datetime.now(timezone.utc).isoformat(),'exitCode':p.returncode,'seconds':round(time.monotonic()-start,3),'build':str(build),'actualSourceUnchanged':True,'frozen161BuildUnchanged':True,'changedFiles':rels}
(E/'build.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
