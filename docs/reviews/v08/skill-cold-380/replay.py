#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime, timezone
import argparse,os,subprocess,shutil,json
repo=Path(__file__).resolve().parents[4]
work=repo/'.artifacts/skill-cold-380'
p=argparse.ArgumentParser();p.add_argument('mode',choices=['journey','matrix','exploration','dialog']);args=p.parse_args()
tag='replay-'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S')
out=repo/'evidence/v08/skill-cold-380'/tag;out.mkdir(parents=True)
env=dict(os.environ,DEBUG='pw:browser')
commands=[]
def run(script,*items):
 command=['node',str(script),*items];commands.append(command)
 with (out/(script.stem+'.stdout.log')).open('w') as log:
  result=subprocess.run(command,cwd=repo,env=env,stdout=log,stderr=subprocess.STDOUT)
 (out/'commands.json').write_text(json.dumps(commands,indent=2))
 if result.returncode:raise SystemExit(result.returncode)
def changed(name,text):
 file=work/(tag+'-'+name+'.mjs');file.write_text(text);return file
try:
 if args.mode=='journey':
  run(work/'journey-v3.mjs',tag)
  cold=(work/'cold-v2.mjs').read_text().replace('journey-3','journey-'+tag)
  run(changed('cold',cold),tag)
 elif args.mode=='matrix':
  run(work/'matrix-v2.mjs','before',tag)
  run(work/'matrix-v2.mjs','candidate',tag)
  run(work/'before-completion.mjs','before',tag+'-completion')
 elif args.mode=='exploration':
  source=(work/'explore.mjs').read_text().replace('exploration-1','exploration-'+tag).replace('/candidate/?composition=','/iterations/01/source/?composition=').replace("'profile-explore-'","'profile-explore-"+tag+"-'")
  run(changed('exploration',source))
 elif args.mode=='dialog':
  source=(work/'final-minimal.mjs').read_text().replace("skill-cold-380/final-screen","skill-cold-380/"+tag+"/final-screen").replace("skill-cold-380/dialog-top-layer","skill-cold-380/"+tag+"/dialog-top-layer").replace("'final-minimal'","'final-minimal-"+tag+"'").replace("'profile-final-minimal'","'profile-final-minimal-"+tag+"'")
  run(changed('dialog',source))
finally:
 removed=[]
 for folder in work.glob('profile-*'+tag+'*'):
  removed.append(str(folder.relative_to(repo)));shutil.rmtree(folder)
 (out/'profile-cleanup.json').write_text(json.dumps({'removedAfterScriptClose':removed},indent=2))
print(out)
