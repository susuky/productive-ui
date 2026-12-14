from PIL import Image
from pathlib import Path
from readback import v,load
for a in v['actualOrder']:
 out=Image.new('RGB',(1430,1940),'#bbbbbb')
 for i in range(3):
  for size,w,x in [('1440x900',700,0),('390x640',390,710),('320x480',320,1110)]:
   image=Path('core')/a/size/f'T12-before-{i+1}.png'
   if image.is_file():
    with Image.open(image) as im:
     im.thumbnail((w,640),Image.Resampling.LANCZOS)
     out.paste(im,(x,650*i))
 if image.is_file() and not Path(f'{a}-T12.jpg').is_file():out.save(f'{a}-T12.jpg',quality=88,subsampling=0)
