from PIL import Image
from pathlib import Path
import sys
aliases=['Q16','Q19','Q13','Q15']
target=sys.argv[1]
names=sys.argv[2:]
rows=[]
for a in aliases:
 row=[]
 for n in names:
  f=Path(a,n+'.png')
  if f.is_file():
   im=Image.open(f)
   if im.width>=1000:
    im.thumbnail((710,500))
   row.append(im)
 if row:
  w=sum(im.width+3 for im in row)
  h=max(im.height for im in row)
  out=Image.new('RGB',(w,h),(186,189,198))
  x=0
  for im in row:
   out.paste(im,(x,0));x+=im.width+3
  rows.append(out)
if rows:
 out=Image.new('RGB',(max(im.width for im in rows),sum(im.height+5 for im in rows)),(186,189,198))
 y=0
 for im in rows:
  out.paste(im,(0,y));y+=im.height+5
 out.save(target+'.png')
