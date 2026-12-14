import json,sys
from PIL import Image
from pathlib import Path
here=Path(__file__).resolve().parent
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parents[1]
vis=root/'host-visual'
p=json.loads((vis/'group-1.json').read_text())['products']
for mode in range(6):
 for kind in ('desk','phones'):
  w,h=(920,575) if kind=='desk' else (390,640)
  out=Image.new('RGB',(w*2 if kind=='desk' else w*4,h*2 if kind=='desk' else h+480),'#d1d5d6')
  for j,item in enumerate(p):
   for v in item['viewports']:
    x,y=map(int,v['size'].split('x'))
    if (x>500)!=(kind=='desk'):continue
    f=vis/v['steps'][mode-1]['screenshot'] if mode else here/'first-look'/f"{item['alias']}-{x}.png"
    im=Image.open(f).convert('RGB')
    if kind=='desk':
     out.paste(im.resize((w,h),Image.Resampling.LANCZOS),((j%2)*w,(j//2)*h))
    else: out.paste(im,(j*w+(w-x)//2,0 if x==390 else 640))
  out.save(here/'first-look'/f'{kind}-{mode}.jpg',quality=92,subsampling=0)
