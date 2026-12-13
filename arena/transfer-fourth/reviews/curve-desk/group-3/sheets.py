from PIL import Image, ImageDraw
import sys,json,os
from pathlib import Path
views=['%dx%d'%tuple(p) for p in json.load(open('../../review.json'))['viewports']]
entries=next(g['entries'] for g in json.load(open('../../comparison.json'))['groups'] if g['group']==3)
for item in entries:
 a=item['alias']
 for kind,sizes in [('desktop',views[:1]),('phone',views[1:])]:
  for key in sys.argv[2:]:
   rows=[]
   for tag in key.split('+'):
    files=[Path(sys.argv[1])/a/v/(tag+'.png') for v in sizes]
    if any(not f.is_file() for f in files):break
    shots=[Image.open(x).convert('RGB') for x in files]
    width=sum(img.width for img in shots)+8*(len(shots)-1);height=max(img.height for img in shots)
    row=Image.new('RGB',(width,height+22),'#aaa');draw=ImageDraw.Draw(row);x=0
    for s,img in zip(sizes,shots):
     draw.text((x+2,4),f'{a}  |  {s}   {tag}',fill='black')
     row.paste(img,(x,22));x+=img.width+8
    rows.append(row)
   else:
    out=Image.new('RGB',(width,sum(rr.height for rr in rows)),'#aaa');y=0
    for rr in rows:out.paste(rr,(0,y));y+=rr.height
    out.save(Path(sys.argv[1])/(a+'-'+kind+'-'+key+'.png'))

