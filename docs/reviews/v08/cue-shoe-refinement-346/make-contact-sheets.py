from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[4];EV=ROOT/'evidence/v08/cue-shoe-refinement-346';thumbs=EV/'thumbnails';thumbs.mkdir(exist_ok=True)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
for p in sorted(EV.glob('final-*.png')):
 im=Image.open(p).convert('RGB');w=240;im.resize((w,round(im.height*w/im.width)),Image.Resampling.LANCZOS).save(thumbs/(p.stem+'.jpg'),quality=90)
for kind in ['cue','shoe']:
 for width in [1440,390,320]:
  tilew=540 if width==1440 else 320;height=1000 if width==1440 else 844 if width==390 else 568;tileh=round(height*tilew/width)
  canvas=Image.new('RGB',(tilew*2+36,(tileh+44)*3+20),'#eae7dd');draw=ImageDraw.Draw(canvas)
  for row,state in enumerate(['empty','populated','active']):
   for col,route in enumerate(['A','B']):
    x=12+col*(tilew+12);y=12+row*(tileh+44);draw.text((x,y),f'{kind.upper()} {route} / {state} / {width}px',fill='#202b26',font=font)
    p=EV/f'final-{kind}-{route}-{state}-{width}.png';im=Image.open(p).convert('RGB').resize((tilew,tileh),Image.Resampling.LANCZOS);canvas.paste(im,(x,y+28))
  output=EV/f'final-{kind}-comparison-{width}.jpg';canvas.save(output,quality=85);print(output.name,output.stat().st_size)
 cells=[(1440,240),(390,160),(320,160)];width=sum(w*2+24 for _,w in cells)+12;rowh=390
 canvas=Image.new('RGB',(width,rowh*3+20),'#eae7dd');draw=ImageDraw.Draw(canvas)
 for row,state in enumerate(['empty','populated','active']):
  x=12;y=12+row*rowh
  for viewport,w in cells:
   for route in ['A','B']:
    draw.text((x,y),f'{route} {state} {viewport}',fill='#202b26',font=small);im=Image.open(EV/f'final-{kind}-{route}-{state}-{viewport}.png').convert('RGB');im=im.resize((w,round(im.height*w/im.width)),Image.Resampling.LANCZOS);canvas.paste(im,(x,y+24));x+=w+12
 output=EV/f'final-{kind}-thumbnail-comparison.jpg';canvas.save(output,quality=86);print(output.name,output.stat().st_size)
