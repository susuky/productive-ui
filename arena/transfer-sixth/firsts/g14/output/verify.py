import json, math, subprocess, re, sys
import xml.etree.ElementTree as E
from pathlib import Path
src=Path('input/product')
out=Path('output') / sys.argv[1]
sample=json.loads((src/'sample.json').read_text())
ns='{http://www.w3.org/2000/svg}'
def verify(file, stickers):
 root=E.parse(file).getroot()
 assert root.tag==ns+'svg'
 assert root.get('width')=='210mm' and root.get('height')=='297mm' and root.get('viewBox')=='0 0 210 297'
 assert len(root)==len(stickers)
 assert not any(n.tag in {ns+'pattern',ns+'defs',ns+'polygon'} or 'stroke-dasharray' in n.attrib for n in root.iter())
 for sticker,g in zip(stickers,root):
  assert g.tag==ns+'g'
  values=list(map(float,re.findall(r'[-+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?',g.get('transform'))))
  assert values==[sticker['x'],sticker['y'],sticker['rotation'],sticker['width']/2,sticker['height']/2]
  assert float(g[0].get('width'))==sticker['width'] and float(g[0].get('height'))==sticker['height'] and g[0].get('fill')==sticker['color']
  assert [text.text for text in g.iter(ns+'text')]==list(filter(None,[sticker['text'],sticker['date']]))
  assert len(g[1])=={'prism':3,'arc':4,'bloom':9,'spark':1}[sticker['motif']]
 print(file,'A4,',len(stickers),'stickers in order. Centres, rotation, dimensions, colours, all labels and motif primitives matched. No editor marks.')
for width in [1440,390,320]:
 data=json.loads((out/f'{width}.json').read_text())
 expected=json.loads((src/'sample.json').read_text())
 expected['pages'][1]['stickers'][4].update(x=130.125,y=189.25,width=41.75,height=34.625,rotation=-17.375,text='Desk & café',date='2028-04-19')
 expected['selection']={'page':'p-spare','sticker':'staff'}
 assert expected==data
 verify(out/f'{width}.svg',expected['pages'][1]['stickers'])
if (out/'front.svg').exists():verify(out/'front.svg',sample['pages'][0]['stickers'])
for file in out.glob('*.pdf'):
 info=subprocess.check_output(['pdfinfo',str(file)]).decode()
 print(*[s for s in info.splitlines() if s.startswith(('Pages:','Page size:'))])
 assert re.search('Pages:\\s+1\\b',info)
 w,h=map(float,re.search(r'Page size:\s+([\d.]+) x ([\d.]+) pts',info).groups())
 assert abs(w*25.4/72-210)<.4 and abs(h*25.4/72-297)<.4
 labels=subprocess.check_output(['pdftotext',str(file),'-']).decode()
 print('Print text',repr(labels))
 assert all(k in labels for k in ['Welcome','Thank you','Ticket','Help desk']) and 'Paperform' not in labels
print('Readback passed')
