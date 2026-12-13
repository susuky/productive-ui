from pathlib import Path as P
from urllib.request import urlopen,Request
from concurrent.futures import ThreadPoolExecutor
import os,json,datetime
A=P(os.environ['A'])/'source';A.mkdir(exist_ok=True)
url='https://github.com/jbt/markdown-editor'; revision='58aa8bfe18c5a30af2c6fb08221b00b841688dd9'
U='https://api.github.com/repos/jbt/markdown-editor'
files={'upstream.json':U,'tree.json':U+'/git/trees/'+revision+'?recursive=1','commit.json':U+'/commits/'+revision,'LICENSE':'https://raw.githubusercontent.com/jbt/markdown-editor/'+revision+'/LICENSE','README.md':'https://raw.githubusercontent.com/jbt/markdown-editor/'+revision+'/README.md','index.html':'https://raw.githubusercontent.com/jbt/markdown-editor/'+revision+'/index.html','upstream-website.html':'https://jbt.github.io/markdown-editor/','project':url,'upstream-commit':url+'/commit/'+revision,'license-link':url+'/blob/'+revision+'/LICENSE','oil-project':'https://github.com/oil-oil/oil-ui','oil-commit':'https://github.com/oil-oil/oil-ui/commit/6abfc516d622e4f81ffb1a894cd004e70fc1f2ec'}
def fetch(k):
 try:
  req=Request(files[k],headers={'User-Agent':'Mozilla/5.0 ProductiveUI-source-review'})
  with urlopen(req,timeout=25) as f:
   data=f.read();t={'name':k,'url':files[k],'status':f.status,'resolved':f.url}
   if '.' in k or k=='LICENSE': (A/k).write_bytes(data)
   return t
 except Exception as e:return {'name':k,'url':files[k],'error':str(e)}
with ThreadPoolExecutor(4) as pool:refs=list(pool.map(fetch,files))
out={'fetched':datetime.datetime.now(datetime.timezone.utc).isoformat(),'links':refs}
if (A/'tree.json').is_file():
 tree=json.loads((A/'tree.json').read_text())
 remote={a['path'] for a in tree['tree'] if a['type']=='blob'}
 root=P('arena/mature-extension/inputs/editor-versions/app')
 actual={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file()}
 out['paths']={'upstream':len(remote),'supplied':len(actual),'omitted':sorted(remote-actual),'localAdditions':sorted(actual-remote)}
if (A/'LICENSE').is_file():out['license']=(A/'LICENSE').read_text().splitlines()[:3]
if (A/'commit.json').is_file():
 x=json.loads((A/'commit.json').read_text());out['commit']=[x['html_url'],x['commit']['message'],x['commit']['committer']['date']]
(A/'source.json').write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2))
