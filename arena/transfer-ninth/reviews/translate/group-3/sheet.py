from PIL import Image
from pathlib import Path
import sys
a=sys.argv[1]
out=Image.new('RGB',(1490,4*655),'#989898')
for i in range(4):
 for ssize,w,x in [('1440x900',755,0),('390x640',390,765),('320x480',320,1165)]:
  file=Path('visual')/a/ssize/f'TV{i+1}.png'
  if file.is_file():
   with Image.open(file) as im:
    im.thumbnail((w,640),Image.Resampling.LANCZOS)
    out.paste(im,(x,655*i))
out.save(f'{a}.jpg',quality=90,subsampling=0)
