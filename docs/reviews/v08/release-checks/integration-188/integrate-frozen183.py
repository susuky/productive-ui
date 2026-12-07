from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,difflib,subprocess,shutil,zipfile
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-188'
E=R/'evidence/v08/release-checks/integration-188'
W=R/'.artifacts/release-integration-188'
for p in (D,E,W):p.mkdir(parents=True,exist_ok=True)
disk=subprocess.check_output(['df','-P','/'],text=True)
assert int(disk.splitlines()[1].split()[4].strip('%'))<80
def dump(p,value):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def metadata(text):
 s=BeautifulSoup(text,'html.parser')
 return {'title':s.title.get_text(),'canonical':[x.get('href')for x in s.select('link[rel=canonical]')],'meta':[dict(x.attrs)for x in s.select('meta')],'structured':[x.get_text()for x in s.select('script[type="application/ld+json"]')]}
manifest=json.loads((R/'evidence/v08/ordinary-evolution-183/source-manifest.json').read_text())
frozen=[];records=[];changes=[]
assert not(E/'canonical-preimages').exists()
for record in manifest['sources']:
 src=R/record['source'];snapshot=R/record['postimage']
 assert src.read_bytes()==snapshot.read_bytes(),str(src)
 frozen.append({'source':record['source'],'snapshot':record['postimage'],'bytes':src.stat().st_size,'fullBytesEqual':True})
 if record['product']!='stillwork':continue
 target=R/'docs/demo'/src.name
 previous=R/'evidence/v08/release-checks/integration-181/canonical-after'/target.relative_to(R)
 before=target.read_text();assert before==previous.read_text(),'Concurrent canonical change: '+str(target)
 after=src.read_text().replace('../../../../demo/','').replace('../../../../assets/fonts/','../assets/fonts/').replace('stillwork-refinement-52-v1','stillwork-canonical-52-v1')
 if src.name in ['index.html','sw.js']:after=after.replace('demo.js?v=183','demo.js?v=188').replace('evolution.css?v=183','evolution.css?v=188')
 if src.suffix=='.css':after='\n'.join(x.rstrip()for x in after.splitlines())+'\n'
 if src.suffix=='.html':assert metadata(before)==metadata(after)
 pre=E/'canonical-preimages'/target.relative_to(R);post=E/'canonical-after'/target.relative_to(R)
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
 pre.write_text(before);post.write_text(after)
 records.append({'path':str(target.relative_to(R)),'source':str(src.relative_to(R)),'changed':before!=after,'matchesInspected181':True,'preimage':str(pre.relative_to(R)),'postimage':str(post.relative_to(R))})
 if before!=after:changes.append((target,before,after))
for target,before,after in changes:assert target.read_text()==before
patch=[]
for target,before,after in changes:
 target.write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(target.relative_to(R)),tofile='b/'+str(target.relative_to(R)),n=3))
(D/'canonical-source.patch').write_text(''.join(patch))
dump(E/'canonical-integration.json',{'at':datetime.now(timezone.utc).isoformat(),'frozen':frozen,'canonicalFiles':records,'changedCanonicalFiles':len(changes),'metadataRetained':True,'df':disk})
B=R/'docs/studies/plain-brief-bookshop';P=W/'bookshop15-portable';source=P/'source';source.mkdir(parents=True)
files=[]
for name in ['styles.css','refinement.css','catalog.js','display.woff2','FONT-LICENSE.txt','ASSETS.md']:
 src=B/'refinement-3'/name;shutil.copy2(src,source/name);files.append({'source':str(src.relative_to(R)),'member':name,'bytes':src.stat().st_size,'adapted':False})
for name in ['index.html','app.js','sw.js','evolution.css','owner-config.js']:
 src=B/'refinement-15'/name;text=src.read_text();portable=text.replace('../refinement-3/','./')
 (source/name).write_text(portable);files.append({'source':str(src.relative_to(R)),'member':name,'bytes':(source/name).stat().st_size,'adapted':portable!=text,'adaptation':'Bundle shared refinement3 dependencies at ZIP root.'})
(source/'README.txt').write_text('Page Margin / 頁邊 — refinement15\n\nUnzip the complete folder and open index.html. The app works without a server or network connection.\n\nUse 書目管理 → 資料 to export the complete workspace. Import that native JSON on another device to continue books, reservations, saved records, original covers and unfinished cart/book/record drafts.\n\nKeep all files together. Font license: FONT-LICENSE.txt. Artwork notes: ASSETS.md. Application license: LICENSE.txt.\n')
shutil.copy2(R/'LICENSE',source/'LICENSE.txt')
bundle=B/'packages/bookshop-refinement-15-offline.zip';assert not bundle.exists()
old=B/'packages/bookshop-refinement-14-offline.zip';oldbytes=old.read_bytes()
with zipfile.ZipFile(bundle,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for p in sorted(source.iterdir()):z.write(p,p.name)
run=P/'extracted';run.mkdir()
with zipfile.ZipFile(bundle)as z:z.extractall(run);members=z.namelist()
assert old.read_bytes()==oldbytes
dump(E/'bookshop15-portable/package-build.json',{'at':datetime.now(timezone.utc).isoformat(),'bundle':str(bundle.relative_to(R)),'bytes':bundle.stat().st_size,'members':members,'sourceFiles':files,'allExtractedMembersEqual':all((source/name).read_bytes()==(run/name).read_bytes()for name in members),'oldBook14ZIPPreserved':True,'oldBook14Bytes':len(oldbytes),'extractedEntry':str(run/'index.html'),'df':disk})
(D/'README.md').write_text('# Integration188 — Stillwork52 and Bookshop15\n\nIntegration is in progress. The frozen source and complete native evidence are recorded in [ordinary183](../../ordinary-evolution-183/README.md). Canonical Stillwork52 retains its existing metadata and path adaptations. Bookshop15 has a complete new local package; its first-file offline and full-corpus verification is being run before the public entry is advanced.\n\nIndependent scores remain attached to their exact reviewed versions.\n')
print(json.dumps({'changedCanonicalFiles':len(changes),'frozenFilesVerified':len(frozen),'bundleBytes':bundle.stat().st_size,'members':len(members)},ensure_ascii=False))
