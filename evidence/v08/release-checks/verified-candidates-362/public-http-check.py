from pathlib import Path
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timezone
import json
R=Path('/home/nvidia/ping/productive-ui')
B=R/'.artifacts/release-checks/verified-candidates-362/pages-site'
E=R/'evidence/v08/release-checks/verified-candidates-362'
revision='ec3913c63bd83caae203ee4e93f6a56a5f0263c1'
paths=['llms.txt','evidence/index.html','reviews/v08/release-checks/verified-candidates-362/README.md',
'reviews/v08/actual-refinement-356/PUBLIC-MATERIALS.md','reviews/v08/actual-refinement-349/PUBLIC-MATERIALS.md',
'reviews/v08/actual-refinement-344/PUBLIC-MATERIALS.md','reviews/v08/novice-refinement-351/PUBLIC-MATERIALS.md',
'reviews/v08/cue-shoe-refinement-346/PUBLIC-MATERIALS.md','reviews/v08/kanso-cold-353/PUBLIC-MATERIALS.md',
'apps/cue-desk/index.html','apps/cue-desk/app.js','apps/cue-desk/style.css','apps/cue-desk/sw.js',
'apps/shoe-bench/index.html','apps/shoe-bench/app.js','apps/shoe-bench/styles.css','apps/shoe-bench/sw.js']
def check(rel):
    local=(B/rel).read_bytes()
    route=rel[:-10] if rel.endswith('index.html') else rel
    url='https://susuky.github.io/productive-ui/'+route
    try:
        with urlopen(Request(url),timeout=45) as response:
            body=response.read()
            return {'url':url,'path':rel,'status':response.status,'localBytes':len(local),'receivedBytes':len(body),
                    'exactFullBytesEqual':body==local,'contentType':response.headers.get('content-type')}
    except Exception as error:
        return {'url':url,'path':rel,'error':str(error),'exactFullBytesEqual':False}
with ThreadPoolExecutor(max_workers=4) as pool: results=list(pool.map(check,paths))
result={'observedAt':datetime.now(timezone.utc).isoformat(),'publishedCommit':revision,
'method':'GET complete public responses and compare with the build from the published commit.',
'results':results,'pass':all(x.get('status')==200 and x['exactFullBytesEqual'] for x in results)}
(E/'public-http-changed.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
raise SystemExit(0 if result['pass'] else 1)
