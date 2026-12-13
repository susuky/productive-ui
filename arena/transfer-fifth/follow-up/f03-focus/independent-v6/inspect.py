from pathlib import Path
import json,sys
for pat in sys.argv[1:]:
 for p in sorted(Path('records').glob(pat+'/steps.jsonl')):
  print(p.parent)
  for d in map(json.loads,p.read_text().splitlines()):
   f=d['focus'];field=d['cls' if f=='elem_class' else 'id']
   print(d['label'],d['scroll'],d.get('start',[''])[0],f,field['value'],field['box'][0],field['hit'],str(field['caret']),d['sel'],d['depth'],d['order'],[s['text'] for s in d['shapes'] if s['tag']=='text'])
