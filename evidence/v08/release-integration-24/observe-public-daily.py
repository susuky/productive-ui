from pathlib import Path
from datetime import datetime,timezone
import urllib.request,urllib.parse,json,re
repo=Path('/home/nvidia/ping/productive-ui')
out=repo/'evidence/v08/release-integration-24'
observations=[]
for product,url in [('atlas','https://app.training-atlas.workers.dev/'),('kanso','https://kanso.learning-shelf.workers.dev/')]:
    deployment=json.loads((out/(product+'-deployment.json')).read_text())
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Cache-Control':'no-cache'})
        with urllib.request.urlopen(req,timeout=30) as response:
            body=response.read().decode('utf-8','replace');status=response.status
            final=urllib.parse.urlsplit(response.url)
        entry_paths=[x for x in deployment['entryAssets'] if x.startswith('/assets/')]
        matches=all(x in body for x in entry_paths)
        auth=bool(re.search(r'type=["\']password|登入|sign in|log in|cloudflare access',body,re.I)) and not matches
        observations.append({'product':product,'requestedUrl':url,'finalOriginAndPath':final.scheme+'://'+final.netloc+final.path,'httpStatus':status,'surface':'authentication entry' if auth else 'application entry','publicApplicationAssetsMatch':None if auth else matches,'publicAssetPaths':entry_paths if matches else [],'localDeploymentAssetsVerified':deployment['entryAssets']==deployment['candidateEntryAssets'],'authenticatedApplicationBrowserOperated':False})
    except Exception as exc:
        observations.append({'product':product,'requestedUrl':url,'error':str(exc),'publicApplicationAssetsMatch':None})
record={'observedAt':datetime.now(timezone.utc).isoformat(),'method':'Actual public HTTP responses after frontend deployment; authentication entry kept distinct from application entry.','observations':observations}
(out/'public-daily-deployment.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(record,ensure_ascii=False,indent=2))
