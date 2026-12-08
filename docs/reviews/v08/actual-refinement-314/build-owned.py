from pathlib import Path
import subprocess,os,json,time,sys
root=Path('/home/nvidia/ping/productive-ui')
owned=root/'.artifacts/actual-refinement-314';out=root/'evidence/v08/actual-refinement-314'
label=sys.argv[1]
env=os.environ.copy();env['TMPDIR']=str(owned/'tmp');env['XDG_CACHE_HOME']=str(owned/'build-cache');env['PATH']='/home/nvidia/.nvm/versions/node/v24.15.0/bin:'+env['PATH']
node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'
steps=[]
for name,args in [('typecheck',[node,str(owned/'atlas-source/node_modules/typescript/bin/tsc'),'--noEmit']),('build',[node,str(owned/'atlas-source/node_modules/vite/bin/vite.js'),'build','--config',str(owned/'atlas-build.config.mts'),'--configLoader','native'])]:
 start=time.time();log=out/(name+'-'+label+'.log')
 with log.open('w') as stream:result=subprocess.run(args,cwd=owned/'atlas-source',env=env,stdout=stream,stderr=subprocess.STDOUT)
 steps.append({'step':name,'argv':args,'cwd':str(owned/'atlas-source'),'started':start,'finished':time.time(),'exitCode':result.returncode,'log':str(log)})
 if result.returncode:break
if all(s['exitCode']==0 for s in steps):
 target=owned/'atlas-dist/exercise-media'
 if not target.exists():target.symlink_to(owned/'atlas-media',target_is_directory=True)
receipt={'steps':steps,'originalStaticMedia':'Complete direct copy of frozen312 static media in owned atlas-media, served by owned dist link. Same native asset build arrangement as312.'}
(out/('build-'+label+'-results.json')).write_text(json.dumps(receipt,indent=2));print(json.dumps(receipt))
raise SystemExit(next((s['exitCode'] for s in steps if s['exitCode']),0))
