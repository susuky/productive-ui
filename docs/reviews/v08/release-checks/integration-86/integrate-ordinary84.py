from pathlib import Path
import json,difflib
R=Path('/home/nvidia/ping/productive-ui')
W=R/'.artifacts/release-integration-86/ordinary84'
D=R/'docs/reviews/v08/release-checks/integration-86'
E=R/'evidence/v08/release-checks/integration-86'
rows=json.loads((E/'ordinary84-merge-preparation.json').read_text())
if isinstance(rows,dict): rows=rows['files']
changes=[]
for row in rows:
    dst=R/row['path']; before=Path(row['before']).read_bytes()
    assert dst.read_bytes()==before,row['path']+' changed since preparation'
    text=Path(row['merged']).read_text()
    if row['product']=='photography' and dst.name=='index.html':
        # The sole conflict is the complete head. Keep canonical SEO metadata,
        # apply the reviewed app version and stylesheet, retain the merged body.
        head=before.decode().split('</head>')[0]
        head=head.replace('app.js?v=refinement6b','app.js?v=refinement7')
        text=head+'\n<link rel="stylesheet" href="evolution.css?v=84">\n</head>'+text.split('</head>',1)[1]
    if row['product']=='stillwork':
        text=text.replace('../../refinement-40/demo/','').replace('../../refinement-40/assets/','../assets/')
    else:
        text=text.replace('../refinement-6/','')
    assert not any(mark in text for mark in ('<<<<<<<','=======','>>>>>>>')),row['path']
    changes.append((dst,before,text.encode()))
for prod,base,cand,files in (
    ('stillwork','docs/demo','docs/studies/stillwork/refinement-41/demo',['evolution.css']),
    ('photography','docs/studies/plain-brief-photography','docs/studies/plain-brief-photography/refinement-7',
      ['evolution.css','assets/ATTRIBUTION.json','assets/TAINAN-SOURCES.json','assets/tainan-alley.jpg','assets/tainan-shennong.jpg'])):
    for rel in files:
        dst=R/base/rel; src=R/cand/rel
        before=dst.read_bytes() if dst.exists() else None
        bak=W/prod/'before'/rel
        if before is not None and not bak.exists():
            bak.parent.mkdir(parents=True,exist_ok=True);bak.write_bytes(before)
        changes.append((dst,before,src.read_bytes()))
patch=[];manifest=[]
for dst,before,after in changes:
    assert (dst.read_bytes() if dst.exists() else None)==before,str(dst)
    dst.parent.mkdir(parents=True,exist_ok=True);dst.write_bytes(after)
    if dst.suffix not in ('.jpg','.png'):
        patch.extend(difflib.unified_diff((before or b'').decode().splitlines(True),after.decode().splitlines(True),
            fromfile='a/'+str(dst.relative_to(R)),tofile='b/'+str(dst.relative_to(R))))
    manifest.append({'path':str(dst.relative_to(R)),'existed':before is not None,'before_bytes':len(before or b''),'after_bytes':len(after)})
(D/'ordinary84-canonical.patch').write_text(''.join(patch))
(E/'ordinary84-canonical-integration.json').write_text(json.dumps({'files':manifest,'preserved':'Canonical metadata and concurrent source; frozen refinement41/4/7 unchanged.'},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'integrated':len(changes),'canonical':['docs/demo/','docs/studies/plain-brief-photography/']},ensure_ascii=False))
