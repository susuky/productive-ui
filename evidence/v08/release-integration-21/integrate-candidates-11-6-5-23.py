from pathlib import Path
from datetime import datetime,timezone
import json,re,shutil
ROOT=Path('/home/nvidia/ping/productive-ui')
RAW=ROOT/'evidence/v08/release-integration-21'
manifest=json.loads((ROOT/'docs/reviews/v08/ordinary-cold-21-followup/staging-manifest.json').read_text())
copied=[]
for item in manifest['H23Integration']:
    source=ROOT/item['source'];target=ROOT/item['target']
    if item['operation']=='replace':
        before=ROOT/item['source'].replace('/source-after/','/source-before/')
        assert target.read_bytes()==before.read_bytes(),item['target']
    else:assert not target.exists(),item['target']
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(source,target)
    copied.append(item['target'])
coffee=ROOT/'docs/studies/current-input/new-product/refinement-11/app'
canonical=ROOT/'docs/apps/coffee-notes'
head=(canonical/'index.html').read_text().split('</head>',1)[0].replace('refinement10','refinement11')
body=(coffee/'index.html').read_text().split('</head>',1)[1].replace('src="./app.js"','src="./app.js?v=refinement11"')
(canonical/'index.html').write_text(head+'</head>'+body)
for name in ['app.js','styles.css','sw.js','mark.svg']:shutil.copyfile(coffee/name,canonical/name)
p=ROOT/'docs/studies/current-input/index.html';s=p.read_text()
for old,new in [('new-product/refinement-10/','new-product/refinement-11/'),('plain-brief-pottery/refinement-5/','plain-brief-pottery/refinement-6/'),('plain-brief-gear/refinement-4/','plain-brief-gear/refinement-5/')]:s=s.replace(old,new)
p.write_text(s)
p=ROOT/'docs/reviews/v08/README.md';s=p.read_text()
old='[Pottery refinement 6](../../studies/plain-brief-pottery/refinement-6/README.md) and [HOME22](release-checks/home-22/README.md) have separate source snapshots and matched operated evidence.'
new='[Coffee refinement 11](../../studies/current-input/new-product/refinement-11/README.md), [pottery refinement 6](../../studies/plain-brief-pottery/refinement-6/README.md), [equipment refinement 5](../../studies/plain-brief-gear/refinement-5/README.md) and [HOME23](release-checks/home-23/README.md) have separate source snapshots and matched operated evidence.'
assert old in s;p.write_text(s.replace(old,new,1))
record={'integratedAt':datetime.now(timezone.utc).isoformat(),'sourceFreeze':manifest['frozenAt'],'H23':copied,'canonicalCoffee':'refinement-11','currentPottery':'refinement-6','currentGear':'refinement-5','historicalReviewVersionsUnchanged':True}
(RAW/'integrated-candidates-11-6-5-23.json').write_text(json.dumps(record,indent=2)+'\n')
print('CANDIDATES_INTEGRATED',json.dumps(record))
