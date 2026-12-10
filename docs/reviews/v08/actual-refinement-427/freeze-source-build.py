from pathlib import Path
import json,zipfile,difflib,os
ROOT=Path(__file__).resolve().parents[4]
D=ROOT/'docs/reviews/v08/actual-refinement-427'
E=ROOT/'evidence/v08/actual-refinement-427'
A=ROOT/'.artifacts/actual-refinement-427'
S=A/'candidate/source';B=A/'base-419/source';T=A/'candidate/dist'
def files(root):
    found={}
    for parent,dirs,names in os.walk(root,followlinks=False):
        dirs[:]=[n for n in dirs if n not in ['node_modules','.vite-cache','.git'] and not (Path(parent)/n).is_symlink()]
        for name in names:
            p=Path(parent)/name
            if p.is_file() and not p.is_symlink():found[p.relative_to(root).as_posix()]=p
    return found
source=files(S);base=files(B);build=files(T)
changed=[];unchanged=[]
for rel in sorted(set(source)|set(base)):
    old=base[rel].read_bytes() if rel in base else None
    new=source[rel].read_bytes() if rel in source else None
    (unchanged if old==new else changed).append(rel)
patch=[]
for rel in changed:
    old=base[rel].read_text().splitlines(keepends=True) if rel in base else []
    new=source[rel].read_text().splitlines(keepends=True) if rel in source else []
    patch.append('diff --git a/'+rel+' b/'+rel+'\n')
    patch.extend(difflib.unified_diff(old,new,fromfile='a/'+rel if rel in base else '/dev/null',tofile='b/'+rel if rel in source else '/dev/null'))
    if rel in source:
        p=D/'overlay'/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(source[rel].read_bytes())
(E/'integration-vs419.patch').write_text(''.join(patch))
archives={}
for name,tree in [('candidate-source.zip',source),('candidate-build.zip',build)]:
    out=E/name
    with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for rel,p in sorted(tree.items()):z.write(p,rel)
    with zipfile.ZipFile(out) as z:
        errors=[rel for rel,p in tree.items() if z.read(rel)!=p.read_bytes()]
        extras=sorted(set(z.namelist())-set(tree))
    archives[name]={'path':out.relative_to(ROOT).as_posix(),'bytes':out.stat().st_size,'files':len(tree),'allArchivedValuesEqual':not errors and not extras,'differences':errors,'extraEntries':extras,'rootLayout':'Files are at archive root; extract into source or dist destination.'}
retained=['src/components/OutlineNavigation.tsx','src/lib/documentOutline.ts','src/daily-index.css','src/passage-map.css']
result={'base':'frozen419 source','changedFiles':changed,'changedCount':len(changed),'unchangedCount':len(unchanged),'unchangedFiles':unchanged,'baseFiles':len(base),'sourceFiles':len(source),'buildFiles':len(build),'retainedIndexAndParagraphMap':{r:r in unchanged for r in retained},'archives':archives,'patch':'evidence/v08/actual-refinement-427/integration-vs419.patch','patchBytes':(E/'integration-vs419.patch').stat().st_size,'overlay':'docs/reviews/v08/actual-refinement-427/overlay'}
(E/'source-build-freeze.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in result.items() if k!='unchangedFiles'},ensure_ascii=False))
