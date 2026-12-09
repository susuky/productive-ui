from pathlib import Path
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import io, json, subprocess, tarfile
R=Path('/home/nvidia/ping/productive-ui')
A=R/'.artifacts/release-checks/completed-reviews-378'
B=A/'pages-site'
E=R/'evidence/v08/release-checks/completed-reviews-378'
revision='eb0737f76f2def1b7880f9d3f2451b70f14d3856'
paths=['llms.txt', 'evidence/index.html', 'reviews/v08/release-checks/completed-reviews-378/README.md', 'reviews/v08/release-checks/install-376/README.md', 'reviews/v08/release-checks/verified-candidates-370/PUBLICATION.md', 'reviews/v08/atlas-cold-364/phase2-brief.md', 'reviews/v08/atlas-cold-364/phase2-criteria-sealed.json', 'reviews/v08/atlas-cold-364/phase2-final-score.json', 'reviews/v08/atlas-cold-364/phase2-final-seal.json', 'reviews/v08/atlas-cold-364/phase2-final.md', 'reviews/v08/atlas-cold-364/phase2-product-seal.json']

def check_page(rel):
    url='https://susuky.github.io/productive-ui/'+(rel[:-10] if rel.endswith('index.html') else rel)
    try:
        local=(B/rel).read_bytes()
        with urlopen(Request(url), timeout=45) as response:
            body=response.read()
            return {'url':url,'path':rel,'status':response.status,'localBytes':len(local),'receivedBytes':len(body),'exactFullBytesEqual':body==local,'contentType':response.headers.get('content-type')}
    except Exception as error: return {'url':url,'path':rel,'error':str(error),'exactFullBytesEqual':False}

paths=['reviews/v08/kanso-cold-361/phase2/adoption-report-sealed.md', 'reviews/v08/kanso-cold-361/phase2/adoption-score-sealed.json', 'reviews/v08/kanso-cold-361/phase2/product-report-sealed.md', 'reviews/v08/kanso-cold-361/phase2/product-score-sealed.json', 'reviews/v08/kanso-cold-361/phase2/criteria-sealed.json', 'reviews/v08/kanso-cold-361/phase2/NEUTRAL-START.md', 'reviews/v08/kanso-cold-361/phase2/PHASE2-REPLAY.md']
with ThreadPoolExecutor(max_workers=4) as pool: pages=list(pool.map(check_page,paths))
result={"observedAt":datetime.now(timezone.utc).isoformat(),"publishedCommit":revision,"results":pages,"pass":all(x.get("status")==200 and x["exactFullBytesEqual"] for x in pages)}
(E/"public-http-kanso-phase2.json").write_text(json.dumps(result,indent=2)+"\n")
print(json.dumps(result),flush=True)
raise SystemExit(0 if result["pass"] else 1)
