from PIL import Image, ImageDraw
from pathlib import Path
import json
p=Path('evidence/v08/ordinary-cold-180')
p.mkdir(parents=True,exist_ok=True)
for name,size,kind in [('orange-tide-180.png',(900,640),0),('rain-shutter-180.png',(640,900),1),('wall-return-180.png',(1000,560),2)]:
 im=Image.new('RGB',size,'#e2d7bb'); d=ImageDraw.Draw(im); w,h=size
 if kind==0:
  d.rectangle((0,0,w,h*.58),fill='#ba6240'); d.rectangle((0,h*.58,w,h),fill='#263c57')
  d.ellipse((650,80,770,200),fill='#f3e6ba'); d.polygon([(0,440),(650,360),(800,640),(0,640)],fill='#142c42')
  for i,c in enumerate(['#e3b54b','#f0d8b3','#77a99c']): d.rectangle((24+60*i,580,60+60*i,610),fill=c)
 elif kind==1:
  d.rectangle((70,55,570,820),fill='#746d65',outline='#b9744e',width=20)
  for y in range(90,810,32):d.line((95,y,545,y),fill='#373f49',width=7)
  for x in range(-500,650,65):d.line((x,0,x+700,900),fill='#9fb5bd',width=3)
  d.ellipse((430,35,525,130),fill='#86b096')
 else:
  d.rectangle((0,0,w,380),fill='#ddd4bd'); d.rectangle((0,380,w,h),fill='#364e63')
  d.rectangle((630,115,740,230),fill='#1c3349',outline='#c28858',width=12)
  for y in range(400,h,22): d.line((100,y,900,y-13),fill='#8eabb5',width=3)
 d.text((18,18),'ORDINARY 180 / '+name,fill='#ffffff')
 im.save(p/name)
print(json.dumps({'media':[{'file':str(p/n),'bytes':(p/n).stat().st_size} for n in ['orange-tide-180.png','rain-shutter-180.png','wall-return-180.png']]}))
