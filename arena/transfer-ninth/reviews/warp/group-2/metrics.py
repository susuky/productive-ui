from pathlib import Path
import json,re
for d in sorted(Path("functional").glob("*/*")):
 if not d.is_dir(): continue
 print(d)
 data=json.loads((d/'ui-readback.json').read_text())
 for x in data:
  step=x['step'];t=(d/(step+'.txt')).read_text()
  if step in ("W03-setup","W07-setup"):
   if step=="W03-setup":need=[8,62,3,4,56,8]
   else:need=[8,62,2,4,56,8]
   for label,val in zip(['Sett','Cloth per piece','Pieces','Gap between pieces','Loom waste','Take-up'],need):
    l=[l for l in t.splitlines() if re.search(r'(textbox|spinbutton) "'+label,l)]
    if len(l)!=1 or ('"'+str(val)+'"') not in l[0]:print('setup',step,label,l)
  if step in ('W01','W02-wide','W02-undo','W05','W06-restored','W07-reopened','W08-import','W09-reopened','W11-Dusk','W12-reopened'):
   cat=x['input']
   if cat=='wide':expect=[30,265]
   else:
    stats=json.load(open('../../judging/reference.json'))[cat]['result'];expect=[stats['widthCm'],stats['woundPerEndCm']]
   if f'{expect[0]:g} cm' not in t or not (str(expect[1])+' cm' in t or '%.2f m'%(expect[1]/100) in t):print('dimension',step,t[:460])
 native=json.loads((d/'native-readback.json').read_text())
 f=d/"W08-semantic-before.json"
 if f.exists():print('sender before/after fields',json.loads(f.read_text())['read']==json.load(open(native['records'][0]['source'])))
 print('A4',len((d/'W10-read.txt').read_text().splitlines()),[l.strip() for l in (d/'W10-read.txt').read_text().splitlines() if '12.60' in l])

