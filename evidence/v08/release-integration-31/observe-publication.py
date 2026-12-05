from pathlib import Path
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
import json, subprocess, urllib.request, xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
repo=Path('/home/nvidia/ping/productive-ui')
head='fbec87bf7e948d0ff5e56096bc2ee65bc8096c16'
base='https://susuky.github.io/productive-ui/'
urls=[n.text for n in ET.parse(repo/'docs/sitemap.xml').findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
def observe(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Productive-UI-Publication-Check/1.0'})
    with urllib.request.urlopen(req,timeout=40) as r:
        body=r.read().decode('utf-8');status=r.status
    soup=BeautifulSoup(body,'html.parser')
    js=soup.find_all('script',attrs={'type':'application/ld+json'})
    parsed=[json.loads(x.string or x.get_text()) for x in js]
    record={'url':url,'status':status,'canonical':[x.get('href') for x in soup.select('link[rel="canonical"]')],'title':soup.title.get_text() if soup.title else None,'robots':[x.get('content') for x in soup.select('meta[name="robots"]')],'descriptions':[x.get('content') for x in soup.select('meta[name="description"]')],'ogUrl':[x.get('content') for x in soup.select('meta[property="og:url"]')],'structuredDataBlocks':len(parsed)}
    assert status==200 and record['canonical']==[url] and record['ogUrl']==[url] and len(parsed)>0,record
    return record
ci=json.loads(subprocess.run(['gh','run','list','--repo','susuky/productive-ui','--commit',head,'--limit','10','--json','databaseId,name,status,conclusion,url'],check=True,capture_output=True,text=True).stdout)
assert {'Check','Publish site','Publish install branch'} <= {r['name'] for r in ci} and all(r['conclusion']=='success' for r in ci if r['name'] in ['Check','Publish site','Publish install branch']), ci
with ThreadPoolExecutor(max_workers=4) as pool: records=list(pool.map(observe,urls))
receipt={'revision':head,'observedAt':datetime.now(timezone.utc).isoformat(),'ci':ci,'maintainedPages':records}
path=repo/'docs/discoverability/published/release-fbec87b.json'
assert not path.exists()
path.write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
changed=[base+'cases/']
dispatch=subprocess.run(['gh','workflow','run','notify-search.yml','--repo','susuky/productive-ui','--ref','main','-f','changed_urls='+'\n'.join(changed)],capture_output=True,text=True)
record={'revision':head,'submittedAt':datetime.now(timezone.utc).isoformat(),'changedUrls':changed,'dispatchExit':dispatch.returncode,'stdout':dispatch.stdout,'stderr':dispatch.stderr}
(repo/'docs/discoverability/published/indexnow-dispatch-fbec87b.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'pages':len(records),'allHttp200':all(r['status']==200 for r in records),'ci':[{k:v for k,v in r.items() if k in ['name','conclusion','databaseId']} for r in ci],'indexNowDispatchExit':dispatch.returncode},ensure_ascii=False))
if dispatch.returncode: raise SystemExit(dispatch.returncode)
