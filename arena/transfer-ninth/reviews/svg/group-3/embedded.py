from PIL import Image, ImageDraw
from pathlib import Path
import sys
for a in sys.argv[1:]:
 out=Image.new('RGB',(3*812,1420),'#8593a0');draw=ImageDraw.Draw(out)
 for i,sz in enumerate(('1440x900','390x640','320x480')):
  d=Path('functional')/a/sz/'S05-extended'
  for w in [280,800]:
   im=Image.open(d/('document-'+str(w)+('-desktop' if i else '')+'.png'))
   if i==0:
    h=Image.open(Path('functional')/a/'390x640'/'S05-extended'/('document-'+str(w)+'-desktop.png')).height
    im=im.crop((8,8,8+w,8+h))
   x=i*812+(812-w)//2;y=36 if w==280 else 403
   out.paste(im,(x,y))
  draw.text((i*812+340,8),a+' / '+sz,fill='white')
 out.save(a+'-embed.png')

