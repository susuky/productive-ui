from pathlib import Path
import json,subprocess
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/completed-reviews-386';E=R/'evidence/v08/release-checks/completed-reviews-386'
archive=R/'.artifacts/release-checks/completed-reviews-386/atlas-exercise-catalog.tar.gz'
assert archive.exists()
assets=json.loads((E/'release-assets.json').read_text())
assert not any(a['name']==archive.name for a in assets)
url='https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/'+archive.name
assets.append({'path':str(archive.relative_to(R)),'name':archive.name,'bytes':archive.stat().st_size,'url':url,'additionalPaths':[],'purpose':'First shared catalog delivery; existing original JPEG/GIF files, required by baseline symlinks.'})
(E/'release-assets.json').write_text(json.dumps(assets,indent=2)+'\n')
p=D/'PUBLIC-MATERIAL.md';s=p.read_text();anchor='- [Exact nine changed files]';assert anchor in s;s=s.replace(anchor,f'- [Shared original exercise catalog]({url}): all 1,329 JPEG and 1,329 GIF files. Extract this archive inside the extracted atlas-refinement-369 directory; its atlas-media directory resolves the baseline and overlay links. This single catalog is shared by the before/after candidates.\n'+anchor,1);s=s.replace('keep the catalog location described by the candidate\'s PORTABLE.md.','use the shared catalog download above when running on another machine.');p.write_text(s)
(E/'catalog-package-result.json').write_text(json.dumps({'exitCode':0,'path':str(archive.relative_to(R)),'bytes':archive.stat().st_size,'originalFiles':2658,'publicUrl':url},indent=2)+'\n')
print('CATALOG_RELEASE_ASSET',archive.stat().st_size)
