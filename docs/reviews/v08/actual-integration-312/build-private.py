from pathlib import Path
import os,sys,subprocess,json,shutil,concurrent.futures
root=Path('/home/nvidia/ping/productive-ui')
work=root/'.artifacts/actual-integration-312';docs=root/'docs/reviews/v08/actual-integration-312';evidence=root/'evidence/v08/actual-integration-312'
node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'
label=sys.argv[1] if len(sys.argv)>1 else 'first'
apps=sys.argv[2:] or ['atlas','kanso']
env={**os.environ,'PATH':str(Path(node).parent)+':'+os.environ['PATH'],'TMPDIR':str(work/'private/tmp'),'XDG_CACHE_HOME':str(work/'private/build-cache')}
def run(app):
 source=work/(app+'-source')
 assert source.resolve().is_relative_to(work.resolve())
 for name in (['apps/api','apps/web/src','scripts','packages'] if app=='atlas' else ['server','src','shared','scripts']):
  assert (source/name).resolve().is_relative_to(work.resolve()),name
 result=[]
 for name,args in [('typecheck',[node,str(source/'node_modules/typescript/bin/tsc'),'--noEmit']),('build',[node,str(source/'node_modules/vite/bin/vite.js'),'build','--config',str(docs/(app+'-vite-native.config.ts')),'--configLoader','native'])]:
  log=evidence/(app+'-'+name+'-'+label+'.log')
  with log.open('w') as out:p=subprocess.run(args,cwd=source,env={**env,'ATLAS_WEB_OUT_DIR':str(work/'atlas-dist')},stdout=out,stderr=subprocess.STDOUT)
  result.append({'step':name,'exit':p.returncode,'log':str(log.relative_to(root))})
  if p.returncode:break
 if app=='atlas' and all(x['exit']==0 for x in result):
  target=work/'atlas-dist/exercise-media'
  if not target.exists():target.symlink_to(work/'atlas-before-dist/exercise-media',target_is_directory=True)
 return app,result
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=dict(pool.map(run,apps))
(evidence/('build-'+label+'-results.json')).write_text(json.dumps(results,indent=2));print(json.dumps(results))
