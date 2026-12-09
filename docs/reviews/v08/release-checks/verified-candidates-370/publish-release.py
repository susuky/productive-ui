"""Upload the completed material set, then make the release public."""
from pathlib import Path
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/verified-candidates-370'
revision=json.loads((E/'committed-revision.json').read_text())['revision']
assets=json.loads((E/'release-assets.json').read_text())
tag='verified-candidates-370'
commands=[
 ('create',['gh','release','create',tag,'--repo','susuky/productive-ui','--target',revision,'--title','Complete design candidates · 370','--notes-file',str(E/'release-notes.md'),'--draft']),
 ('upload',['gh','release','upload',tag,'--repo','susuky/productive-ui']+[str(R/a['path']) for a in assets]),
 ('publish',['gh','release','edit',tag,'--repo','susuky/productive-ui','--draft=false'])]
results=[]
for name,argv in commands:
 print('START',name,flush=True)
 with (E/('release-'+name+'.log')).open('w') as out:
  p=subprocess.run(argv,cwd=R,stdout=out,stderr=subprocess.STDOUT)
 results.append({'step':name,'exitCode':p.returncode})
 (E/'release-steps.json').write_text(json.dumps(results,indent=2))
 print('EXIT',name,p.returncode,flush=True)
 if p.returncode:sys.exit(p.returncode)
print('PUBLIC_RELEASE https://github.com/susuky/productive-ui/releases/tag/'+tag,flush=True)
