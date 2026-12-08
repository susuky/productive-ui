from pathlib import Path
import os,subprocess,json,datetime,shutil
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
(W/'public-small').mkdir(exist_ok=True)
for name in ['icon.svg','manifest.webmanifest','reminders-sw.js']:
 shutil.copyfile(W/'atlas-source/apps/web/public'/name,W/'public-small'/name)
node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'
cmd=[node,str(W/'atlas-source/node_modules/vite/bin/vite.js'),'build','--config',str(D/'vite-private.config.ts'),'--configLoader','native']
env=dict(os.environ);env['ATLAS_WEB_OUT_DIR']=str(W/'atlas-dist');env['PATH']=str(Path(node).parent)+os.pathsep+env.get('PATH','')
with (E/'build.log').open('w') as log: result=subprocess.run(cmd,cwd=W/'atlas-source',env=env,stdout=log,stderr=subprocess.STDOUT)
if result.returncode==0:
 (W/'atlas-dist/exercise-media').symlink_to((W/'baseline-dist/exercise-media').resolve(),target_is_directory=True)
record={'command':cmd,'cwd':str(W/'atlas-source'),'output':str(W/'atlas-dist'),'configLoader':'native','cacheDir':str(W/'vite-cache'),'exitCode':result.returncode,'completedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat()}
(E/'build-result.json').write_text(json.dumps(record,indent=2))
print(json.dumps(record))
print((E/'build.log').read_text()[-4000:])
raise SystemExit(result.returncode)
