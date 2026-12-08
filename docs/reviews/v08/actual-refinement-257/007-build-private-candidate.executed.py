from pathlib import Path
import os,subprocess,json,datetime
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'
cmd=[node,str(W/'atlas-source/node_modules/vite/bin/vite.js'),'build','--config',str(D/'vite-private.config.ts'),'--configLoader','native']
env=dict(os.environ);env['ATLAS_WEB_OUT_DIR']=str(W/'atlas-dist');env['PATH']=str(Path(node).parent)+os.pathsep+env.get('PATH','')
with (E/'build.log').open('w') as log: result=subprocess.run(cmd,cwd=W/'atlas-source',env=env,stdout=log,stderr=subprocess.STDOUT)
record={'command':cmd,'cwd':str(W/'atlas-source'),'output':str(W/'atlas-dist'),'configLoader':'native','cacheDir':str(W/'vite-cache'),'exitCode':result.returncode,'completedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat()}
(E/'build-result.json').write_text(json.dumps(record,indent=2))
print(json.dumps(record))
print((E/'build.log').read_text()[-4000:])
raise SystemExit(result.returncode)
