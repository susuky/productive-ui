from pathlib import Path
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import io, json, subprocess, tarfile
R=Path('/home/nvidia/ping/productive-ui')
A=R/'.artifacts/release-checks/verified-candidates-370'
B=A/'pages-site'
E=R/'evidence/v08/release-checks/verified-candidates-370'
revision='62767fa326d2415cb71db0e367257e434a67ec21'
paths=['llms.txt','evidence/index.html','reviews/v08/release-checks/verified-candidates-370/README.md',
'reviews/v08/actual-refinement-358/PUBLIC-MATERIALS.md','reviews/v08/actual-refinement-368/PUBLIC-MATERIALS.md',
'reviews/v08/actual-refinement-365/PUBLIC-MATERIALS.md','reviews/v08/skill-refinement-359/PUBLIC-MATERIALS.md',
'reviews/v08/kanso-cold-361/PUBLIC-MATERIALS.md','reviews/v08/atlas-cold-364/PUBLIC-MATERIALS.md',
'reviews/v08/actual-refinement-368/gallery.html','reviews/v08/actual-refinement-358/gallery.html',
'reviews/v08/actual-refinement-365/REVIEWER-START.md','reviews/v08/actual-refinement-358/REVIEWER-START.md',
'reviews/v08/skill-refinement-359/original-full-day-with-pending.json']
def check_page(rel):
    url='https://susuky.github.io/productive-ui/'+(rel[:-10] if rel.endswith('index.html') else rel)
    try:
        local=(B/rel).read_bytes()
        with urlopen(Request(url), timeout=45) as response:
            body=response.read()
            return {'url':url,'path':rel,'status':response.status,'localBytes':len(local),'receivedBytes':len(body),'exactFullBytesEqual':body==local,'contentType':response.headers.get('content-type')}
    except Exception as error: return {'url':url,'path':rel,'error':str(error),'exactFullBytesEqual':False}
with ThreadPoolExecutor(max_workers=4) as pool: pages=list(pool.map(check_page,paths))
http={'observedAt':datetime.now(timezone.utc).isoformat(),'publishedCommit':revision,'method':'GET whole public responses and compare with the exact published build.','results':pages,'pass':all(x.get('status')==200 and x['exactFullBytesEqual'] for x in pages)}
(E/'public-http-changed.json').write_text(json.dumps(http,indent=2)+'\n')
print('PUBLIC_HTTP',json.dumps(http),flush=True)
assets=json.loads((E/'release-assets.json').read_text())
def check_asset(item):
    row={k:item[k] for k in ['name','bytes','url']}
    try:
        with urlopen(Request(item['url'],method='HEAD'),timeout=45) as response:
            row.update(status=response.status,contentLength=int(response.headers.get('content-length','-1')),contentType=response.headers.get('content-type'))
            row['pass']=row['status']==200 and row['contentLength']==row['bytes']
    except Exception as error: row.update(error=str(error),pass_=False)
    return row
with ThreadPoolExecutor(max_workers=4) as pool: releases=list(pool.map(check_asset,assets))
(E/'release-http-availability.json').write_text(json.dumps(releases,indent=2)+'\n')
print('RELEASE',json.dumps(releases),flush=True)
install_commit=subprocess.run(['gh','api','repos/susuky/productive-ui/commits/skill','--jq','.sha'],capture_output=True,text=True,check=True).stdout.strip()
url='https://codeload.github.com/susuky/productive-ui/tar.gz/'+install_commit
with urlopen(Request(url),timeout=60) as response:
    archive=response.read(); install_status=response.status
(E/'published-install-skill.tar.gz').write_bytes(archive)
local=A/'clean-checkout/skills/productive-ui'
expected={p.relative_to(local).as_posix():p.read_bytes() for p in local.rglob('*') if p.is_file()}
with tarfile.open(fileobj=io.BytesIO(archive),mode='r:gz') as t:
    actual={}
    for m in t.getmembers():
        if m.isfile() and '/skills/productive-ui/' in m.name:
            rel=m.name.split('/skills/productive-ui/',1)[1]
            actual[rel]=t.extractfile(m).read()
comparisons=[{'path':rel,'bytes':len(data),'fullBytesEqual':actual.get(rel)==data} for rel,data in sorted(expected.items())]
install={'installCommit':install_commit,'sourceCommit':revision,'status':install_status,'source':'Skill359','files':len(expected),'extraFiles':sorted(set(actual)-set(expected)),'allFullBytesEqual':all(x['fullBytesEqual'] for x in comparisons) and set(actual)==set(expected),'comparisons':comparisons}
(E/'public-install-comparison.json').write_text(json.dumps(install,indent=2)+'\n')
print('INSTALL',json.dumps({k:v for k,v in install.items() if k!='comparisons'}),flush=True)
ci=json.loads(subprocess.run(['gh','run','list','--repo','susuky/productive-ui','--commit',revision,'--json','databaseId,name,status,conclusion,url,headSha','--limit','10'],capture_output=True,text=True,check=True).stdout)
(E/'ci-runs.json').write_text(json.dumps(ci,indent=2)+'\n')
passed=http['pass'] and all(x.get('pass') for x in releases) and install['allFullBytesEqual'] and all(x['conclusion']=='success' for x in ci)
print('PASS',passed,flush=True)
raise SystemExit(0 if passed else 1)
