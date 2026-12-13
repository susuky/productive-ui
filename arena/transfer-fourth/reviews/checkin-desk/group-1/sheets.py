import sys,os
from PIL import Image
from pathlib import Path
folder=sys.argv[1]
tags=sys.argv[2:]
for a in ('V14','V03','V25','V27'):
 for tag in tags:
  paths=[Path(folder)/a/d/(tag+'.png') for d in ('1440x900','390x844','320x568','390x640','320x480')]
  if not all(f.exists() for f in paths[1:]):continue
  desktop=paths[0].exists()
  img=Image.new('RGB',(1450,1758 if desktop else 848),'#797E88')
  if desktop:img.paste(Image.open(paths[0]),(5,3))
  x=2
  for w in paths[1:]:
   m=Image.open(w)
   img.paste(m,(x,910 if desktop else 2))
   x+=m.width+8
  os.makedirs('sheets',exist_ok=True)
  img.save('sheets/'+folder+'-'+a+'-'+tag+'.png')

