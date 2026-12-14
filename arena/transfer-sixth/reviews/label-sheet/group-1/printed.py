from geometry import *
from PIL import Image
for a in ['Y05','Y09','Y10','Y01']:
 out=Image.new('RGB',(4*350+4*6,3*(500+6)),(50,50,50))
 for i,w in enumerate([1440,390,320]):
  f=ROOT/'run'/a/str(w)
  for j,n in enumerate(['Front','Back']):
   for t,file in enumerate([f/'core'/('L11-'+n+'.librsvg.png'),f/('print-'+n)/'PDF'/'poppler.png']):
    im=Image.open(file).convert('RGBA');im.thumbnail((350,500),Image.Resampling.LANCZOS)
    canvas=Image.new('RGB',im.size,'white');canvas.paste(im,mask=im.getchannel('A'))
    out.paste(canvas,((j*2+t)*356,i*506))
 out.save(a+'-physical.jpg',quality=95)
