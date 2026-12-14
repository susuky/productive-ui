from PIL import Image
from pathlib import Path
import json
d=Path('output/extra')
for width in [1440,390,320]:
 def read(part):
  return Image.open(d / f'{width}-alternate-{part}.png').convert('RGBA')
 data=json.loads((d/f'{width}-alternate-portable.json').read_text())
 a,b,c=map(read,['initial','edited','client'])
 w,h=a.size
 split=round(w*data['comparison']['split'])
 assert c.size==b.size==a.size==(data['info']['width'],data['info']['height'])
 wrong=sum(out!=(left if i%w<split else right) for i,(left,right,out) in enumerate(zip(a.get_flattened_data(),b.get_flattened_data(),c.get_flattened_data())))
 print(width,w,h,'split',split,'mismatch count',wrong)
 assert wrong==0

