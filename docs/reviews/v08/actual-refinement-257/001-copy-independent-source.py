from pathlib import Path
import shutil,json,os,fnmatch
R=Path('/home/nvidia/ping/productive-ui')
W=R/'.artifacts/actual-refinement-257';D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
for p in [W,D,E,E/'native',E/'preimages',E/'overlay']: p.mkdir(parents=True,exist_ok=True)
src=R/'.artifacts/actual-refinement-248/atlas-source';dst=W/'atlas-source'
assert not dst.exists(),'Owned source already exists; inspect rather than overwrite'
excluded=[];links=[];files=0;total=0
def skip(p):
 n=p.name
 return n in ['node_modules','dist','.git','.artifacts','.wrangler','.next','.turbo','__pycache__'] or n.startswith('.env') or n=='access-private.json' or any(n.endswith(s) for s in ['.sqlite','.sqlite-wal','.sqlite-shm','.db','.db-wal','.db-shm','.pem','.key','.log'])
def copy(a,b):
 global files,total
 if skip(a):
  excluded.append(str(a.relative_to(src)))
  if a.name=='node_modules': links.append((str(b),str(a.resolve())))
  return
 if a.is_dir():
  b.mkdir(parents=True,exist_ok=True)
  for x in sorted(a.iterdir()): copy(x,b/x.name)
 else:
  b.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(a,b);files+=1;total+=b.stat().st_size
copy(src,dst)
for dest,target in links: Path(dest).symlink_to(target,target_is_directory=True)
(W/'baseline-dist').symlink_to(R/'.artifacts/actual-refinement-248/atlas-dist',target_is_directory=True)
syms=[{'path':str(p.relative_to(dst)),'target':str(p.resolve())} for p in dst.rglob('*') if p.is_symlink()]
assert all('node_modules' in x['path'].split('/') for x in syms),syms
summary={'source':str(src),'ownedCopy':str(dst),'copiedFiles':files,'copiedBytes':total,'excluded':excluded,'dependencyLinks':syms,'baselineDist':str((W/'baseline-dist').resolve()),'sourceAndServerCodeIndependent':True,'diskPercent':round(shutil.disk_usage(R).used/shutil.disk_usage(R).total*100,2)}
(E/'source-copy-linkage.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary,indent=2))
print('instructions',[str(p.relative_to(dst)) for p in dst.rglob('AGENTS.md')])
