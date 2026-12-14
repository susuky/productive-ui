from pathlib import Path
import json
R=lambda f:json.loads(Path(f).read_text())
for d in sorted(Path('core').glob('*/*x*')):
 a,s=d.parts[1:3]
 m=Path('corrections/center',a,s) if (a,s)==('Z19','320x480') else d
 r=Path('resume',a,s)
 f=R(d/'readback.json')
 b=R(m/'readback.json')
 g={x:v for x,v in b['fields'].items() if not x.startswith(('W11','W12'))}|{x:v for x,v in f['fields'].items() if x.startswith(('W11','W12'))}
 q={x:v for x,v in b['quantities'].items() if not x.startswith(('W11','W12'))}|{x:v for x,v in f['quantities'].items() if x.startswith(('W11','W12'))}
 a4=R(m/'W10-A4-reading.json')
 steps=R(Path('visual',a,s,'observed.json'))['steps']
 print(d,len(g),sum(len(v) for v in g.values()),sum(v['matches'] for v in q.values()),len(R(r/'W07-next-fields.json')['errors']), 'W02', "240" in R(m/'W02-wide.json')['body'] and '30' in R(m/'W02-wide.json')['body'] and '224' in R(m/'W02-undo.json')['body'] and '28' in R(m/'W02-undo.json')['body'],'紙面',len(a4['pages']),len(a4['lines']),all(t['matches'] for t in a4['lines']),'WV', [it['status'][0] for it in steps])

