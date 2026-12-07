from pathlib import Path
from datetime import datetime,timezone
import json,os,subprocess,shutil,time,sys
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas');D=R/'docs/reviews/v08/atlas-evolution-167';E=R/'evidence/v08/atlas-evolution-167';W=R/'.artifacts/atlas-evolution-167';S=R/'.artifacts/atlas-evolution-166/current-source'
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.80
name=sys.argv[1] if len(sys.argv)>1 else 'candidate1';build=W/('dist-'+name);assert not build.exists();build.mkdir()
for p in (A/'apps/web/public').iterdir():
 dst=build/p.name
 if p.name=='exercise-media':dst.symlink_to(p,target_is_directory=True)
 elif p.is_dir():
  for f in p.rglob('*'):
   if f.is_file():out=dst/f.relative_to(p);out.parent.mkdir(parents=True,exist_ok=True);os.link(f,out)
 else:os.link(p,dst)
overrides={str(A/p.relative_to(S)):str(p) for p in S.rglob('*') if p.is_file() and p.suffix in {'.ts','.tsx','.js','.jsx','.mts','.cts','.css','.json'}}
base=json.loads((R/'docs/reviews/v08/atlas-evolution-166/source-manifest-current.json').read_text());own=json.loads((D/'source-manifest.json').read_text())
overrides.update({str(A/r['path']):r['after'] for r in base});overrides.update({str(A/r['path']):r['after'] for r in own})
# PostCSS resolves @import from disk rather than Vite's load hook. Expand the two
# existing style imports from the same frozen mapping before passing them to Vite.
stylesId=str(A/'apps/web/src/styles.css');styleText=Path(overrides[stylesId]).read_text()
for sub in ['foundation.css','shell.css']:
 styleText=styleText.replace("@import './styles/"+sub+"';",Path(overrides[str(A/'apps/web/src/styles'/sub)]).read_text())
composed=W/(name+'-frozen-styles.css');composed.write_text(styleText);overrides[stylesId]=str(composed)
mapping=W/(name+'-inputs.json');mapping.write_text(json.dumps(overrides,indent=2)+'\n')
code="import {build} from 'vite';import {readFileSync} from 'node:fs';const overrides=JSON.parse(readFileSync("+json.dumps(str(mapping))+",'utf8'));await build({configFile:'apps/web/vite.config.ts',plugins:[{name:'atlas-evolution167',enforce:'pre',load(id){if(overrides[id])return readFileSync(overrides[id],'utf8')}}],build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}});"
(W/('build-'+name+'.mjs')).write_text(code);env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None);start=time.monotonic()
with (E/(name+'-build.log')).open('w') as log:p=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
print((E/(name+'-build.log')).read_text()[-1800:]);assert p.returncode==0
result={'at':datetime.now(timezone.utc).isoformat(),'seconds':time.monotonic()-start,'build':str(build),'inputFiles':len(overrides),'baselineSnapshot':str(S),'baselineOverrides':base,'overrides':own,'actualSourceEdited':False,'diskPercent':shutil.disk_usage('/').used/shutil.disk_usage('/').total*100}
(E/(name+'-build.json')).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k not in ['baselineOverrides','overrides']}))
