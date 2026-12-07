from pathlib import Path
from datetime import datetime,timezone
import json,re,shutil,zipfile,difflib,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-188'
E=R/'evidence/v08/release-checks/integration-188'
W=R/'.artifacts/release-integration-188'
B=R/'docs/studies/plain-brief-bookshop'
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
def dump(p,value):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
afterdir=B/'refinement-16';assert not afterdir.exists();afterdir.mkdir()
records=[];patch=[]
for name in ['index.html','app.js','sw.js','evolution.css','owner-config.js']:
 src=B/'refinement-15'/name
 frozen=R/'evidence/v08/ordinary-evolution-183/source-after/bookshop'/name
 assert src.read_bytes()==frozen.read_bytes()
 before=src.read_text();after=before
 if name=='app.js':
  after,count=re.subn(r'(<textarea[^>]*>)',lambda m:m.group(1)+chr(92)+'n',before)
  assert count==6,count
  comment='// HTML consumes the first LF after a textarea start tag; the explicit separator preserves authored leading line breaks.\n'
  after=after.replace('const esc =',comment+'const esc =',1)
 if name=='sw.js':after=after.replace('yebian-refinement-15-v4','yebian-refinement-16-v1');assert after!=before
 target=afterdir/name;target.write_text(after)
 pre=E/'book16-source-before'/name;post=E/'book16-source-after'/name
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before);post.write_text(after)
 records.append({'source':str(src.relative_to(R)),'target':str(target.relative_to(R)),'beforeBytes':src.stat().st_size,'afterBytes':target.stat().st_size,'changed':before!=after,'frozen15FullBytesRetained':src.read_text()==before})
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(src.relative_to(R)),tofile='b/'+str(target.relative_to(R)),n=3))
(D/'bookshop16-leading-lines.patch').write_text(''.join(patch))
dump(E/'bookshop16-source.json',{'at':datetime.now(timezone.utc).isoformat(),'files':records,'textareaOpenings':6,'finding':'Native imported pending cart notes retain two initial LF characters; HTML textarea parsing in15 displayed one.16 inserts the consumed markup separator before the unchanged escaped value.','source':'https://html.spec.whatwg.org/multipage/parsing.html#parsing-main-inbody','df':disk})
P=W/'bookshop16-portable';source=P/'source';source.mkdir(parents=True);files=[]
for name in ['styles.css','refinement.css','catalog.js','display.woff2','FONT-LICENSE.txt','ASSETS.md']:
 src=B/'refinement-3'/name;shutil.copy2(src,source/name);files.append({'source':str(src.relative_to(R)),'member':name,'bytes':src.stat().st_size,'adapted':False})
for name in ['index.html','app.js','sw.js','evolution.css','owner-config.js']:
 src=afterdir/name;text=src.read_text();portable=text.replace('../refinement-3/','./');(source/name).write_text(portable)
 files.append({'source':str(src.relative_to(R)),'member':name,'bytes':(source/name).stat().st_size,'adapted':portable!=text})
oldreadme=(W/'bookshop15-portable/source/README.txt').read_text()
(source/'README.txt').write_text(oldreadme.replace('refinement15','refinement16'))
shutil.copy2(R/'LICENSE',source/'LICENSE.txt')
bundle=B/'packages/bookshop-refinement-16-offline.zip';assert not bundle.exists()
preserved={n:(B/('packages/bookshop-refinement-'+str(n)+'-offline.zip')).read_bytes()for n in [14,15]}
with zipfile.ZipFile(bundle,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for p in sorted(source.iterdir()):z.write(p,p.name)
run=P/'extracted';run.mkdir()
with zipfile.ZipFile(bundle)as z:z.extractall(run);members=z.namelist()
assert all((B/('packages/bookshop-refinement-'+str(n)+'-offline.zip')).read_bytes()==raw for n,raw in preserved.items())
dump(E/'bookshop16-portable/package-build.json',{'at':datetime.now(timezone.utc).isoformat(),'bundle':str(bundle.relative_to(R)),'bytes':bundle.stat().st_size,'members':members,'sourceFiles':files,'allExtractedMembersEqual':all((source/name).read_bytes()==(run/name).read_bytes()for name in members),'oldBook14And15ZIPsPreserved':True,'extractedEntry':str(run/'index.html')})
original=(D/'verify-bookshop15-portable.py').read_text()
verifier=D/'verify-bookshop16-portable.py';assert not verifier.exists()
verifier.write_text(original.replace('bookshop15-portable','bookshop16-portable').replace("'refinement15'","'refinement16'"))
checks=[]
for p in [afterdir/'app.js',afterdir/'sw.js']:
 r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True);checks.append({'path':str(p.relative_to(R)),'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr});assert r.returncode==0
dump(E/'bookshop16-syntax.json',checks)
print(json.dumps({'changedSourceFiles':sum(x['changed']for x in records),'textareaOpenings':6,'zipBytes':bundle.stat().st_size,'members':len(members),'syntaxPassed':True}))
