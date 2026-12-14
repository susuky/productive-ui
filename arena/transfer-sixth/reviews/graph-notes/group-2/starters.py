from PIL import Image
from pathlib import Path
for n,a in enumerate(['Y34','Y28','Y22','Y14']):
 im=Image.new('RGB',(1838,900),'#ccc')
 for w,x,y in [(1440,0,0),(390,1448,0),(320,1448,650)]:
  src=Image.open(f'preview/{a}-{w}/start.png')
  if w==320:src=src.crop((0,0,320,250))
  im.paste(src,(x,y))
 im.save(f'{a}-native.png')
