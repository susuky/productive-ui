from pathlib import Path
from datetime import datetime, timezone
import json, subprocess, shutil, difflib
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-154'
E=R/'evidence/v08/release-checks/integration-154'
def run(args,log):
    with (E/log).open('w') as out:
        p=subprocess.run(args,cwd=R,stdout=out,stderr=subprocess.STDOUT)
    print(log,p.returncode,flush=True)
    assert p.returncode==0,(log,(E/log).read_text()[-5000:])
    return p
assert subprocess.check_output(['git','branch','--show-current'],cwd=R,text=True).strip()=='main'
before_head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=R,text=True).strip()
assert before_head=='1e1fb4c0f4b88856ddd0110702c34f76c698a4ec',before_head
initial=json.loads((E/'release154-files.json').read_text())
allowed={f['path'] for f in initial['files']}|{'evidence/v08/release-checks/integration-154/release154-files.json'}
staged={x.decode() for x in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if x}
assert staged and staged<=allowed,sorted(staged-allowed)
first=E/'stage-first-pass';first.mkdir()
for name in ['select-release-process.log','release154-source-diff-check.log']:
    if (E/name).exists():shutil.copyfile(E/name,first/name)
# The stage check observed one whitespace-only line in the integrated photo CSS.
rel='docs/studies/plain-brief-photography/evolution.css'
p=R/rel;old=p.read_text();lines=old.splitlines(True)
assert lines[156].rstrip('\r\n')==' ',repr(lines[156])
lines[156]='\n';new=''.join(lines)
for name,content in [('photo-css-before.txt',old),('photo-css-after.txt',new)]:(E/name).write_text(content)
p.write_text(new)
(D/'photo-css-whitespace.patch').write_text(''.join(difflib.unified_diff(old.splitlines(True),new.splitlines(True),fromfile='before/'+rel,tofile='after/'+rel)))
(E/'photo-css-whitespace.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'observedGate':'git diff --cached --check','file':rel,'line':157,'change':'Remove the sole space on an otherwise empty line.','renderedRulesUnchanged':True},indent=2)+'\n')
selector=D/'select-release.py';text=selector.read_text()
text=text.replace("'release154-stat.log'}","'release154-stat.log','release154-publication-process.log','release154-commit.log','release154-push.log','release154-commit.json','release154-push.json'}")
selector.write_text(text)
run([__import__('sys').executable,str(selector)],'release154-final-inventory.log')
inventory=json.loads((E/'release154-files.json').read_text())
paths={f['path'] for f in inventory['files']}|{'evidence/v08/release-checks/integration-154/release154-files.json'}
assert staged<=paths,sorted(staged-paths)
added=subprocess.run(['git','add','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode() for x in sorted(paths))+b'\0',capture_output=True)
(E/'release154-stage-resumed.log').write_bytes(added.stdout+added.stderr)
assert added.returncode==0,added.stderr.decode()
actual={x.decode() for x in subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).split(b'\0') if x}
assert actual<=paths and not any('/ordinary-evolution-156/' in p or '/atlas-evolution-153/' in p or '/kanso-evolution-155/' in p for p in actual)
source=[p for p in actual if p.startswith('skills/productive-ui/') or p in {'README.md','README.zh-TW.md','docs/reference.css','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt','docs/cases/product-data.js','docs/work/index.html','docs/studies/plain-brief-bookshop/index.html'} or p.startswith(('docs/demo/','docs/studies/plain-brief-photography/')) and '/refinement-' not in p or p.startswith('docs/reviews/v08/release-checks/integration-154/') and not p.endswith('.patch')]
run(['git','diff','--cached','--check','--',*sorted(source)],'release154-source-diff-check.log')
assert json.loads((E/'publication-browser.json').read_text())['passed']
assert 'Skill structure and maintained local links passed.' in (E/'maintained-final-check.log').read_text()
stat=subprocess.check_output(['git','diff','--cached','--stat'],cwd=R,text=True)
(E/'release154-stat.log').write_text(stat)
print('COMMIT154_SCOPE',len(actual),stat.splitlines()[-1],flush=True)
run(['git','commit','-m','Publish complete product evidence and curated photography workflow'],'release154-commit.log')
head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=R,text=True).strip()
committed={x for x in subprocess.check_output(['git','diff-tree','--no-commit-id','--name-only','-r','-z',head],cwd=R).decode().split('\0') if x}
assert committed==actual
(E/'release154-commit.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'previous':before_head,'commit':head,'branch':'main','committedFiles':len(committed),'selectedOnly':True,'latestIndependentScores':{'Atlas149':'8.08/10','Kanso150':86,'Stillwork151':84,'Bookshop151':90,'MANRI151':90},'active153_155_156Excluded':True},ensure_ascii=False,indent=2)+'\n')
run(['git','push','origin','main'],'release154-push.log')
remote=subprocess.check_output(['git','ls-remote','origin','refs/heads/main'],cwd=R,text=True).split()[0]
assert remote==head
(E/'release154-push.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'commit':head,'remoteMain':remote,'confirmed':True},indent=2)+'\n')
print('RELEASE154_PUSHED',head,flush=True)
