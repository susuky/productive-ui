from pathlib import Path
import importlib.util,json,concurrent.futures
from datetime import datetime,timezone
root=Path(__file__).resolve().parent;repo=root.parents[3]
private=repo/'.artifacts/skill-evolution-352/official';ev=repo/'evidence/v08/skill-evolution-352'
spec=importlib.util.spec_from_file_location('catalog352',root/'after/scripts/design-catalog.py')
catalog=importlib.util.module_from_spec(spec);spec.loader.exec_module(catalog)
sources=[
 ('mdn-animate','https://developer.mozilla.org/en-US/docs/Web/API/Element/animate'),
 ('mdn-playback-rate','https://developer.mozilla.org/en-US/docs/Web/API/Animation/updatePlaybackRate'),
 ('mdn-reduced-motion','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion')
]
def fetch(item):
 name,url=item
 try:
  body=catalog.fetch_material_source(url);target=private/(name+'.html');target.write_bytes(body)
  return {'name':name,'url':url,'bytes':len(body),'local':str(target.relative_to(repo)),'retrievedAt':datetime.now(timezone.utc).isoformat(),'status':'acquired'}
 except Exception as e:return {'name':name,'url':url,'status':'failed','error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(fetch,sources))
(ev/'motion-api-acquisition.json').write_text(json.dumps(results,indent=2)+'\n')
print(json.dumps(results,indent=2))
