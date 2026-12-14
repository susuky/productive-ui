from readers import *
from PIL import ImageDraw
def folder(a,w):return Path('core-retry' if (a,w)==('Y34',320) else 'core')/f'{a}-{w}'
def panel(a):
 canvas=Image.new('RGB',(1544,1024),'#d7dbe6')
 draw=ImageDraw.Draw(canvas)
 for j,w in enumerate(widths):
  d=folder(a,w)
  for i,name in enumerate(['render-02-dot-graphviz.png','render-10-svg-graphviz.png','10-png-graphviz.png','render-10-ps-graphviz.png']):
   f=d/name
   if not f.exists(): continue
   im=Image.open(f).convert('RGBA')
   bg=Image.new('RGB',im.size,'white')
   bg.paste(im,(0,0),im.getchannel('A'))
   if i==3:
    bb=bg.convert('L').point(lambda n:255 if n<170 else 0).getbbox()
    if bb:bg=bg.crop((bb[0]-4,bb[1]-4,bb[2]+4,bb[3]+4))
   bg.thumbnail((378,310),Image.Resampling.LANCZOS)
   canvas.paste(bg,(i*386+(386-bg.width)//2,j*341+23+(310-bg.height)//2))
   draw.text((i*386+7,j*341+5),f'{a}   {w}px   '+['dot SVG / librsvg','neato SVG / librsvg','neato PNG / Pillow','neato PS / Ghostscript'][i],fill='#151f34')
 canvas.save(a+'-outputs.png')
if __name__=='__main__':
 for a in sys.argv[1:]:panel(a)
