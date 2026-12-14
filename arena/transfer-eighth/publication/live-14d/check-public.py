from pathlib import Path
import json,datetime,urllib.request,urllib.parse,concurrent.futures
from html.parser import HTMLParser
BASE='https://susuky.github.io/productive-ui/'
REV='14d7da68dfd489e9eccc379dd8e37a5b93cb491e'
OUT=Path(__file__).resolve().parent
class Assets(HTMLParser):
 def __init__(self): super().__init__(); self.urls=[]; self.canonical=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='script' and a.get('src'):self.urls.append(a['src'])
  if tag=='link' and a.get('rel')=='stylesheet' and a.get('href'):self.urls.append(a['href'])
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
def request(url,method='GET'):
 try:
  with urllib.request.urlopen(urllib.request.Request(url,method=method,headers={'User-Agent':'Productive-UI-publication-acceptance/1.0'}),timeout=45) as r:
   b=r.read() if method=='GET' else b''
   return {'url':url,'status':r.status,'finalURL':r.url,'contentType':r.headers.get('content-type'),'bytesRead':len(b)},b
 except Exception as e:return {'url':url,'error':str(e)},b''
def run(i):
 rid=f'eighth-i{i:02d}'; meta,data=request(BASE+'arena/runs/'+rid+'.json')
 out={'id':rid,'record':meta}
 if meta.get('status')!=200:return out
 try:r=json.loads(data)
 except ValueError as e:out['parseError']=str(e);return out
 out['recordId']=r.get('id');out['source']=r.get('source')
 out['screenshotURLs']=r.get('screenshots');out['fixedRevisionInPublishedRecord']=REV in data.decode()
 source=urllib.parse.urljoin(BASE+'arena/',r['source']);prod,html=request(source);out['product']=prod
 parser=Assets()
 if prod.get('status')==200:parser.feed(html.decode('utf-8','replace'))
 out['canonical']=parser.canonical
 assets=[urllib.parse.urljoin(source,x) for x in parser.urls]
 if i%3==0:assets += [urllib.parse.urljoin(source,'js/sqlite/sqlite3.js'),urllib.parse.urljoin(source,'js/sqlite/sqlite3.wasm')]
 out['runtimeAssets']=[request(u,'HEAD')[0] for u in dict.fromkeys(assets)]
 return out
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:rows=list(ex.map(run,range(1,37)))
general=[request(BASE+x,'HEAD')[0] for x in ['','arena/','work/','sitemap.xml','robots.txt']]
result={'observedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'expectedDeployedRevision':REV,'purpose':'Actual public first-submission entries and runtime assets; behavioral flows are independently reviewed.','rows':rows,'general':general}
(OUT/'public-urls.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
failures=[x for x in rows if x['record'].get('status')!=200 or x.get('product',{}).get('status')!=200 or not x.get('fixedRevisionInPublishedRecord') or any(a.get('status')!=200 for a in x.get('runtimeAssets',[]))]
summary={'records':len(rows),'entries200':sum(x.get('product',{}).get('status')==200 for x in rows),'revisionRecords':sum(bool(x.get('fixedRevisionInPublishedRecord')) for x in rows),'runtimeRequests':sum(len(x.get('runtimeAssets',[])) for x in rows),'failures':failures,'general':general}
print(json.dumps(summary,ensure_ascii=False))
