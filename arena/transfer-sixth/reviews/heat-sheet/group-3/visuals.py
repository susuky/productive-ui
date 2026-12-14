from PIL import Image
from pathlib import Path
here=Path(__file__).resolve().parent
base=here.parents[1]/'visual'
for n in [1,2,3,4]:
 for w,h,cols,rows,views in [(960,600,2,2,['1440x900']),(390,640,4,2,['390x640','320x480'])]:
  canvas=Image.new('RGB',(w*cols,h*rows if w==960 else 1120),'#444444')
  for j,view in enumerate(views):
   for i,a in enumerate(['Y15','Y20','Y36','Y04']):
    pic=Image.open(next((base/a/view).glob(f'0{n}-*.png')))
    pic.thumbnail((w,h),Image.Resampling.LANCZOS)
    canvas.paste(pic,((i%cols)*w,(j+i//cols)*h))
  canvas.save(here/f'{n}-{w}.png')
