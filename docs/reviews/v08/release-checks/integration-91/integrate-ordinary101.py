from pathlib import Path
from datetime import datetime,timezone
import json,re,subprocess,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-91';E=R/'evidence/v08/release-checks/integration-91';W=R/'.artifacts/release-integration-91'
rows=json.loads((R/'evidence/v08/ordinary-evolution-101/changed-manifest.json').read_text())
changes=[];records=[]
for row in rows:
 if not row['contentChangedFromPreimage'] or 'plain-brief-bookshop' in row['new']:continue
 if '/stillwork/' in row['new']:
  product='stillwork';dst=R/'docs/demo'/Path(row['new']).name
 else:
  product='photography';dst=R/'docs/studies/plain-brief-photography'/Path(row['new']).name
 base=R/row['preimage'];new=R/row['new'];current=dst.read_text()
 previous=W/'canonical101-before'/dst.relative_to(R);previous.parent.mkdir(parents=True,exist_ok=True)
 if previous.exists():assert previous.read_text()==current,str(previous)
 else:previous.write_text(current)
 merge=subprocess.run(['git','merge-file','-p',str(previous),str(base),str(new)],capture_output=True,text=True)
 assert merge.returncode in [0,1],merge.stderr
 text=merge.stdout
 if dst.name=='index.html':
  head=current.split('</head>',1)[0]
  for asset in ['evolution.css','demo.js' if product=='stillwork' else 'app.js']:
   head=re.sub(r'((?:href|src)=")'+re.escape(asset)+r'(?:\?[^"]*)?(")',lambda m:m[1]+asset+'?v=integration101'+m[2],head)
  text=head+'</head>'+text.split('</head>',1)[1]
 if dst.name=='sw.js':
  text=current
  for asset in ['demo.js','app.js','evolution.css']:
   text=re.sub(re.escape(asset)+r'\?[^\'\"]+',asset+'?v=integration101',text)
  cache='stillwork-canonical-43-v1' if product=='stillwork' else 'manri-canonical-9-v1'
  text,n=re.subn(r"(const CACHE\s*=\s*)['\"][^'\"]+['\"]",lambda m:m[1]+repr(cache),text,count=1)
  assert n==1,str(dst)
 assert not any(line.startswith(('<<<<<<<','=======','>>>>>>>')) for line in text.splitlines()),str(dst)
 changes.append((dst,current,text));records.append({'path':str(dst.relative_to(R)),'product':product,'before':str(previous),'base':row['preimage'],'successor':row['new'],'mergeExit':merge.returncode})
patch=[]
for dst,before,after in changes:
 assert dst.read_text()==before
 dst.write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(dst.relative_to(R)),tofile='b/'+str(dst.relative_to(R))))
(D/'ordinary101-canonical.patch').write_text(''.join(patch))
(E/'ordinary101-canonical-integration.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':records,'canonicalProducts':['Stillwork43','MANRI9'],'bookshop':'Case wrapper retained; refinement6 is the current native product.','metadata':'Existing canonical SEO head retained.','frozenSourcesUnchanged':True},ensure_ascii=False,indent=2)+'\n')
gallery=R/'docs/work/index.html';t=gallery.read_text().replace('stillwork42.jpg','stillwork43.jpg').replace('bookshop5.jpg','bookshop6.jpg').replace('manri7.jpg','manri9.jpg').replace('plain-brief-bookshop/refinement-5/','plain-brief-bookshop/refinement-6/');gallery.write_text(t)
for name,source in [('stillwork43.jpg','stillwork-after-desktop.jpg'),('bookshop6.jpg','bookshop-after-desktop.jpg'),('manri9.jpg','photography-after-desktop.jpg')]:
 shutil.copy2(R/'evidence/v08/ordinary-evolution-101'/source,R/'docs/work/assets'/name)
book=R/'docs/studies/plain-brief-bookshop/index.html';t=book.read_text().replace('refinement-5/','refinement-6/').replace('bookshop5.jpg','bookshop6.jpg');book.write_text(t)
print('CANONICAL101_INTEGRATED',len(changes))
