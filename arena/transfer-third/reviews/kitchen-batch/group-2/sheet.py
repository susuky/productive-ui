from PIL import Image
from pathlib import Path
import os,json
here=Path(__file__).parent
save=here/os.environ.get('RUN','.')
groups=json.load(open(here/'../../comparison.json'))['groups']
sizes=json.load(open(here/'../../review.json'))['viewports']
for item in next(g for g in groups if g['group']==2)['entries']:
 a=item['alias']
 for subset,tag in [(sizes[:1],'desktop'),(sizes[1:],'mobile')]:
  w,h=sum(s[0]+6 for s in subset),max(s[1] for s in subset)
  canvas=Image.new('RGB',(w,2*h+6),'#555555')
  for j,state in enumerate(['initial','active']):
   x=0
   for width,height in subset:
    file=save/'visual'/f'{a}-{width}x{height}-{state}.png'
    if file.is_file():canvas.paste(Image.open(file),(x,j*(h+6)))
    x+=width+6
  canvas.save(save/'visual'/f'{a}-{tag}.png')
 if (save/'mobile').is_dir():
  canvas=Image.new('RGB',(sum(s[0]+6 for s in sizes[1:]),844),'#555555')
  x=0
  for w,h in sizes[1:]:
   img=save/'mobile'/f'{a}-{w}x{h}-received-first.png'
   if img.is_file():canvas.paste(Image.open(img),(x,0))
   x+=w+6
  canvas.save(save/'mobile'/f'{a}-received.png')
for stage in ['removed','undone','reload']:
 canvas=Image.new('RGB',(1446,906),'#555555')
 for i,item in enumerate(next(g for g in groups if g['group']==2)['entries']):
  a=item['alias']
  img=Image.open(save/'desktop'/f'{a}-{stage}.png')
  canvas.paste(img.resize((720,450)),(726*(i%2),456*(i//2)))
 canvas.save(save/'desktop'/f'{stage}.png')
for stage in ['egg3','lime1','shopping','plan']:
 canvas=Image.new('RGB',(1298,480),'#555555')
 for i,item in enumerate(next(g for g in groups if g['group']==2)['entries']):
  a=item['alias']
  img=Image.open(save/'mobile'/f'{a}-320x480-{stage}.png')
  canvas.paste(img,(326*i,0))
 canvas.save(save/'mobile'/f'{stage}.png')

