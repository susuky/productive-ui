from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import urllib.request,json,datetime
D=Path('docs/reviews/v08/sole-skill-cold-317');E=Path('evidence/v08/sole-skill-cold-317/official-sources');E.mkdir(exist_ok=True)
repos=['googlechrome/modern-web-guidance','google-labs-code/stitch-skills','jakubkrehel/skills','Leonxlnx/taste-skill','pbakaus/impeccable','nextlevelbuilder/ui-ux-pro-max-skill','Nutlope/hallmark','cathrynlavery/diagram-design','dickwu/apple-design-skill']
assert (D/'product-observations-frozen.md').exists()
def get(url):
 req=urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-independent-source-review/317','Accept':'application/vnd.github+json'})
 with urllib.request.urlopen(req,timeout=40) as r:return r.read(),r.geturl()
def work(repo):
 key=repo.replace('/','__');folder=E/key;folder.mkdir(exist_ok=True);rec={'repo':repo,'retrievedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'files':[]}
 try:
  raw,_=get('https://api.github.com/repos/'+repo);meta=json.loads(raw);branch=meta['default_branch'];rec['branch']=branch
  raw,_=get('https://api.github.com/repos/'+repo+'/git/trees/'+branch+'?recursive=1');tree=json.loads(raw);paths=[x['path'] for x in tree.get('tree',[]) if x.get('type')=='blob'];(folder/'paths.json').write_text(json.dumps(paths,ensure_ascii=False,indent=2));rec['pathsTruncated']=tree.get('truncated',False)
  readme=next((p for p in paths if p.lower()=='readme.md'),None)
  if readme:
   url='https://raw.githubusercontent.com/'+repo+'/'+branch+'/'+readme;data,resolved=get(url);(folder/'README.md').write_bytes(data);rec['files'].append({'path':readme,'url':url,'resolved':resolved,'local':'README.md','bytes':len(data)})
  rec['skillPaths']=[p for p in paths if p.lower().endswith('skill.md')]
  rec['readmePaths']=[p for p in paths if p.lower().endswith('readme.md')][:30]
 except Exception as e:rec['error']=str(e)
 (folder/'source-index.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2));return rec
with ThreadPoolExecutor(max_workers=9) as ex:rows=list(ex.map(work,repos))
(E/'index.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print(json.dumps(rows,ensure_ascii=False,indent=2))
