from pathlib import Path
import json,subprocess
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/completed-reviews-386'
scopes=['actual-refinement-369','kanso-cold-371','atlas-download-analysis-372','atlas-visual-cold-373','skill-refinement-374','film-cold-375','soundings-visual-cold-377','actual-refinement-379','skill-cold-380','atlas-cold-381','kanso-cold-382','film-refinement-383','actual-refinement-384','cue-cold-388','top-layer-measurement-390','release-checks/completed-reviews-378','release-checks/completed-reviews-386','release-checks/disk-recovery-387']
assets=json.loads((E/'release-assets.json').read_text())
asset_paths={x for a in assets for x in [a['path'],*a['additionalPaths']]}
def included(p):
    return p.is_file() and p.suffix!='.pyc' and not any(x in {'private','private-browser','__pycache__','node_modules','.git','profiles'} for x in p.parts) and str(p.relative_to(R)) not in asset_paths
files=[str(p.relative_to(R)) for root in ['docs/reviews/v08','evidence/v08'] for scope in scopes for p in (R/root/scope).rglob('*') if included(p)]
files += [str(p.relative_to(R)) for root in ['skills/productive-ui','examples/completed-reviews-386'] for p in (R/root).rglob('*') if included(p)]
files += ['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html','docs/reviews/v08/README.md','scripts/verify-measurements.mjs']
files=sorted(set(files));(E/'public-file-plan.json').write_text(json.dumps(files,indent=2)+'\n')
assert not any('/skill-cold-394/' in p or '/atlas-cold-393/' in p or '/actual-refinement-392/' in p for p in files)
assert not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=R)
p=subprocess.run(['git','add','-f','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode()for x in files)+b'\0',stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
(E/'stage.log').write_bytes(p.stdout);assert p.returncode==0,p.stdout.decode()[:1000]
staged=subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).decode().strip('\0').split('\0')
assert set(staged)<=set(files)
maintained=['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html','docs/reviews/v08/README.md','scripts/verify-measurements.mjs','skills/productive-ui']
c=subprocess.run(['git','diff','--cached','--check','--',*maintained],cwd=R,capture_output=True,text=True)
(E/'maintained-diff-check.log').write_text(c.stdout+c.stderr);assert c.returncode==0,c.stdout[:3000]
report={'filesPlanned':len(files),'filesStaged':len(staged),'bytesPlanned':sum((R/f).stat().st_size for f in files),'largeOriginalAssets':len(assets),'assetBytes':sum(a['bytes']for a in assets),'unrelatedTrackedEditsPreserved':True,'activeScopesExcluded':['392','393','394'],'maintainedDiffCheckExit':c.returncode}
(E/'stage-result.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
print(subprocess.check_output(['git','diff','--cached','--shortstat'],cwd=R,text=True))
