import json
from pathlib import Path
d=Path(__file__).resolve().parent
def get(n):return json.loads((d/n).read_text())
opt=get('options.json')
p=get('published.json')
assert not opt['missing'] and not opt['changedExceptOrder'] and opt['atStart']==opt['newOptions']==411 and len(opt['added'])==72
assert all(i[0]=='previous options' for i in p['issues'])
for f in ('evidence.json','independent.json','final-mobile.json'):assert not get(f)['issues']
for f in ('ui.json','deep.json'):assert not get(f)['errors']
assert len(get('prepared.json'))==9 and len(get('all-pairs-ballot.json'))==54
gate={'decision':'local release gate passed','reviewed':(d/'git-start.txt').read_text(),'mobileRecheck':(d/'git-end.txt').read_text(),'resolved':['Static labels changed to ID first during review. options.json compares the 339 original entries, the 72 additions from two published cohorts and the final order of all 411 current entries.','final-mobile.json records visible IDs and the 288 px table on the 320 px phone.'],'links':len(p['uniqueLinks']),'remainingIssues':[]}
(d/'gate.json').write_text(json.dumps(gate,indent=2))
print(gate)
