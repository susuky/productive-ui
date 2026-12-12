from pathlib import Path
import os,json
from PIL import Image,ImageDraw
out=Path(os.getenv('OUT',Path(__file__).parent)).resolve()
root=Path(os.getenv('ROOT',Path(__file__).resolve().parent.parent.parent))
comp=json.loads((root/'comparison.json').read_text())
ids=[e['alias'] for e in next(g for g in comp['groups'] if g['group']==1)['entries']]
def combo(paths,dest,factor):
 ims=[Image.open(out/f) for f in paths]
 widths=[round(im.width*factor) for im in ims]
 result=Image.new('RGB',(sum(widths)+(len(paths)-1)*5,22+round(ims[0].height*factor)),'#364555')
 draw=ImageDraw.Draw(result)
 x=0
 for f,im,w in zip(paths,ims,widths):
  draw.text((x+6,4),f,'white');result.paste(im.resize((w,round(im.height*factor)),Image.Resampling.LANCZOS),(x,22));x+=w+5
 (out/'sheets').mkdir(exist_ok=True)
 result.save(out/'sheets'/dest)
for w,h in comp['viewports']:
 for state in ['initial','chapters','modified','bookmarks','text','read','back','add']:
  size=f'{w}x{h}'
  files=[f'visual/{i}/{size}-{state}.png' for i in ids]
  if not all((out/f).exists() for f in files):continue
  if w<600:combo(files,f'{size}-{state}.png',1)
  else:
   for i in [0,2]:combo(files[i:i+2],f'large{i}-{state}.png',.64)
