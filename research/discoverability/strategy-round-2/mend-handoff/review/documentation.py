import datetime,re,os,json,urllib.request,urllib.error,urllib.parse,csv,io,collections
from pathlib import Path
r=Path(__file__).resolve().parent
case=r.parent
def obj(file):return json.loads((case/file).read_text())
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def stat(u):
 record={'at':now(),'url':u}
 try:
  with urllib.request.urlopen(u,timeout=8) as f:record.update(status=f.status,type=f.headers.get_content_type(),destination=f.url)
 except urllib.error.HTTPError as e:record.update(status=e.code)
 except Exception as e:record.update(error=str(e))
 return record
def path_or_uri(site,base,url):
 if url.startswith('https://'):return url
 f=(base/urllib.parse.urlsplit(url).path).resolve()
 return [str(f.relative_to(case)),f.exists()]
x={}
for a,run in (('U02','search-run'),('U05','connector'),('U07','search')):
 folder=case/a
 site=folder/'site'
 entry=site/'productive-ui/apps/mend'
 src=(entry/'index.html').read_text()
 image=re.search(r'<meta property="og:image" content="(.*?)"',src)[1]
 x[a]=d={'audited':now(),'htmlTitle':re.search(r'<title>(.*?)</title>',src)[1],
  'h1':re.sub('<[^>]*>',' ',re.search(r'<h1[^>]*>(.+?)</h1>',src)[1]).strip(),
  'ogImage':{'url':image,'local':(site/urllib.parse.urlsplit(image).path.lstrip('/')).exists(),'public':stat(image)},
  'license':(folder/'LICENSE').read_text().strip().splitlines()[:4]}
 for f in (entry/'README.md',folder/'REPORT.md'):
  d[f.name]=[path_or_uri(site,f.parent,u) for u in re.findall(r'\]\(([^)]+)\)',f.read_text())]
 data=obj(a+'/evidence/'+run+'.json')
 if a!='U07':
  d['method']=data['method']
  d['queries']=[]
  for t in data['trials']:
   raw=t['raw_response']
   urls=[row['url'] for row in t['results']]
   ranks=[raw.find(url if os.environ.get('PARTIAL') else '('+url+')') for url in urls]
   d['queries'].append({'case':t['case_id'],'prompt':t['prompt'],'at':t['observed_at'],'urlCount':len(urls),'containsTarget':any(obj('CONTEXT.json')['public_url'] in url for url in urls),'rawInOrder':min(ranks)>=0 and ranks==sorted(ranks),'ranks':{i+1:u for i,u in enumerate(urls) if any(v in u for v in ['betterimpact','marisstella','shopto.tw','toolsorcerer','volunteero/','timecounts'])}})
  d['localAudit']=[]
  for f in (['before2-audit','after-audit'] if a=='U02' else ['before','after']):
   state=obj(a+'/evidence/'+f+'.json')
   d['localAudit'].append({'at':state['observed_at_utc'],'scope':state['request']['scope'],'chars':state['pages'][0]['server_html_text_characters'],'returned200':[urllib.parse.urlsplit(p['url']).path+('?' + urllib.parse.urlsplit(p['url']).query if urllib.parse.urlsplit(p['url']).query else '') for p in state['pages'] if p['status']==200]})
 else:d['queries']={'prompts':len(data['queries']),'merged':len(data['combined_public_web_sample']),'containsTarget':any(obj('CONTEXT.json')['public_url'] in u for u in data['combined_public_web_sample']),'date':data['observed'],'fields':list(data.keys())}
 if a=='U02':
  obs=[json.loads(l) for l in (folder/'evidence/compare.jsonl').read_text().splitlines()]
  rows=list(csv.DictReader(io.StringIO(next(o['data'] for o in obs if str(o['data']).startswith('Date,Weekday')))))
  d['maris']={'seats':len(rows),'counts':dict(collections.Counter(z['Volunteer'] for z in rows)),'toasters':rows[0],'conflicting':[(x,y) for i,x in enumerate(rows) for y in rows[i+1:] if x['Volunteer']==y['Volunteer'] and max(x['Start'],y['Start'])<min(x['End'],y['End'])]}
  d['shopto']=next(o['data'] for o in obs if o['key']=='shopto' and type(o['data']) is str).splitlines()[6:9]
  d['tool']=next(o['data'] for o in obs if o['key']=='tool' and type(o['data']) is str).splitlines()[4:7]
 if a=='U05':
  d['Google']=[(t['status'],'unusual traffic' in t['raw_response']) for t in obj(a+'/evidence/search.json')['trials']]
  d['AI']=[t['status'] for t in obj(a+'/evidence/ai.json')['trials']]
  d['maris']=[(t['inputs']['volunteers'],t['roster']) for t in obj(a+'/evidence/alternative.json')]
print(json.dumps(x,indent=1,ensure_ascii=False))
(r/os.environ.get('DOC_OUT','documentation.json')).write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
