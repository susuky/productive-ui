from pathlib import Path
import json,os,shutil,subprocess,time
P=Path('/home/nvidia/ping/productive-ui');W=P/'.artifacts/atlas-evolution-127';S=W/'source';E=P/'evidence/v08/atlas-evolution-127';B=W/'dist-followup-candidate'
out=subprocess.check_output(['df','-h','/'],text=True);usage=int(out.splitlines()[-1].split()[4].rstrip('%'));assert usage<80
checks=[]
start=time.monotonic()
with (E/'followup-typecheck.log').open('w') as log:r=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=S,stdout=log,stderr=subprocess.STDOUT)
checks.append({'name':'typecheck','exitCode':r.returncode,'seconds':round(time.monotonic()-start,3)})
assert r.returncode==0,(E/'followup-typecheck.log').read_text()[-8000:]
B.mkdir(exist_ok=True)
if (B/'assets').exists():shutil.rmtree(B/'assets')
for source in (S/'apps/web/public').iterdir():
 target=B/source.name
 if target.exists():continue
 if source.name=='exercise-media':target.symlink_to(source.resolve(),target_is_directory=True)
 elif source.is_dir():shutil.copytree(source,target)
 else:shutil.copy2(source,target)
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',configLoader:'native',build:{outDir:"+json.dumps(str(B))+",emptyOutDir:false,copyPublicDir:false}})"
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None)
start=time.monotonic()
with (E/'followup-build.log').open('w') as log:r=subprocess.run(['node','--input-type=module','-e',code],cwd=S,env=env,stdout=log,stderr=subprocess.STDOUT)
checks.append({'name':'build','exitCode':r.returncode,'seconds':round(time.monotonic()-start,3)})
report={'df_h':out,'usage_percent':usage,'checks':checks,'passed':all(x['exitCode']==0 for x in checks),'dist':str(B)}
(E/'followup-checks.json').write_text(json.dumps(report,indent=2));print(json.dumps(report),flush=True)
assert report['passed'],(E/'followup-build.log').read_text()[-8000:]
