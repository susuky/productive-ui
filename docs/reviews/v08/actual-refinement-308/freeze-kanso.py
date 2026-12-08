from pathlib import Path
import tarfile,json,difflib,shutil,datetime,os
R=Path('/home/nvidia/ping/productive-ui');A=R/'.artifacts/actual-refinement-308';D=R/'docs/reviews/v08/actual-refinement-308';E=R/'evidence/v08/actual-refinement-308';S=A/'kanso/kanso-source';B=R/'.artifacts/actual-refinement-294/frozen/kanso294-source-dist.tar.gz'
paths=['src/App.tsx','src/writing-desk.css','src/components/CaptureAttachment.tsx','src/components/capture-attachment.css']
original={}
with tarfile.open(B,'r:gz') as t:
 for m in t:
  if m.isfile() and m.name.startswith('kanso-source/'):
   original[m.name[len('kanso-source/'):]]=t.extractfile(m).read()
changed=[];missing=[]
for p,b in original.items():
 f=S/p
 if not f.exists():missing.append(p)
 elif f.read_bytes()!=b:changed.append(p)
new=[]
for p in S.rglob('*'):
 if p.is_file() and not p.is_symlink() and p.relative_to(S).as_posix() not in original:new.append(p.relative_to(S).as_posix())
scope={'baselineArchive':str(B),'candidateRoot':str(S),'originalSourceFilesCompared':len(original),'changed':changed,'missing':missing,'new':new,'method':'Direct original and candidate bytes; no new digest or checksum.'}
(E/'kanso-final-source-scope.json').write_text(json.dumps(scope,indent=2))
assert set(changed+new)==set(paths),(changed,new)
patch=[];files=[]
for p in paths:
 f=S/p;b=f.read_bytes();dest=D/'source/kanso/after'/p;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(b)
 old=original.get(p,b'');before=D/'source/kanso/before'/p
 if p in original:before.parent.mkdir(parents=True,exist_ok=True);before.write_bytes(old)
 patch.extend(difflib.unified_diff(old.decode().splitlines(True),b.decode().splitlines(True),fromfile='a/'+p if p in original else '/dev/null',tofile='b/'+p))
 files.append({'path':p,'change':'modified' if p in original else 'added','frozen':str(dest),'bytes':len(b)})
(D/'kanso-source-changes.patch').write_text(''.join(patch))
archive=A/'frozen/kanso308-source-dist.tar.gz';archive.parent.mkdir(exist_ok=True)
def filt(t):
 return None if any(x in t.name.split('/') for x in ['node_modules','.git']) else t
with tarfile.open(archive,'w:gz',compresslevel=6) as t:
 t.add(S,arcname='kanso-source',filter=filt)
 t.add(A/'kanso/kanso-candidate-dist',arcname='kanso-dist',filter=filt)
 t.add(A/'kanso/review-tools',arcname='review-tools',filter=filt)
 t.add(A/'kanso/vite-owned.config.mts',arcname='vite-owned.config.mts')
meta={'sealedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourceRoot':str(S),'distRoot':str(A/'kanso/kanso-candidate-dist'),'baselineArchive':str(B),'changedFiles':files,'scopeComparison':str(E/'kanso-final-source-scope.json'),'patch':str(D/'kanso-source-changes.patch'),'archive':{'path':str(archive),'bytes':archive.stat().st_size},'build':{'name':'build-five','processId':'422c111b9614470ea3a9b17cbe2d56dd','exitCode':0,'log':str(E/'kanso-build-five.log'),'command':'node node_modules/vite/bin/vite.js build --config ../vite-owned.config.mts --configLoader native','cwd':str(S),'node':'/home/nvidia/.nvm/versions/node/v24.15.0/bin/node','TMPDIR':str(A/'tmp')},'typecheck':{'sameProcess':True,'command':'node node_modules/typescript/bin/tsc --noEmit','exitCode':0,'log':str(E/'kanso-typecheck-five.log')},'dependencies':'Existing installed dependency symlink is read only launch setup, excluded from archive. Only listed four source files changed.'}
(D/'KANSO-SOURCE-FREEZE.json').write_text(json.dumps(meta,indent=2));print(json.dumps({'archive':meta['archive'],'sourceFiles':len(original),'changed':changed,'new':new,'missing':missing}))
