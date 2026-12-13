from PIL import Image
from pathlib import Path
from sys import argv
for name in ['X07','X09','X05','X02']:
 sizes=['1440x900','390x844','320x568','390x640','320x480']
 for step in argv[1:]:
  images=[]
  for size in sizes:
   p=Path("visual",name,size,"open" if step=="initial" else "transfer")
   im=Image.open(p/(step+".png") if (p/(step+".png")).exists() else p/"first-failure.png")
   images.append(im.convert('RGB'))
  image=Image.new("RGB",(1440,1756),"#666666")
  image.paste(images[0],(0,0));x=0
  for im in images[1:]:
   image.paste(im,(x,912));x+=im.width+8
  image.save(Path('visual',name,step+'.png'))
