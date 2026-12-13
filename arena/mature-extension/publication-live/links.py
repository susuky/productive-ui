from concurrent.futures import ThreadPoolExecutor
from pathlib import Path as P
from urllib.request import Request,urlopen
from urllib.parse import urlsplit,urljoin
from html.parser import HTMLParser
from xml.etree import ElementTree
from collections import Counter
from PIL import Image
import os,sys,io,json,re,datetime
A=P(os.environ['A']); site='https://susuky.github.io/productive-ui/'
tag,rev=sys.argv[1:3]
D=A/tag
ls=set(json.load(open(D/'links.json')))
ls|={site+x for x in ['sitemap.xml','arena/','arena/index.html','arena/mature-extension-study.html','arena/task-editor-versions.html','arena/arena.js','arena/data.js','arena/v08/batch-data.js']}
raw='https://raw.githubusercontent.com/susuky/productive-ui/'+rev+'/'
ls|={raw+'arena/mature-extension/'+q for q in ['reveal-record.json','protocol.json','inputs/editor-versions/announcement.md','inputs/editor-versions/app/LICENSE','inputs/editor-versions/app/index.html','inputs/editor-versions/app/UPSTREAM_SOURCE.json','inputs/editor-versions/TASK.md','source/SOURCE.json','source/BASELINE.md','adoption-review/decision.json','replay-independent/group-2/observed/functions.json','replay-independent/group-2/execution.log','replay-independent/group-2/root-run.json','replay-independent/group-2/summary.json']+[f'reviews/editor-versions/group-{g}/{n}.json' for g in [1,2,3] for n in ['visual-first','first-judgments','functions']]}
ls|={raw+p for p in ['scripts/arena-run.mjs','arena/mature-extension/prepare-replay.py','arena/mature-extension/recompute.py','arena/mature-extension/preview-sources.json','arena/mature-extension/results.json','arena/mature-extension/identity-reveal.json','arena/mature-extension/decision.json']}
outdir=D/'responses';outdir.mkdir(exist_ok=True)
class Doc(HTMLParser):
 def __init__(self):
  super().__init__()
  self.data={};self.ids=[];self.styles=[];self.scripts=[]
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if a.get('id'):self.ids.append(a['id'])
  if t=='link' and a.get('rel')=='canonical':self.data['canonical']=a['href']
  if t=='link' and a.get('rel')=='stylesheet':self.styles.append(a['href'])
  if t=='script' and a.get('src'):self.scripts.append(a['src'])
  if t=='pre' and 'lang' in a:self.data['preLang']=a['lang']
  if t=='meta' and (a.get('name') in ('robots','description','viewport') or a.get('property') in ('og:url','og:title','og:description')):self.data[a.get('name') or a.get('property')]=a.get('content')
def fetch(url):
 d={'url':url}
 try:
  req=Request(url,headers={'User-Agent':'Mozilla/5.0 ProductiveUI-public-review'})
  with urlopen(req,timeout=30) as res:
   u=urlsplit(url);d.update(status=res.status,type=res.headers.get_content_type())
   if res.url!=url:d['resolved']=res.url
   if u.netloc=='github.com':return d
   body=res.read();d['bytes']=len(body)
   if url.endswith('.webp'):d['dimensions']=list(Image.open(io.BytesIO(body)).size)
   elif url.endswith('sitemap.xml'):
    d['listed']=[e.text for e in ElementTree.fromstring(body).iter() if e.tag.endswith('loc') and '/arena/' in e.text and ('mature-' in e.text or 'editor-versions' in e.text or 'candidates/' in e.text or e.text.endswith('/arena/'))]
   elif u.netloc=='susuky.github.io' and d['type']=='text/html':
    doc=Doc();doc.feed(body.decode('utf8'));d['meta']=doc.data
    if u.fragment:d['anchor']=u.fragment in doc.ids
    if '/candidates/mature-' in u.path:d['assets']=[urljoin(url,x) for x in doc.styles+doc.scripts if not x.startswith('http')]
   elif '/runs/mature-' in url:
    row=json.loads(body);d['id']=row['id'];d['observations']=len(row['checks']);d['condition']=row['condition'];d['generation']=row['generation'];d['images']={**row.get('screenshots',{}),**{'active-'+k:v for k,v in row.get('activeScreenshots',{}).items()}}
    (outdir/P(u.path).name).write_bytes(body)
   elif url.startswith(raw+'arena/mature-extension/') and (u.path.endswith('.json') or u.path.endswith('.log')):
    name=u.path.split('/mature-extension/')[-1].replace('/','-');(outdir/name).write_bytes(body)
   elif '/arena/candidates/mature-' in url and u.path.endswith('.js') and 'localStorage' in str(body):
    d['runScoped']=('arena:'+u.path.split('/candidates/')[1].split('/')[0]+':') in str(body)
   return d
 except Exception as e:d['error']=str(e);return d
with ThreadPoolExecutor(5) as pool:
 rows=list(pool.map(fetch,sorted(ls)))
 more={link for r in rows for link in r.get('assets',[]) if '/candidates/mature-' in link}
 moreUrls={url for url in more if url.endswith(('/index.js','/versions.js','/index.css','/versions.css'))}
 rows+=list(pool.map(fetch,sorted(moreUrls-ls)))
d={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'publicRevision':rev,'count':len(rows),'statuses':dict(Counter(str(r.get('status',r.get('error'))) for r in rows)),'results':rows}
(D/'links-observed.json').write_text(json.dumps(d,indent=2))
print(d['count'],d['statuses'])
for x in rows:
 if x.get('error') or x.get('status',0)!=200 or x.get('anchor')==False or x.get('runScoped')==False:print(x['url'],x.get('error'),x.get('status'),x.get('anchor'),x.get('runScoped'))
 if x.get('listed'):print('Indexable',x['listed'])
