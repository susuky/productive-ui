from pathlib import Path
import json,sys
D=Path(sys.argv[1])
for alias in ['Y29','Y23','Y12','Y03']:
 for w in ['1440','390','320']:
  r=D/alias/w
  data=[]
  for side in ['source','receiver']:
   f=r/side/'events.json'
   if f.exists():
    z=json.loads(f.read_text());assert not z['errors'],z['errors']
    for e in z['events']:
     if 'sheet' in e and e['sheet']:
      v=e['viewport']
      data.append([e['action'][:2],round(e['sheet']['width'],1),v['innerWidth'],v['innerHeight'],v['visualViewport']['scale'],v['scrollX'],[s.split('|')[-1] for s in e['controls'] if s.startswith('input') and 'file' not in s][:5]])
  print(alias,w,data)
