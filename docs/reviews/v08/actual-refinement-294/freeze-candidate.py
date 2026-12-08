from pathlib import Path
import tarfile,json,shutil,datetime
R=Path('/home/nvidia/ping/productive-ui');A=R/'.artifacts/actual-refinement-294';E=R/'evidence/v08/actual-refinement-294';D=R/'docs/reviews/v08/actual-refinement-294'
F=A/'frozen';F.mkdir(exist_ok=True)
usage=shutil.disk_usage(R);assert usage.used/usage.total<.80
receipts=[]
for app in ['atlas','kanso']:
 out=F/(app+'294-source-dist.tar.gz')
 assert not out.exists(),str(out)
 def source_filter(info):
  parts=Path(info.name).parts
  if 'node_modules' in parts or '.git' in parts or '__pycache__' in parts:return None
  if info.name=='atlas-source/apps/web/public/exercise-media':return None
  return info
 with tarfile.open(out,'w:gz',compresslevel=4,dereference=False) as t:
  t.add(A/(app+'-source'),arcname=app+'-source',filter=source_filter)
  if app=='atlas':
   info=tarfile.TarInfo('atlas-source/apps/web/public/exercise-media');info.type=tarfile.SYMTYPE;info.linkname='../../../../atlas-dist/exercise-media';info.mode=0o777;t.addfile(info)
  t.dereference=True;t.add(A/(app+'-dist'),arcname=app+'-dist');t.dereference=False
  t.add(A/'review-tools',arcname='review-tools')
  for name in ['build-private.py',app+'-vite-native.config.ts',app+'-candidate.patch']:
   t.add(D/name,arcname='review-tools/'+name)
 with tarfile.open(out) as t:
  members=t.getmembers();receipt={'app':app,'archive':str(out.relative_to(R)),'archiveBytes':out.stat().st_size,'members':len(members),'sourceFiles':sum(x.isfile() and x.name.startswith(app+'-source/') for x in members),'distFiles':sum(x.isfile() and x.name.startswith(app+'-dist/') for x in members),'mediaFiles':sum(x.isfile() and '/exercise-media/' in x.name for x in members)}
 out.chmod(0o444);receipts.append(receipt);print(json.dumps(receipt),flush=True)
(E/'frozen-candidate-receipts.json').write_text(json.dumps({'createdAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'diskUsedFraction':usage.used/usage.total,'archives':receipts},indent=2))
