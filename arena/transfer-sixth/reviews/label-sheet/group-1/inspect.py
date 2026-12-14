from pathlib import Path
from PIL import Image
import sys
for a in sys.argv[1:]:
 for size,wd,ht,cols in [('1440x900',960,600,2),('390x640',390,640,5),('320x480',320,480,5)]:
  files=sorted((Path('../../visual')/a/size).glob('0*.png'))
  print(a,size,len(files))
  if not files:continue
  s=Image.new('RGB',((wd+6)*cols,(ht+6)*((len(files)+cols-1)//cols)),(34,34,34))
  for i,f in enumerate(files):
   im=Image.open(f)
   if im.size!=(wd,ht):im=im.resize((wd,ht),Image.Resampling.LANCZOS)
   s.paste(im,((i%cols)*(wd+6),(i//cols)*(ht+6)))
  s.save(a+'-'+size+'.jpg',quality=92)

