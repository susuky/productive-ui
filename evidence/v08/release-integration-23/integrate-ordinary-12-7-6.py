from pathlib import Path
from datetime import datetime, timezone
import json,re,shutil
repo=Path('/home/nvidia/ping/productive-ui')
raw=repo/'evidence/v08/release-integration-23'
candidate=repo/'docs/studies/current-input/new-product/refinement-12/app'
canonical=repo/'docs/apps/coffee-notes'
for name in ['index.html','app.js','styles.css','sw.js','mark.svg']:
    target=raw/'canonical-coffee-before'/name
    target.parent.mkdir(parents=True,exist_ok=True)
    assert not target.exists()
    shutil.copy2(canonical/name,target)
old=(canonical/'index.html').read_text()
head=old.split('</head>',1)[0]
head,count=re.subn(r'href="(?:\./)?styles\.css(?:\?[^"]*)?"','href="./styles.css?v=refinement12"',head)
assert count==1
body=(candidate/'index.html').read_text().split('</head>',1)[1]
body,count=re.subn(r'src="(?:\./)?app\.js(?:\?[^"]*)?"','src="./app.js?v=refinement12"',body)
assert count==1
(canonical/'index.html').write_text(head+'</head>'+body)
for name in ['app.js','styles.css','sw.js','mark.svg']:shutil.copy2(candidate/name,canonical/name)
p=repo/'docs/studies/current-input/index.html'
shutil.copy2(p,raw/'current-input-before.html')
text=p.read_text()
for a,b in [('new-product/refinement-11/','new-product/refinement-12/'),('plain-brief-pottery/refinement-6/','plain-brief-pottery/refinement-7/'),('plain-brief-gear/refinement-5/','plain-brief-gear/refinement-6/')]:
    text=text.replace(a,b)
p.write_text(text)
p=repo/'docs/reviews/v08/README.md'
text=p.read_text()
anchor='Ordinary and daily follow-up implementations are kept in separate candidate versions.'
new='[Coffee 12, pottery 7 and equipment 6](ordinary-cold-22-followup/implementation-report.md) add a direct first loan, a compact return dialog, an explicit course-management entry and clearer coffee-draft action. Actual matching downloads, offline work, fresh-context imports and their own source snapshots are retained. Their independent review is pending. Daily follow-up implementations are kept in separate candidate versions.'
assert anchor in text
p.write_text(text.replace(anchor,new,1))
record={'integratedAt':datetime.now(timezone.utc).isoformat(),'sourceFreeze':json.loads((repo/'docs/reviews/v08/ordinary-cold-22-followup/freeze.json').read_text())['frozenAt'],'canonicalCoffee':'refinement-12','currentPottery':'refinement-7','currentGear':'refinement-6','metadata':'Existing canonical/OG/JSONLD head retained; runtime stylesheet and script explicitly versioned','previousVerdicts':'Unchanged','newScores':'Pending independent review'}
(raw/'ordinary-integration.json').write_text(json.dumps(record,indent=2)+'\n')
print(json.dumps(record))
