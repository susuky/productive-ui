from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json,re,subprocess,sys,difflib
root=Path(__file__).resolve().parent;repo=root.parents[3]
after=root/'after';before=root.parent/'skill-evolution-342/after'
ev=repo/'evidence/v08/skill-evolution-352';errors=[];checks=[]
files=sorted(p.relative_to(after).as_posix() for p in after.rglob('*') if p.is_file())
old=sorted(p.relative_to(before).as_posix() for p in before.rglob('*') if p.is_file())
if files!=old or len(files)!=60:errors.append('Frozen file list differs from the 60-file base.')
changes=[];patch=[]
for name in files:
 a=(before/name).read_bytes();b=(after/name).read_bytes()
 if a!=b:
  changes.append({'path':name,'beforeBytes':len(a),'afterBytes':len(b)})
  patch.extend(difflib.unified_diff(a.decode().splitlines(True),b.decode().splitlines(True),fromfile='342/after/'+name,tofile='352/after/'+name))
(root/'changed-files.json').write_text(json.dumps({'base':'docs/reviews/v08/skill-evolution-342/after','files':60,'changed':changes,'unchanged':60-len(changes)},indent=2)+'\n')
(root/'source.diff').write_text(''.join(patch))
for item in changes:
 name=item['path']
 if name.endswith('.py'):
  try:compile((after/name).read_text(),str(after/name),'exec');checks.append({'path':name,'kind':'Python compile','exitCode':0})
  except SyntaxError as e:errors.append(str(e))
 if name.endswith('.mjs'):
  result=subprocess.run(['node','--check',str(after/name)],capture_output=True,text=True)
  checks.append({'path':name,'kind':'Node syntax','exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr})
  if result.returncode:errors.append(name+': syntax')
for name in ['test-capture.mjs','test-demo.mjs','demo/app.mjs']:
 result=subprocess.run(['node','--check',str(root/name)],capture_output=True,text=True)
 checks.append({'path':name,'kind':'Node syntax','exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr})
 if result.returncode:errors.append(name+': syntax')
def check_link(source,target):
 parsed=urlsplit(target)
 if parsed.scheme or parsed.netloc or not parsed.path or target.startswith('#'):return
 if not (source.parent/unquote(parsed.path)).resolve().exists():errors.append(str(source.relative_to(root))+': '+target)
class Links(HTMLParser):
 def __init__(self,source):super().__init__();self.source=source
 def handle_starttag(self,tag,attrs):
  for key,value in attrs:
   if key in {'href','src'} and value:check_link(self.source,value)
for source in root.rglob('*.md'):
 for target in re.findall(r'!?\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)',source.read_text()):check_link(source,target)
for source in root.rglob('*.html'):Links(source).feed(source.read_text())
report={'baseFiles':len(old),'afterFiles':len(files),'changedFiles':len(changes),'unchangedBytes':60-len(changes),'checks':checks,'localLinkErrors':errors,'passed':not errors}
(ev/'package-check.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
raise SystemExit(1 if errors else 0)
