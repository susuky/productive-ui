from PIL import Image
from pathlib import Path
import json
root=Path('views')
for prod in next(g for g in json.load(open('../../../comparison.json'))['groups'] if g['group']==1)['entries']:
 a=prod['alias']
 for typ,sizes in [('desktop',[(1440,900)]),('phones',[(390,844),(320,568),(390,640),(320,480)])]:
  w,h=sum(d[0]+4 for d in sizes),max(d[1] for d in sizes)
  if not all((root/f'{a}-{i}x{j}-edited.png').is_file() for i,j in sizes):continue
  panel=Image.new('RGB',(w,2*h+4),'#303038')
  for idx,stage in enumerate(['initial','edited']):
   x=0
   for i,j in sizes:
    im=Image.open(root/f'{a}-{i}x{j}-{stage}.png')
    panel.paste(im,(x,(h+4)*idx))
    x+=i+4
  panel.save(root/f'{a}-{typ}.png',optimize=True)
