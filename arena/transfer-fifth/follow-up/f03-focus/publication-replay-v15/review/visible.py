from pathlib import Path
import json,sys
from collections import Counter
from PIL import Image
base=Path(sys.argv[1] if len(sys.argv)>1 else 'extended')
rows=[]
for size in (1440,390,320):
 for state in ('old','bright'):
  current=base/str(size)/'visible'
  img=Image.open(current/f'XML-{state}.png').convert('RGB')
  v=next(e for e in json.loads((current/'run.json').read_text())['events'] if e.get('n')==f'XML-{state}')
  for idx,(x1,x2) in enumerate(((12,62),(64,104),(107,143))):
   node=v['ob']['r'+str(idx+1)]
   expected=[tuple(map(int,node[key][4:-1].split(', '))) for key in ('fill','stroke')]
   pix=Counter(img.crop((x1,48,x2,82)).get_flattened_data())
   count=[pix[x] for x in expected]
   rows.append(dict(size=size,phase=state,node=idx+1,expected=expected,counts=count,ok=min(count)>0))
(base/'pixels.json').write_text(json.dumps(rows,indent=2))
print([(r['size'],r['phase'],r['node'],r['counts']) for r in rows])
