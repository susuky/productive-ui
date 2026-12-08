from pathlib import Path
from urllib.parse import urlsplit,unquote
import json,re,shutil,subprocess
root=Path('/home/nvidia/ping/productive-ui');work=root/'.artifacts/integration-318-exact-source';out=root/'evidence/v08/release-checks/integration-318'
revision='2276a33d2ac72157e536abf8e06b830d69abd973'
tracked=set(subprocess.check_output(['git','ls-tree','-r','--name-only',revision],cwd=root,text=True).splitlines())
copies=[];pending=[];unresolved=[]
def copy_canonical(canonical,target):
 if canonical not in tracked:
  unresolved.append({'canonical':canonical,'target':str(target.relative_to(work))});return
 source=work/canonical
 data=source.read_bytes() if source.is_file() else subprocess.check_output(['git','show',revision+':'+canonical],cwd=root)
 if target.exists():
  if target.read_bytes()!=data:raise RuntimeError('Existing replay dependency differs '+str(target))
  return
 target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
 copies.append({'canonical':canonical,'destination':str(target.relative_to(work)),'bytes':len(data)})
 if target.suffix in {'.md','.html'}:pending.append((canonical,target,data.decode()))
for page,link in re.findall(r'^(docs/[^:\n]+): broken link ([^\r\n]+)',(out/'link-check-first.log').read_text(),re.M):
 target=(work/page).parent.joinpath(unquote(urlsplit(link).path)).resolve()
 if '.artifacts/ordinary-cold-315/' in str(target):
  filename=target.name;source=root/'.artifacts/ordinary-cold-315'/filename
  destination=work/'docs/reviews/v08/ordinary-cold-315/replay'/filename
  destination.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source,destination)
  doc=work/page;old=doc.read_text();preimage=out/'before-public-link-correction'/page;preimage.parent.mkdir(parents=True,exist_ok=True)
  if not preimage.exists():preimage.write_text(old)
  doc.write_text(old.replace(']('+link+')','](replay/'+filename+')'))
  copies.append({'canonical':str(source.relative_to(root)),'destination':str(destination.relative_to(work)),'bytes':source.stat().st_size,'kind':'exact original replay script'})
  continue
 embedded=re.search(r'/source/(?:276|277)/(.+)$',str(target))
 if embedded:copy_canonical(embedded.group(1),target)
 else:unresolved.append({'page':page,'link':link,'target':str(target.relative_to(work))})
while pending:
 canonical,target,body=pending.pop(0)
 links=re.findall(r'!?\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)',body)+re.findall(r'(?:href|src)\s*=\s*["\']([^"\']+)["\']',body)
 for value in links:
  parsed=urlsplit(value)
  if parsed.scheme or parsed.netloc or not parsed.path or parsed.path.startswith('/'):continue
  rel=unquote(parsed.path);destination=(target.parent/rel).resolve()
  if destination.exists():continue
  source_target=((work/canonical).parent/rel).resolve()
  if not source_target.is_relative_to(work):continue
  copy_canonical(str(source_target.relative_to(work)),destination)
(out/'replay-link-closure.json').write_text(json.dumps({'originalMissingLinks':135,'copied':copies,'unresolved':unresolved,'presentation':'Three local replay-script links now point to exact published copies. The original harness-observation bytes are retained. Verdicts, scores and recorded failures are unchanged.'},indent=2)+'\n')
print(json.dumps({'copies':len(copies),'bytes':sum(x['bytes'] for x in copies),'unresolved':unresolved}))
if unresolved:raise SystemExit(1)
