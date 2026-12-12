from pathlib import Path
import json,os
from PIL import Image,ImageDraw
path=Path(os.environ.get("OUT",Path(__file__).parent)).resolve()
comp=json.loads((Path(os.environ.get("ROOT",path.parent.parent))/"comparison.json").read_text())
group=int(os.environ.get("GROUP") or path.name.split("-")[1])
ids=[item["alias"] for item in next(g for g in comp["groups"] if g["group"]==group)["entries"]]
sizes=["%sx%s"%tuple(size) for size in comp["viewports"]]
def row(files,target,factor=1):
 ims=[Image.open(path/f) for f in files]
 widths=[round(im.width*factor) for im in ims]
 ht=max(round(im.height*factor) for im in ims)
 img=Image.new('RGB',(sum(widths)+6*(len(files)-1),ht+22),'#444955')
 pen=ImageDraw.Draw(img)
 x=0
 for f,im,w in zip(files,ims,widths):
  pen.text((x+6,4),f,fill='white')
  img.paste(im.resize((w,round(im.height*factor)),Image.Resampling.LANCZOS),(x,22));x+=w+6
 fn=path/'sheets'/target
 fn.parent.mkdir(exist_ok=True)
 img.save(fn)
for w in sizes[1:]:
 for state in ('initial','chapters','modified','bookmarks','add','read','return'):
  row([f'visual/{id}/{w}-{state}.png' for id in ids],w+'-'+state+'.png')
for st in ('modified','read','return','bookmarks','add'):
 for n in [0,2]:
  row([f'visual/{id}/1440x900-{st}.png' for id in ids[n:n+2]],'desktop-'+str(n)+'-'+st+'.png',.63)

