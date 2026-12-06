from pathlib import Path
import json,subprocess,shutil,os
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas');E=R/'evidence/v08/atlas-evolution-93';D=R/'.artifacts/atlas-evolution-93/dist-frozen'
def save(name,obj):(E/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
E.mkdir(parents=True,exist_ok=True)
assert not D.exists()
checks=[]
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
print('ATLAS93_BUILD_READY',str(D),flush=True)
