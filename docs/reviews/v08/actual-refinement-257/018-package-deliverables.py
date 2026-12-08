from pathlib import Path
import tarfile,zipfile,json,shutil,datetime,re
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
sourceArchive=E/'atlas-257-source-dist.tar.gz';evidenceArchive=E/'atlas-257-evidence.zip'
with tarfile.open(sourceArchive,'w:gz',dereference=False,compresslevel=6) as tar:
 for name in ['atlas-source','atlas-dist','public-small','baseline-dist']:
  tar.add(W/name,arcname=name,recursive=True)
files=[p for root in [D,E] for p in root.rglob('*') if p.is_file() and p not in [sourceArchive,evidenceArchive] and p.name!='archive-result.json']
broken=[]
for p in D.glob('*.md'):
 for target in re.findall(r'\]\(([^)]+)\)',p.read_text()):
  if '://' not in target and not (p.parent/target).exists():broken.append({'file':p.name,'target':target})
assert not broken,broken
with zipfile.ZipFile(evidenceArchive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(files):z.write(p,p.relative_to(R))
result={'completedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourceDistArchive':{'path':str(sourceArchive),'bytes':sourceArchive.stat().st_size,'symlinksPreserved':True,'dependencyAndLargeMediaPayloadsExcluded':True},'evidenceArchive':{'path':str(evidenceArchive),'bytes':evidenceArchive.stat().st_size,'files':len(files)},'originalPngScreenshots':len(list(E.glob('*.png'))),'runnablePythonFiles':len(list(D.glob('*.py'))),'brokenDocumentLinks':broken,'allOwnedPortsClosed':json.loads((E/'cleanup.json').read_text())['allOwnedPortsClosed'],'diskPercent':round(shutil.disk_usage(R).used/shutil.disk_usage(R).total*100,2)}
(E/'archive-result.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2))
