from pathlib import Path
import json,zipfile,shutil,subprocess,datetime
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/studies/plain-brief-bookshop';E=R/'evidence/v08/release-checks/integration-181/bookshop14-portable';W=R/'.artifacts/release-integration-181/bookshop14-portable'
E.mkdir(parents=True,exist_ok=True);W.mkdir(parents=True,exist_ok=True)
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
source=W/'source';source.mkdir();records=[]
for name in ['styles.css','refinement.css','catalog.js','display.woff2','FONT-LICENSE.txt','ASSETS.md']:
 src=D/'refinement-3'/name;shutil.copy2(src,source/name);records.append({'source':str(src.relative_to(R)),'member':name,'bytes':src.stat().st_size,'adapted':False})
for name in ['index.html','app.js','sw.js','evolution.css','owner-config.js']:
 src=D/'refinement-14'/name;text=src.read_text();portable=text.replace('../refinement-3/','./');(source/name).write_text(portable);records.append({'source':str(src.relative_to(R)),'member':name,'bytes':(source/name).stat().st_size,'adapted':portable!=text,'adaptation':'Bundle shared refinement3 dependencies at ZIP root.'})
(source/'README.txt').write_text('Page Margin / 頁邊 — refinement14\n\nUnzip the complete folder and open index.html. The app works without a server or network connection.\n\nUse 書目管理 → 資料 to export the complete workspace. Import that native JSON on another device to continue books, reservations, saved records and unfinished cart/book/record drafts.\n\nKeep all files together. Font license: FONT-LICENSE.txt. Artwork notes: ASSETS.md. Application license: LICENSE.txt.\n')
shutil.copy2(R/'LICENSE',source/'LICENSE.txt')
bundle=D/'packages/bookshop-refinement-14-offline.zip';assert not bundle.exists()
old=D/'packages/bookshop-refinement-13-offline.zip';oldbytes=old.read_bytes()
with zipfile.ZipFile(bundle,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for p in sorted(source.iterdir()):z.write(p,p.name)
run=W/'extracted';run.mkdir()
with zipfile.ZipFile(bundle)as z:z.extractall(run);members=z.namelist()
assert old.read_bytes()==oldbytes
record={'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'bundle':str(bundle.relative_to(R)),'bytes':bundle.stat().st_size,'members':members,'sourceFiles':records,'allExtractedMembersEqual':all((source/name).read_bytes()==(run/name).read_bytes()for name in members),'oldBook13ZIPPreserved':True,'oldBook13Bytes':len(oldbytes),'extractedEntry':str(run/'index.html'),'df':disk}
(E/'package-build.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(record,ensure_ascii=False))
