from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timezone
import json
R=Path('/home/nvidia/ping/productive-ui')
B=R/'.artifacts/release-checks/discoverability-forward-348/pages-exact-source'
E=R/'evidence/v08/release-checks/discoverability-forward-348'
chosen=[B/'llms.txt',B/'evidence/index.html']
for pattern in ['reviews/v08/*342/README.md','reviews/v08/*338/REVIEWER-START.md','reviews/v08/*340/reviewer-entry.md','reviews/v08/*339/PUBLIC-MATERIALS.md']:
    matches=sorted(B.glob(pattern))
    if len(matches)!=1:raise RuntimeError(str((pattern,[str(p) for p in matches])))
    chosen.append(matches[0])
def check(p):
    rel=p.relative_to(B).as_posix()
    route=rel[:-10] if rel.endswith('index.html') else rel
    url='https://susuky.github.io/productive-ui/'+route
    local=p.read_bytes()
    try:
        with urlopen(Request(url),timeout=45) as response:
            body=response.read()
            return {'url':url,'path':rel,'status':response.status,'localBytes':len(local),'receivedBytes':len(body),'exactFullBytesEqual':body==local,'contentType':response.headers.get('content-type'),'cacheControl':response.headers.get('cache-control')}
    except Exception as error:
        return {'url':url,'path':rel,'error':str(error),'exactFullBytesEqual':False}
with ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(check,chosen))
result={'observedAt':datetime.now(timezone.utc).isoformat(),'publishedCommit':'80c97789791994b533057b95666bbb51d5001203','method':'GET full response; compare complete bytes to exact-source 348 build. No ranking or indexing inference.','results':results,'pass':all(x.get('status')==200 and x['exactFullBytesEqual'] for x in results)}
(E/'public-http-changed.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
raise SystemExit(0 if result['pass'] else 1)
