import json,sys
from pathlib import Path
from sheet import sheet
folder=Path(sys.argv[1])
for a in ['V31','V34','V30','V09']:
 for f in sorted(folder.glob(a+'-*.json')):
  d=json.loads(f.read_text())
  print(f.stem,*[(e.get('actual'),e.get('focus')) if e['action']=='first-input' else e['action'][:5]+str(e.get('actual','')) for e in d if e['action'] not in ['tap','keyboard','received','settled']])
  if d[-1]['action']=='error':print(d[-1]['error'][:120])
 if 'img' in sys.argv:
  for phase in ['initial','active']:
   files=[folder/f'{a}-{s}-{phase}.png' for s in ['390x844','320x568','390x640','320x480']]
   if all(f.exists() for f in files):sheet(str(folder/f'{a}-{phase}'),files)

