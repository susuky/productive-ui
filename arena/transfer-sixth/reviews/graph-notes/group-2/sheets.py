from PIL import Image
from pathlib import Path
for a in ['Y34','Y28','Y22','Y14']:
 for part, sizes in [('a',['1440x900']),('b',['390x640','320x480'])]:
  ims=[]
  for s in sizes:
   for f in sorted((Path('../../visual')/a/s).glob('*.png')):
    im=Image.open(f)
    if part=='a':im=im.resize((864,540),Image.Resampling.LANCZOS)
    ims.append(im)
  if part=='a':
   canvas=Image.new('RGB',(1734,1632),'#bbb')
   for i,im in enumerate(ims):canvas.paste(im,((i%2)*870,(i//2)*546))
  else:
   canvas=Image.new('RGB',(1974,1126),'#bbb')
   for i,im in enumerate(ims):canvas.paste(im,((i%5)*396,(i//5)*646))
  canvas.save(a+part+'.png')
