from pathlib import Path
from PIL import Image
import json
for a in ['Y29','Y23','Y12','Y03']:
 base=Path('../../visual')/a
 for w,h in [(1440,900),(390,640),(320,480)]:
  r=base/f'{w}x{h}'
  j=json.loads((r/'observed.json').read_text())
  print(a,w,j['events'],j.get('error'),{(s['viewport']['innerWidth'],s['viewport']['innerHeight'],s['viewport']['visualViewport']['scale']) for s in j['states']})
  canvas=Image.new('RGB',(1808,1710) if w==1440 else (w*5+4*8,h),(90,95,102))
  for i,s in enumerate(sorted(r.glob('*.png'))):
   im=Image.open(s)
   if w==1440: canvas.paste(im.resize((900,562),Image.Resampling.LANCZOS),((i%2)*908 if i!=4 else 454,int(i/2)*570))
   else: canvas.paste(im,(i*(w+8),0))
  canvas.save(f'{a}-{w}.png')
