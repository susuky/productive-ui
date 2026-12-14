from PIL import Image,ImageColor,ImageChops
from pathlib import Path
import json,math
def footprint(f,c):
    rgb=Image.open(f).convert('RGB')
    diff=ImageChops.difference(rgb,Image.new('RGB',rgb.size,ImageColor.getrgb(c)))
    r,g,b=diff.split()
    mask=ImageChops.lighter(r,ImageChops.lighter(g,b)).point(lambda n:255 if n<3 else 0)
    box=mask.getbbox()
    points=[(x,y) for x in range(box[0],box[2]) for y in range(box[1],box[3]) if mask.getpixel((x,y))]
    cx,cy=[sum(s)/len(s) for s in zip(*points)]
    c2=s2=0
    for x,y in points:
        c2+=(x-cx)**2-(y-cy)**2
        s2+=2*(x-cx)*(y-cy)
    return box,math.degrees(math.atan2(s2,c2))/2
for d in sorted(Path('.').glob('label-sheet-*')):
    for p in json.loads(Path('afterUndo.json').read_text())['pages']:
        delta=[]; angles=[]
        for s in p['stickers']:
            a,deg1=footprint(d/(p['name']+'.rsvg.png'),s['color'])
            b,deg2=footprint(d/(p['name']+'.first.poppler.png'),s['color'])
            delta.append(max(abs(i-j) for i,j in zip(a,b))/4)
            if s['rotation']: angles.append((s['id'],round(deg1,2),round(deg2,2)))
        print(d,p['name'],'max bbox difference mm',max(delta),'rotated ink principal axes (independent SVG, PDF)',angles)
