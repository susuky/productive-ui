from pathlib import Path
from datetime import datetime,timezone
import urllib.request,urllib.parse,json,time
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/skill-evolution-125'
E=R/'evidence/v08/skill-evolution-125'
for p in (D,E):p.mkdir(parents=True,exist_ok=True)
params={'action':'query','format':'json','formatversion':2,'generator':'search','gsrsearch':'coffee roasting filetype:bitmap','gsrnamespace':6,'gsrlimit':6,'prop':'imageinfo','iiprop':'url|size|mime|extmetadata','iiurlwidth':1600,'iiextmetadatafilter':'Artist|Credit|Attribution|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Restrictions|ImageDescription'}
url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params)
started=time.monotonic()
request=urllib.request.Request(url,headers={'User-Agent':'ProductiveUI/0.8 (+https://github.com/susuky/productive-ui)'})
try:
    with urllib.request.urlopen(request,timeout=30) as response:
        raw=response.read();status=response.status;resolved=response.geturl()
    (E/'commons-search-original.json').write_bytes(raw)
    data=json.loads(raw)
    print(json.dumps({'recordedAt':datetime.now(timezone.utc).isoformat(),'status':status,'resolved':resolved,'elapsedSeconds':time.monotonic()-started,'keys':list(data),'count':len(data.get('query',{}).get('pages',[])),'samples':data.get('query',{}).get('pages',[])[:2]},ensure_ascii=False,indent=2),flush=True)
except Exception as error:
    print(json.dumps({'recordedAt':datetime.now(timezone.utc).isoformat(),'url':url,'elapsedSeconds':time.monotonic()-started,'error':repr(error)},ensure_ascii=False),flush=True)
    raise
