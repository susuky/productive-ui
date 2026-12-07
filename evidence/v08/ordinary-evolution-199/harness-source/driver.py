import sys, json, traceback, time, os
from pathlib import Path
ROOT=Path('/home/nvidia/ping/productive-ui')
W=ROOT/'.artifacts/ordinary-evolution-199'
E=ROOT/'evidence/v08/ordinary-evolution-199'
D=ROOT/'docs/reviews/v08/ordinary-evolution-199'
for p in (W,E,D): p.mkdir(parents=True,exist_ok=True)
print('DRIVER_READY',os.getpid(),flush=True)
for line in sys.stdin:
 try:
  item=json.loads(line)
  with (E/'driver-events.jsonl').open('a') as f: f.write(json.dumps(item,ensure_ascii=False)+'\n')
  print('BEGIN',item.get('id'),flush=True)
  exec(compile(item['code'],'<ordinary-evolution-199>','exec'),globals(),globals())
  print('END',item.get('id'),flush=True)
 except Exception:
  failure=traceback.format_exc()
  print(failure,flush=True)
  with (E/'driver-failures.log').open('a') as f: f.write(failure+'\n')
