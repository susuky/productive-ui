# Arrange unchanged viewport screenshots side by side for inspection.
from pathlib import Path
from PIL import Image
import sys
root=Path(__file__).parent
for alias in sys.argv[1:]:
 for wh in ['1440x900','390x844','320x568','390x640','320x480']:
  w,h=map(int,wh.split('x'))
  names=['initial','modified'] if w>500 else ['initial','chapters','editor','modified','read','return']
  files=[root/'visual'/alias/f'{wh}-{s}.png' for s in names]
  if not all(f.is_file() for f in files):continue
  canvas=Image.new('RGB',((w+6)*len(names)-6,h),'#aaaaaa')
  for i,f in enumerate(files):
   with Image.open(f) as im:canvas.paste(im,((w+6)*i,0))
  dest=root/'scratch'/f'{alias}-{wh}.png'
  dest.parent.mkdir(exist_ok=True)
  canvas.save(dest)
  print(dest.name,dest.stat().st_size)
