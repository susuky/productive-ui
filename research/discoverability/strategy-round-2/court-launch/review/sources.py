from pathlib import Path
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from html import unescape
import re, json, subprocess, sys
dest=Path(sys.argv[1] if len(sys.argv)>1 else 'remote-replay')
dest.mkdir(parents=True,exist_ok=True)
ctx=json.loads(Path('../CONTEXT.json').read_text())
reports='\n'.join(Path('../'+a+'/REPORT.md').read_text() for a in ['U01','U08','U09'])
refs=list(dict.fromkeys(re.findall(r'\]\((https://[^)]+)\)',reports)))
urls=[ctx['public_url'],ctx['source_url']]+[u for u in refs if u not in [ctx['public_url'],ctx['source_url']]]
def check(t):
 i,url=t
 record={'url':url,'time':datetime.now(timezone.utc).isoformat()}
 try:
  try:resp=urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36'}),timeout=15)
  except HTTPError as e:resp=e
  data=resp.read();record.update(status=resp.status,final=resp.geturl(),type=resp.headers.get('Content-Type'),bytes=len(data))
  if data[:4]==b'%PDF':
   doc=subprocess.run(['pdftotext','-f','43','-l','44','-layout','-','-'],input=data,capture_output=True).stdout.decode('utf8','ignore')
   txt=' '.join(doc.split())
   record['pages']='43–44'; words=['2.11.1','2.13.3','2.13.6','2.13.7','2.13.4','2.11','2.13']
  else:
   html=data.decode('utf8','ignore');doc=re.sub(r'<(script|style)[^>]*>.*?</\1>',' ',html,flags=re.S|re.I)
   title=re.search(r'<title[^>]*>(.*?)</title>',doc,re.I|re.S)
   record['title']=unescape(title[1].strip())[:130] if title else ''
   txt=' '.join(unescape(re.sub('<[^>]*>',' ',doc)).split())
   record['mentions']={s:html.lower().count(s) for s in ['court-score','court score']}
   words=['browser','3 sets','best of 5','best-of-five','best of five','locally','png','image','undo','apple watch','iphone','doubles','match history','QR code','json','ranking','club','href attribute','anchor text','B.K Software','11 or 21','3, 5','11 points','offline']
  record['terms']={}
  for term in words:
   ix=txt.casefold().find(term.casefold())
   if ix!=-1:record['terms'][term]=txt[max(0,ix-18):ix+len(term)+71]
 except Exception as e:record['error']=str(e)
 (dest/('%02d.json'%i)).write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
 return [i,record.get('status'),url,record.get('title'),list(record.get('terms',{})),record.get('error')]
with ThreadPoolExecutor(max_workers=5) as pool:
 for line in pool.map(check,enumerate(urls)):print(*line,flush=True)
