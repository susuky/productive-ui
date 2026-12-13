from PIL import Image
from pathlib import Path
for w,h in [(1440,900),(390,844),(320,568),(390,640),(320,480)]:
 for t in ['initial','imported','active']:
  out=Image.new('RGB',(w*4,h)) if w<500 else Image.new('RGB',(w*2,h*2))
  for n,a in enumerate(['V15','V26','V12','V34']):
   im=Image.open(f'visual/{a}-{w}x{h}-{t}.png')
   out.paste(im,(n*w,0) if w<500 else ((n%2)*w,(n//2)*h))
  out.save(f'visual/sheet-{w}x{h}-{t}.png',optimize=True)
