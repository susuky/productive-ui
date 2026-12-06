"""Add the observed repair-intake vocabulary to the existing civic direction."""
from pathlib import Path
import json,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/skill-evolution-114';E=R/'evidence/v08/skill-evolution-114'
rel=Path('skills/productive-ui/data/design-catalog.json')
before=(R/rel).read_text();p=E/'before'/rel;p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists();p.write_text(before)
data=json.loads(before);entry=next(x for x in data['entries'] if x['id']=='cobalt-civic')
terms=['community repair','repair','intake','volunteer','queue','handoff','社區維修站','維修站','社區服務','志工','收件','交班','維修']
entry['keywords']+= [x for x in terms if x not in entry['keywords']]
entry['use_when']+=' For community repair intake and volunteer queues, keep urgency, item identity, ownership and the editable handoff note within the working surface.'
after=json.dumps(data,ensure_ascii=False,indent=2)+'\n';(E/'after'/rel).write_text(after)
script=Path('skills/productive-ui/scripts/design-catalog.py')
patch=[]
for path in [script,rel]:
 b=(E/'before'/path).read_text();a=(E/'after'/path).read_text()
 patch.extend(difflib.unified_diff(b.splitlines(True),a.splitlines(True),fromfile='a/'+str(path),tofile='b/'+str(path)))
(D/'source.patch').write_text(''.join(patch))
(E/'source-record.json').write_text(json.dumps({'files':[{'source':str(path),'before':str((E/'before'/path).relative_to(R)),'after':str((E/'after'/path).relative_to(R))} for path in [script,rel]],'shippingChanged':False,'observedQueries':['react keyboard form --kind stack --version 19','社區維修站 今日收件 志工 優先處理 交班備註']},ensure_ascii=False,indent=2)+'\n')
print('REPAIR_INTAKE114_STAGED',flush=True)
