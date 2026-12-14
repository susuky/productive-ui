from pathlib import Path
import json,sys,subprocess
from PIL import Image
root=Path(__file__).resolve().parent
sizes=['1440x900','390x640','320x480']
def frames(alias):
 rows=[]
 for size in sizes:
    d=next((root/name/alias/size for name in ('recovery','first') if (root/name/alias/size/'reexport-rsvg.png').exists()),None)
    if not d:return
    rows.append([Image.open(d/f).convert('RGB') for f in ('dot-rsvg.png','neato-rsvg.png','neato.png','reexport-rsvg.png')])
 spacing=8
 widths=[max(im.width for im in col) for col in zip(*rows)]
 heights=[max(im.height for im in row) for row in rows]
 img=Image.new('RGB',(sum(widths)+spacing*3,sum(heights)+spacing*2),'#535353')
 y=0
 for ri,row in enumerate(rows):
    x=0
    for ci,im in enumerate(row):
        img.paste(im,(x,y));x+=widths[ci]+spacing
    y+=heights[ri]+spacing
 img.save(root/alias/'joint'/'native.png')
 print(alias,img.size)
for alias in ('Y30','Y35','Y13','Y08'):frames(alias)
