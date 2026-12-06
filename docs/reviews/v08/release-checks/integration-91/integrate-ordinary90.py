from pathlib import Path
import json,re,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-91';E=R/'evidence/v08/release-checks/integration-91'
rows=json.loads((E/'ordinary90-merge-preparation.json').read_text());changes=[]
for row in rows:
 dst=R/row['path'];before=Path(row['before']).read_text();assert dst.read_text()==before,row['path']
 text=Path(row['merged']).read_text()
 if row['product']=='photography' and dst.name=='index.html':
  assert row['mergeExit']==1
  head=before.split('</head>')[0].replace('app.js?v=refinement7','app.js?v=refinement8').replace('evolution.css?v=84','evolution.css?v=90')
  text=head+'</head>'+text.split('</head>',1)[1]
 if dst.name=='sw.js':
  cache='stillwork-canonical-42-v1' if row['product']=='stillwork' else 'manri-canonical-8-v1'
  text,n=re.subn(r"(const CACHE\s*=\s*)['\"][^'\"]+['\"]",lambda m:m[1]+repr(cache),text,count=1)
  assert n==1,(row['path'],text[:180])
 assert not any(line.startswith(('<<<<<<<','=======','>>>>>>>')) for line in text.splitlines()),row['path']
 changes.append((dst,before,text))
patch=[];manifest=[]
for dst,before,after in changes:
 assert dst.read_text()==before
 dst.write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(dst.relative_to(R)),tofile='b/'+str(dst.relative_to(R))))
 manifest.append({'path':str(dst.relative_to(R)),'beforeBytes':len(before.encode()),'afterBytes':len(after.encode())})
(D/'ordinary90-canonical.patch').write_text(''.join(patch))
(E/'ordinary90-canonical-integration.json').write_text(json.dumps({'files':manifest,'canonicalProducts':['Stillwork42','MANRI8'],'bookshop':'Root case wrapper retained; refinement5 is its current native product.','metadata':'Existing canonical SEO head retained.','frozenSourcesUnchanged':True},ensure_ascii=False,indent=2)+'\n')
print('CANONICAL90_INTEGRATED',len(changes))
