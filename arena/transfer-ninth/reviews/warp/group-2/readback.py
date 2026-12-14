import json,sys
from pathlib import Path
from datetime import datetime,timezone
ref=json.load(open('../../judging/reference.json'))
def flat(x,prefix=''):
 if type(x)==dict:
  for k,v in x.items(): yield from flat(v,prefix+'.'+k if prefix else k)
 elif type(x)==list:
  yield prefix+'.length',len(x)
  for i,v in enumerate(x):yield from flat(v,prefix+'['+str(i)+']')
 else:yield prefix,x
for a in sys.argv[1:]:
 for d in sorted(Path('functional',a).glob('*x*')):
  observations=[]
  for label in ('edited','received','Steps'):
   for file in d.glob(label+'/*'):
    doc=json.loads(file.read_text())
    actual=dict(flat(doc));expected=dict(flat(ref[label]['card']))
    fields=[dict(field=k,expected=v,actual=actual.get(k),same=v==actual.get(k) and type(v)==type(actual.get(k))) for k,v in expected.items()]
    observations.append(dict(source=str(file),record=label,fields=fields,difference=[i for i in fields if not i['same']],additional={k:v for k,v in actual.items() if k not in expected}))
  data=dict(readAt=datetime.now(timezone.utc).isoformat(),records=observations)
  (d/'native-readback.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
  print(str(d),[(x['record'],len(x['fields']),x['difference']) for x in observations])

