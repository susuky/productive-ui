from pathlib import Path
from PIL import Image
base=Path(__file__).resolve().parents[2]
out=Path(__file__).resolve().parent / 'sheets'
out.mkdir(exist_ok=True)
for code in ['Z01','Z31','Z03','Z26']:
 for size in ['390x640','320x480']:
  w,h=map(int,size.split('x'))
  tile=Image.new('RGB',(w*3+8,h*2+4),'#808080')
  for i,p in enumerate(sorted((base/'visual'/code/size).glob('*.png'))):
   f=Image.open(p)
   assert f.size==(w,h)
   tile.paste(f,((w+4)*(i%3),(h+4)*(i//3)))
  tile.save(out/(code+'-'+size+'.png'))
