from pathlib import Path
import json, shutil, tarfile, difflib
R=Path('/home/nvidia/ping/productive-ui')
A=R/'.artifacts/actual-refinement-349'
D=R/'docs/reviews/v08/actual-refinement-349'
E=R/'evidence/v08/actual-refinement-349'
W=A/'working';B=A/'before';F=A/'frozen'
assert not F.exists()
shutil.copytree(W,F,symlinks=True,ignore=shutil.ignore_patterns('vite-cache'))
shutil.copy2(E/'downloads/final-cold-output.atlas',F/'inputs/atlas-complete.atlas')
shutil.copy2(A/'inputs/343-complete-native.atlas',F/'inputs/atlas-before-349.atlas')
shutil.copy2(A/'controller.mjs',F/'review-tools/controller.mjs')
entry="""# Atlas candidate 349 — reviewer entry

Frozen source, built app and tools:
`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-349/frozen`

Portable archive:
`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-349/atlas-refinement-349-portable.tar.gz`

## Input

Use `inputs/atlas-complete.atlas`: 153 records, three original attachments and three unfinished drafts. The complete earlier 138-record native input is `inputs/atlas-before-349.atlas`; the original 108-record input is `inputs/atlas-original.atlas`. Original files are also in `inputs/originals/`.

## Run an owned copy

Copy the frozen directory into a reviewer-owned directory. Keep all runtime, profile, build and cache files there. Set `ATLAS_REVIEW_ROOT`, `ATLAS_REVIEW_STATE` and the assigned `ATLAS_REVIEW_PORT` to owned locations.

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node python3 "$ATLAS_REVIEW_ROOT/review-tools/launch-atlas.py" --backend-root "$ATLAS_REVIEW_ROOT/atlas-source" --dist "$ATLAS_REVIEW_ROOT/atlas-dist" --state "$ATLAS_REVIEW_STATE" --port "$ATLAS_REVIEW_PORT"
```

Open the origin in a fresh browser profile. Enter a new account name and the local sign-in code from `$ATLAS_REVIEW_STATE/access-private.json` through the product UI. Restore the complete native input from Data and settings. Its original language preference is included.

The local dependency link points to the installed, read-only `/home/nvidia/ping/training-atlas/node_modules`. The portable archive excludes dependencies. On another machine install the source lockfile into the owned copy.

The existing Chrome for Testing is 159.0.8154.6 at `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`. Optional `review-tools/controller.mjs` accepts an owned profile and `--offline`; set `REVIEW_TOOLS_NODE_MODULES=/home/nvidia/ping/productive-ui/node_modules`. Its actions and events are saved under `REVIEW_EVIDENCE_DIR`.

## Static media and build

The local copy links to the unchanged 325 static exercise-media directory. Portable use: download https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz and extract it into the candidate root. Its top-level `atlas-media/` contains all 2,658 files (1,041,328,346 uncompressed bytes). The three user attachments remain inside the native input.

The built app is ready. An optional owned rebuild is `node build.mjs`, using Vite `--configLoader native`, owned output/cache and the relative exercise-media link. See `PORTABLE.md` for setup.

This entry supplies setup and complete native input. Record findings independently.
"""
(D/'REVIEWER-START.md').write_text(entry)
(F/'REVIEWER-START.md').write_text(entry)
p=F/'PORTABLE.md';p.write_text(p.read_text().replace('338','349').replace('inputs/atlas-original.atlas','inputs/atlas-complete.atlas').replace('original 108 records, three user originals and one plan draft','complete 153 records, three user originals and three unfinished drafts'))
before=B/'atlas-source';after=W/'atlas-source'
def source_files(root):
    output={}
    for p in root.rglob('*'):
        rel=p.relative_to(root)
        if any(x in rel.parts for x in ['node_modules','.state','.git']):continue
        if p.is_file() and not p.is_symlink():output[str(rel)]=p
    return output
old=source_files(before);new=source_files(after)
changed=[k for k in sorted(old.keys()|new.keys()) if k not in old or k not in new or old[k].read_bytes()!=new[k].read_bytes()]
same=sum(k in old and k in new and old[k].read_bytes()==new[k].read_bytes() for k in old.keys()|new.keys())
patch=[]
for rel in changed:
    for label,items in [('before',old),('after',new)]:
        if rel in items:
            out=D/('source-'+label)/rel;out.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(items[rel],out)
    left=old[rel].read_text().splitlines(True) if rel in old else []
    right=new[rel].read_text().splitlines(True) if rel in new else []
    patch.extend(difflib.unified_diff(left,right,fromfile='before/'+rel,tofile='after/'+rel))
(D/'source-changes.patch').write_text(''.join(patch))
source={'before':str(before),'after':str(after),'beforeFiles':len(old),'afterFiles':len(new),'sameFullBytes':same,'changed':changed,'formalApplicationsModified':False,'buildCommand':'node build.mjs; Vite --configLoader native'}
(E/'source-comparison.json').write_text(json.dumps(source,indent=2))
archive=A/'atlas-refinement-349-portable.tar.gz'
def include(info):
    parts=Path(info.name).parts
    if any(x in parts for x in ['node_modules','atlas-media','vite-cache','.state','.git']):return None
    return info
with tarfile.open(archive,'w:gz') as out:out.add(F,arcname='atlas-refinement-349',filter=include)
with tarfile.open(archive) as tar:
    names=tar.getnames()
    assert 'atlas-refinement-349/inputs/atlas-complete.atlas' in names
    assert 'atlas-refinement-349/atlas-public-small/fonts/AlbertSans.ttf' in names
    assert not any('/node_modules/' in n or 'access-private.json' in n for n in names)
receipt={'archive':str(archive),'bytes':archive.stat().st_size,'entries':len(names),'source':source,'input':'inputs/atlas-complete.atlas','completeRecords':153,'media':3,'drafts':3,'sharedStaticMediaRelease':'actual-candidates-341'}
(E/'frozen-candidate.json').write_text(json.dumps(receipt,indent=2))
print(json.dumps(receipt,indent=2))
