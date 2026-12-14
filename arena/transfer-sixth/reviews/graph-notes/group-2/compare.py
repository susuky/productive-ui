from PIL import Image
from pathlib import Path
import json
canvas=Image.new('RGB',(1640,1696),'#c6c6c6')
for j,a in enumerate(['Y34','Y28','Y22','Y14']):
 for i,w in enumerate([1440,390,320]):
  d=Path('matched-retry')/f'{a}-{w}'
  if not d.exists():d=Path('matched')/f'{a}-{w}'
  rec=json.loads((d/'trace.json').read_text())
  print(a,w,rec.get('finished'), len([s for s in rec['steps'] if s[0]=='screenshot']), rec.get('blockedState','').split('\n')[0])
  for name in ['03-notes','05-receiver']:
   f=d/(name+'.png')
   if f.exists():
    im=Image.open(f)
    if w==1440:im=im.resize((660,412),Image.Resampling.LANCZOS)
    if w==390:im=im.resize((252,414),Image.Resampling.LANCZOS)
    if w==320:im=im.resize((275,412),Image.Resampling.LANCZOS)
    if w==1440 and name=='05-receiver' or w==390 and name=='03-notes':continue
    canvas.paste(im,((0 if w==1440 else 668 if w==390 else 928 if name=='03-notes' else 1210),j*424))
canvas.save('native-rechecks.jpg',quality=94)
