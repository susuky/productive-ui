from PIL import Image
from pathlib import Path
import sys
folder=Path(sys.argv[1])
for case in sys.argv[2:]:
 for alias in ['V04','V32','V35','V30']:
  files= [folder/(alias+'-'+sz+'-'+case+'.png') for sz in ('1440x900','390x844','320x568','390x640','320x480')]
  hasdesktop=files[0].exists() or folder.name=='visual'
  board=Image.new('RGB',(1444,1758 if hasdesktop else 844),'#999999')
  x=0
  for i,f in enumerate(files):
   if not f.exists() and folder.name=='visual': f=Path('retry')/f.name
   if not f.exists() and folder.name=='visual': f=Path('retry2')/f.name
   if not f.exists():continue
   img=Image.open(f)
   if i==0:board.paste(img,(0,0))
   else:board.paste(img,(x,914 if hasdesktop else 0));x+=img.width+8
  board.save(folder/(alias+'-'+case+'-sheet.png'))

