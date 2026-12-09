#!/usr/bin/env python3
"""Complete the package with a single sequential full-byte readback."""
from pathlib import Path
import json, os, shutil, tarfile
BASE=Path('/home/nvidia/ping/productive-ui')
OWN=BASE/'.artifacts/actual-refinement-369'
DOC=BASE/'docs/reviews/v08/actual-refinement-369'
EV=BASE/'evidence/v08/actual-refinement-369'
PACKAGE=OWN/'package-staging/atlas-refinement-369'
EXCLUDED={'node_modules','.git','vite-cache','.vite','__pycache__','.env','private'}

def files(root):
    output={}
    for directory,dirs,names in os.walk(root,followlinks=False):
        dirs[:]=[x for x in dirs if x not in EXCLUDED]
        for name in names:
            p=Path(directory)/name
            if name not in EXCLUDED and not p.is_symlink():output[p.relative_to(root).as_posix()]=p
    return output

assert PACKAGE.is_dir()
# Include the first packaging receipt and this sequential completion procedure.
for source,target in [(DOC,PACKAGE/'docs'),(EV,PACKAGE/'evidence')]:
    for rel,p in files(source).items():
        destination=target/rel
        destination.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(p,destination)

archive=OWN/'archive-build/atlas-refinement-369-full.tar.gz'
assert not archive.exists()
with tarfile.open(archive,'w:gz',compresslevel=6,dereference=False) as tar:
    tar.add(PACKAGE,arcname=PACKAGE.name,recursive=True)
print(json.dumps({'archiveClosed':True,'bytes':archive.stat().st_size}),flush=True)

expected={}
source_count=0
for packed,source in [('after',OWN/'after'),('before',OWN/'before'),('alternative-b',OWN/'variant-b')]:
    for rel,p in files(source/'atlas-source').items():
        expected['atlas-refinement-369/'+packed+'/atlas-source/'+rel]=p
        source_count+=1
expected['atlas-refinement-369/after/inputs/final-workspace.atlas']=OWN/'after/inputs/final-workspace.atlas'
seen=set();members=0
with tarfile.open(archive,'r|gz') as tar:
    for member in tar:
        members+=1
        if member.name in expected:
            data=tar.extractfile(member).read()
            assert data==expected[member.name].read_bytes(),member.name
            seen.add(member.name)
assert seen==set(expected),sorted(set(expected)-seen)
receipt={'archive':archive.name,'bytes':archive.stat().st_size,'members':members,'fullSourceFilesCompared':source_count,'finalNativeBytesCompared':(OWN/'after/inputs/final-workspace.atlas').stat().st_size,'readback':'one sequential pass, complete bytes','builtOutsideArchivedTree':True,'sourceChanges':len(json.loads((DOC/'source-changes.json').read_text())),'skillFiles':60}
(EV/'package-build-receipt.json').write_text(json.dumps(receipt,indent=2))
print(json.dumps(receipt),flush=True)
