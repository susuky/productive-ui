from urllib.request import urlopen
from datetime import datetime,timezone
from concurrent.futures import ThreadPoolExecutor
import json, re
def fetch(url):
 out={'url':url,'at':datetime.now(timezone.utc).isoformat()}
 try:
  with urlopen(url,timeout=12) as r:
   src=r.read().decode('utf-8','replace')
   out.update(status=r.status,destination=r.geturl(),title=re.findall('<title>(.*?)</title>',src)[:1],matched=[s for s in src.splitlines() if '/apps/mend/' in s or 'apps/mend/' in s][:3])
   out['matched']=[s[max(0,s.index('apps/mend/')-60):s.index('apps/mend/')+180] for s in out['matched']]
 except Exception as e:out.update(error=str(e),status=getattr(e,'code',None))
 return out
prefix='https://susuky.github.io/productive-ui/'
urls=[prefix,prefix+'apps/mend/handover.html',prefix+'apps/mend/sample.json',prefix+'apps/mend/handover.json',prefix+'sitemap.xml','https://susuky.github.io/robots.txt','https://github.com/susuky/productive-ui/tree/main/docs/apps/mend',prefix+'studies/current-input/',prefix+'reviews/v08/release-checks/refinement-5/current-entries/mend-1440.png']
with ThreadPoolExecutor(max_workers=4) as p: data=list(p.map(fetch,urls))
json.dump(data,open('evidence/public-links.json','w'),indent=2)
print(data)
