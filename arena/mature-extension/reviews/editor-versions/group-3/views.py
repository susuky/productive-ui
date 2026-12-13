from pathlib import Path
from PIL import Image
products=['X07','X09','X05','X02']
for step in ['select','A-restored','A-undo','phone-first-input','phone-name','phone-saved','A-scrolled','return/return-received-first']:
 files=[Path('flow',n,'320x480',step+'.png') for n in products]
 if step.startswith('return'): continue
 sheet=Image.new('RGB',(1304,480),'gray')
 for i,p in enumerate(files):
  if p.exists():sheet.paste(Image.open(p),(328*i,0))
 sheet.save('flow/'+step+'.png')
for step in ['reading-once','night-once','night-return','spell-once','spell-return','open','from-share/opened']:
 sheet=Image.new('RGB',(1440,2270),'gray')
 for i,n in enumerate(['original/app']+products):
  file=Path('upstream',n,'1440x900',step+'.png')
  if file.exists(): sheet.paste(Image.open(file).resize((720,450)),((i%2)*720,(i//2)*455))
 sheet.crop((0,0,1440,1360)).save('upstream/'+step.split('/')[-1]+'.png')
