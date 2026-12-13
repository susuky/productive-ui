from PIL import Image
from pathlib import Path
import sys
def sheet(name,files,w=0):
 imgs=[Image.open(f).convert('RGB') for f in files]
 if w:imgs=[im.resize((w,round(w*im.height/im.width)),Image.Resampling.LANCZOS) for im in imgs]
 out=Image.new('RGB',(sum(im.width for im in imgs)+6*(len(imgs)-1),max(im.height for im in imgs)), '#414349')
 x=0
 for im in imgs:
  out.paste(im,(x,0))
  x+=im.width+6
 out.save(name+'.png',optimize=True)
if __name__=='__main__':
 for arg in sys.argv[1:]:
  sheet('explore/'+arg,[f'explore/{a}-{arg}.png' for a in ['V31','V34','V30','V09']])
