from PIL import Image
import sys,os
out=os.path.abspath(os.path.dirname(__file__))
for a in sys.argv[1:]:
 for name,sets,W,H in [('wide',[(1440,900)],1920,1200),('small',[(390,640),(320,480)],1560,1120)]:
  dst=Image.new('RGB',(W,H),'#999999')
  for w,h in sets:
   for n in range(4):
    root=os.path.join(out,'visual',a,f'{w}x{h}')
    f=os.path.join(root,f'step-{n+1}.png')
    if not os.path.isfile(f):continue
    im=Image.open(f)
    if w==1440:im=im.resize((960,600),Image.Resampling.LANCZOS);x=n%2*960;y=n//2*600
    else:x=n*390;y=640 if w==320 else 0
    dst.paste(im,(x,y))
  dst.save(os.path.join(out,a+'-'+name+'.jpg'),quality=90,subsampling=0)

