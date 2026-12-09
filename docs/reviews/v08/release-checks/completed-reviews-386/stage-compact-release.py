from pathlib import Path
from urllib.parse import unquote,urlsplit
import json,re,subprocess
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/completed-reviews-386';E=R/'evidence/v08/release-checks/completed-reviews-386';A=R/'.artifacts/release-checks/completed-reviews-386'
assert proc.poll()==0
archive=A/'complete-raw-evidence-386.tar.gz'
assets=json.loads((E/'release-assets.json').read_text())
assets.append({'path':str(archive.relative_to(R)),'name':archive.name,'bytes':archive.stat().st_size,'url':'https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/'+archive.name,'additionalPaths':[],'purpose':'Complete original raw capture files at their original repository paths; compact cited records are in Git.'})
(E/'release-assets.json').write_text(json.dumps(assets,indent=2)+'\n')
(E/'raw-evidence-package-result.json').write_text(json.dumps({'exitCode':proc.returncode,'bytes':archive.stat().st_size},indent=2)+'\n')
files=set(json.loads((E/'compact-file-plan.json').read_text()))
files.update(str(p.relative_to(R))for p in D.rglob('*')if p.is_file() and '__pycache__' not in p.parts)
files.update(str(p.relative_to(R))for p in E.iterdir()if p.is_file())
files.update(str(p.relative_to(R))for p in (R/'examples/completed-reviews-386').rglob('*')if p.is_file())
added=[]
for f in list(files):
    p=R/f
    if not f.startswith('docs/') or p.suffix not in {'.md','.html'}:continue
    body=p.read_text()
    urls=re.findall(r'\]\(([^)]+)\)',body)+re.findall(r'(?:href|src)=["\']([^"\']+)["\']',body)
    for url in urls:
        u=urlsplit(url)
        if u.scheme or u.netloc or not u.path:continue
        target=(R/'docs'/unquote(u.path).lstrip('/')) if u.path.startswith('/') else (p.parent/unquote(u.path)).resolve()
        if target.is_file() and target.is_relative_to(R):
            rel=str(target.relative_to(R))
            if rel not in files and not any(x in {'private','private-browser','profiles','node_modules','.git'}for x in target.parts):
                if target.stat().st_size>=20000000:raise RuntimeError('Unrelocated large document link: '+rel)
                files.add(rel);added.append(rel)
files=sorted(files)
assert not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=R)
(E/'public-file-plan-final.json').write_text(json.dumps(files,indent=2)+'\n')
files.append(str((E/'public-file-plan-final.json').relative_to(R)))
p=subprocess.run(['git','add','-f','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode()for x in files)+b'\0',capture_output=True)
assert p.returncode==0,p.stderr.decode()[:1000]
assert not any('/actual-refinement-392/'in f or '/atlas-cold-393/'in f or '/skill-cold-394/'in f for f in files)
c=subprocess.run(['git','diff','--cached','--check','--','README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html','docs/reviews/v08/README.md','skills/productive-ui','scripts/verify-measurements.mjs'],cwd=R,capture_output=True,text=True)
assert c.returncode==0,c.stdout[:2000]
report={'files':len(files),'bytes':sum((R/f).stat().st_size for f in files),'extraDirectLinkTargets':added,'assets':len(assets),'assetBytes':sum(a['bytes']for a in assets),'maintainedDiffCheckExit':0,'rawArchiveBytes':archive.stat().st_size}
(E/'compact-stage-result.json').write_text(json.dumps(report,indent=2)+'\n')
subprocess.run(['git','add','-f',str(E/'compact-stage-result.json')],cwd=R,check=True)
print(json.dumps(report,indent=2));print(subprocess.check_output(['git','diff','--cached','--shortstat'],cwd=R,text=True))
