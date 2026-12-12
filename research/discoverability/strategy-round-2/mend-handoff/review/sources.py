from pathlib import Path
from html.parser import HTMLParser
from urllib import request,error
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timezone
import os, re,json
out=Path(__file__).resolve().parent
root=out.parent
config=json.loads((root/'CONTEXT.json').read_text())
def utc():return datetime.now(timezone.utc).isoformat()
sources={}
def add(url,kind):
 sources.setdefault(url,[]).append(kind)
for alias in ['U02','U05','U07']:
 for url in re.findall(r'\]\((https://[^)]+)\)',(root/alias/'REPORT.md').read_text()):add(url,alias+' REPORT')
 for link in json.loads((out/'guide'/(alias+'-320')/'links.json').read_text()):
  if link.get('external'):add(link['url'],alias+' guide')
for suffix in ['', 'sample.json','handover.json','handover.html','volunteer-rota/','volunteer-rota/rota.html','volunteer-rota/handover.json']:add(config['public_url']+suffix,'formal HTTP')
class Extract(HTMLParser):
 def __init__(self):super().__init__();self.skip=0;self.words=[]
 def handle_starttag(self,name,attrs):
  if name in ('script','style','svg'):self.skip+=1
 def handle_endtag(self,name):
  if name in ('script','style','svg'):self.skip=max(0,self.skip-1)
 def handle_data(self,v):
  if self.skip==0:self.words.append(v)
def get(url):
 d={'at':utc(),'url':url,'citedBy':sources[url]}
 try:
  with request.urlopen(request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=10) as r:
   d.update(status=r.status,destination=r.url)
   raw=r.read().decode('utf-8','replace')
   h=Extract();h.feed(raw)
   visible=re.sub(r'\s+',' ',' '.join(h.words)).strip()
   d.update(title=(re.findall(r'<title[^>]*>(.*?)</title>',raw,re.S|re.I)or[''])[0].strip(),excerpt=visible[:130])
   matchers=['prevent overlapping','claim overlapping','clash','manually assign','warn','admin','availability','specialist','whatsapp','time table','timetable','bookings','signed up','filled','full duration','whole shift','skills','sample event','links','overlapping','double.book','tickets','撞期','MIT License','mend/','export','workspace','hand over']
   d['matches']={m:visible[max(0,mat.start()-50):mat.end()+70] for m in matchers if (mat:=re.search(m,visible,re.I))}
   if url==config['public_url']:d['fileCommands']=re.findall(r'<button[^>]*id="(?:export[^"]*|print|import[^"]*)"[^>]*>(.*?)</button>',raw)
   if url.endswith('sitemap.xml'):d['mend']=config['public_url'] in raw
 except error.HTTPError as e:d.update(status=e.code,destination=e.url)
 except Exception as e:d['error']=str(e)
 return d
with ThreadPoolExecutor(max_workers=5) as ex:rows=list(ex.map(get,sources))
(out/os.environ.get('WEB_OUT','web-recheck.json')).write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n')
for r in rows:print(r.get('status'),r['url'],r.get('error',''),r.get('title',''),r.get('fileCommands',''),list(r.get('matches',{})))

