from pathlib import Path
import json,subprocess,os
A=Path('/home/nvidia/ping/kanso');D=Path('/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-98/dist-frozen');E=Path('/home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-98')
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
assert not D.exists()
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
print('KANSO98_ACTUAL_BUILD_READY',str(D),flush=True)
