from PIL import Image, ImageDraw
import os
for a in ['Q20','Q23','Q17','Q24']:
 for group,sizes in [('desk',[(1440,900)]),('phones',[(390,844),(320,568),(390,640),(320,480)])]:
  w=sum(x+8 for x,y in sizes)
  h=max(y for x,y in sizes)+22
  sheet=Image.new("RGB",(w,h*2),'#c2c8ce')
  g=ImageDraw.Draw(sheet)
  for row,stage in enumerate(["initial","edited"]):
   x=0
   for sw,sh in sizes:
    name=f'{a}-{sw}x{sh}-{stage}'
    f='visual/'+name+'.png'
    g.text((x+4,row*h+5),name,fill='#172430')
    if os.path.isfile(f):sheet.paste(Image.open(f),(x+4,row*h+20))
    x+=sw+8
  sheet.save('visual/'+a+'-'+group+'.png',optimize=True)
