from urllib.request import urlopen
from urllib.error import HTTPError
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import datetime,json
class Page(HTMLParser):
 def __init__(self):
  super().__init__(); self.nodes=[];self.skip=False
 def handle_starttag(self,tag,attrs):
  if tag in ['style','script','svg']:self.skip=True
 def handle_endtag(self,tag):
  if tag in ['style','script','svg']:self.skip=False
 def handle_data(self,s):
  if s.strip() and not self.skip:self.nodes.append(" ".join(s.split()))
urls=[
 ('https://susuky.github.io/productive-ui/apps/fairshare/',['Fairshare']),
 ('https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare',['Fairshare']),
 ('https://fairshareapp.app/',['Get the app','Receipt scanning','Tax and fees distributed proportionally']),
 ('https://www.splitmyexpenses.com/split-bill-calculator',['Split by item','with a negative price']),
 ('https://splitwithus.net/restaurant-bill',['unless you choose','receipt’s total','receipt\'s total']),
 ('https://lazydevstd.online/apps/cost-splitter/',['Add Global Costs','Enter Global Costs','New Receipt']),
 ('https://moneydeck.io/tools/itemized-bill-split-calculator',['Worked examples','12.60 of shared','Bob + Chris'])
]
def fetch(pair):
 url,keywords=pair
 info={'url':url,'observed':datetime.datetime.now(datetime.timezone.utc).isoformat()}
 try:
  with urlopen(url,timeout=10) as r:
   p=Page()
   p.feed(r.read().decode(errors='replace'))
   info.update(status=r.status,final=r.geturl(),title=p.nodes[0],snippets=[])
   txt=' '.join(p.nodes)
   for k in keywords:
    i=txt.lower().find(k.lower())
    if i!=-1:info["snippets"].append(txt[max(i-18,0):i+len(k)+18])
 except HTTPError as e:info.update(status=e.code,reason=e.reason)
 except Exception as e:info['error']=str(e)
 return info
with ThreadPoolExecutor(max_workers=7) as ex:print(json.dumps(list(ex.map(fetch,urls)),indent=2,ensure_ascii=False))
