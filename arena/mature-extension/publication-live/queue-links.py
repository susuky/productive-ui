from pathlib import Path as P
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen,Request
from collections import Counter
from PIL import Image
import json,os,io,sys
A=P(os.environ['A'])/sys.argv[1];rows=json.loads((A/'queue.json').read_text())
urls=sorted({item for row in rows for item in row['entries']})
def read(url):
 try:
  with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0 ProductiveUI-public-review'}),timeout=30) as f:
   img=Image.open(io.BytesIO(f.read()))
   return dict(url=url,status=f.status,dimensions=img.size)
 except Exception as e:return dict(url=url,error=str(e))
with ThreadPoolExecutor(5) as pool:out=list(pool.map(read,urls))
(A/'all-entries.json').write_text(json.dumps(out,indent=2))
print(len(urls),Counter(str(k.get('status',k.get('error'))) for k in out),Counter(str(k.get('dimensions')) for k in out))
