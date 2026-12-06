from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import urllib.request,json
repos=['GoogleChrome/modern-web-guidance','google-labs-code/stitch-skills','jakubkrehel/skills','Leonxlnx/taste-skill','pbakaus/impeccable','nextlevelbuilder/ui-ux-pro-max-skill','Nutlope/hallmark','cathrynlavery/diagram-design','dickwu/apple-design-skill']
dest=Path('.artifacts/daily-cold-61/official-repositories');dest.mkdir(parents=True,exist_ok=True)
def fetch(repo):
 url='https://raw.githubusercontent.com/'+repo+'/main/README.md'
 req=urllib.request.Request(url,headers={'User-Agent':'Independent-Product-Review'})
 try:
  with urllib.request.urlopen(req,timeout=25) as r:t=r.read().decode()
  (dest/(repo.replace('/','--')+'--README.md')).write_text(t)
  return {'repo':repo,'url':url,'characters':len(t),'headings':[x for x in t.splitlines() if x.startswith('#')]}
 except Exception as e:return {'repo':repo,'url':url,'error':str(e)}
results=[]
with ThreadPoolExecutor(max_workers=4) as ex:
 for f in as_completed([ex.submit(fetch,r) for r in repos]):
  results.append(f.result());print(json.dumps(results[-1],ensure_ascii=False),flush=True)
(dest/'retrieval.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
