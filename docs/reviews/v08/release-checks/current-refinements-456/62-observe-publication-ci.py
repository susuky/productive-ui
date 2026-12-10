"""Observe the three existing workflows for this exact pushed main commit."""
from pathlib import Path
import datetime,json,subprocess,sys
root=Path.cwd();e=root/'evidence/v08/release-checks/current-refinements-456'
publication=json.loads((e/'61-normal-commit-push.json').read_text());assert publication['passed']
commit=sys.argv[1] if len(sys.argv)>1 else publication['commit']
command=['gh','api','repos/susuky/productive-ui/actions/runs?head_sha='+commit+'&per_page=50']
p=subprocess.run(command,cwd=root,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=60)
assert p.returncode==0,p.stderr.decode(errors='replace')
runs=json.loads(p.stdout)['workflow_runs']
wanted=['Check','Publish site','Publish install branch'];selected=[]
for name in wanted:
    matches=[x for x in runs if x['name']==name and x['head_sha']==commit and x['event']=='push']
    matches.sort(key=lambda x:x['id'],reverse=True)
    x=matches[0] if matches else None
    selected.append({'name':name,'id':x['id'] if x else None,'url':x['html_url'] if x else None,'status':x['status'] if x else 'not-yet-listed','conclusion':x['conclusion'] if x else None})
record={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'commit':commit,'workflows':selected,'ready':all(x['status']=='completed' and x['conclusion']=='success' for x in selected),'failed':any(x['status']=='completed' and x['conclusion']!='success' for x in selected),'newWorkflowDispatched':False}
with (e/'62-ci-observations.jsonl').open('a') as stream:stream.write(json.dumps(record)+'\n')
(e/'62-publication-ci.json').write_text(json.dumps(record,indent=2)+'\n')
print(json.dumps(record),flush=True)
if record['failed']:raise SystemExit(1)
