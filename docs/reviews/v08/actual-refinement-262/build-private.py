from pathlib import Path
import os,subprocess,json,shutil,concurrent.futures
root=Path('/home/nvidia/ping/productive-ui')
work=root/'.artifacts/actual-refinement-262';docs=root/'docs/reviews/v08/actual-refinement-262';evidence=root/'evidence/v08/actual-refinement-262'
node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'
env={**os.environ,'PATH':str(Path(node).parent)+':'+os.environ['PATH'],'TMPDIR':str(work/'private/tmp'),'XDG_CACHE_HOME':str(work/'private/build-cache')}
def run(app):
 source=work/(app+'-source')
 assert source.resolve().is_relative_to(work.resolve())
 for name in (['apps/api','apps/web/src','scripts','packages'] if app=='atlas' else ['server','src','shared','scripts']):
  assert (source/name).resolve().is_relative_to(work.resolve()),name
 result=[]
 for label,args in [('typecheck',[node,str(source/'node_modules/typescript/bin/tsc'),'--noEmit']),('build',[node,str(source/'node_modules/vite/bin/vite.js'),'build','--config',str(docs/(app+'-vite-native.config.ts')),'--configLoader','native'])]:
  log=evidence/(app+'-'+label+'-first.log')
  with log.open('w') as out:
   p=subprocess.run(args,cwd=source,env={**env,'ATLAS_WEB_OUT_DIR':str(work/'atlas-dist')},stdout=out,stderr=subprocess.STDOUT)
  result.append({'step':label,'exit':p.returncode,'log':str(log.relative_to(root))})
  if p.returncode:break
 if app=='atlas' and all(x['exit']==0 for x in result):
  target=work/'atlas-dist/exercise-media'
  target.symlink_to(root/'.artifacts/actual-refinement-248/atlas-dist/exercise-media',target_is_directory=True)
 return app,result
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 results=dict(pool.map(run,['atlas','kanso']))
(evidence/'build-first-results.json').write_text(json.dumps(results,indent=2))
print(json.dumps(results))
