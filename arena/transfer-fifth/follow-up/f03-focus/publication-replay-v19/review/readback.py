#!/usr/bin/python3
import gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
import cairo, json, re, math
from pathlib import Path
import xml.etree.ElementTree as XML
from collections import Counter
ns='{http://www.w3.org/2000/svg}'
def length(x):
 m = re.fullmatch(r'([-+.\deE]+)([a-z]*)', x)
 return float(m[1])*{'px':1,'':1,'mm':96/25.4,'cm':96/2.54,'in':96,'pc':16,'pt':96/72}[m[2]]
def read(p):
 root=XML.parse(p).getroot()
 assert root.tag==ns+'svg'
 ids=[n.get('id') for n in root.iter() if n.get('id')]
 dupes=[k for k,v in Counter(ids).items() if v>1]
 w,h=[length(root.get(k)) for k in ['width','height']]
 assert w>0 and h>0
 layout={e.get('id'):{'tag':e.tag.split('}')[-1], **dict(e.attrib),**({'text':''.join(e.itertext())} if e.tag in [ns+'text',ns+'tspan'] else {})} for e in root.iter() if e.get('id')}
 layers=[x.text for x in root.iter(ns+'title')]
 handle=Rsvg.Handle.new_from_file(str(p.resolve()))
 handle.set_dpi(96.0)
 viewport=Rsvg.Rectangle()
 viewport.x=0;viewport.y=0;viewport.width=w;viewport.height=h
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(w),math.ceil(h))
 cr=cairo.Context(surface)
 ok=handle.render_document(cr,viewport)
 surface.flush()
 assert ok
 data=bytes(surface.get_data())
 pixels=sum(bool(x) for x in data[3::4])
 textBlue=0
 if 'letter' in layout:
  for y in range(76,105):
   row=y*surface.get_stride()
   textBlue+=sum(data[row+x*4:row+x*4+4]==bytes([169,138,58,255]) for x in range(73,134))
 if any(tag in p.name for tag in ['-mix.svg','-middle.svg','-repeated.svg','-moved.svg','-rotated.svg','-layers.svg','-changed.svg','-new-IME.svg']):
  surface.write_to_png('render/'+p.stem+'.png')
 return dict(size=[w,h],layers=layers,duplicates=dupes,ink=pixels,blueTextPixels=textBlue,shapes=layout)
Path('render').mkdir(exist_ok=True)
files={}
for f in sorted(Path('native').glob('*.svg'))+[Path('initial.svg')]:
 if not f.exists():continue
 try:
  r=read(f)
  files[str(f)]=r
  if r['duplicates'] or (r['ink']==0 and not str(f).endswith('-blank.svg')): print('inspect',str(f),r['duplicates'],r['ink'])
 except Exception as er:
  print(str(f),str(er))
  files[str(f)]={'problem':str(er)}
for f in sorted(Path('native').glob('*.json')):
 files[str(f)]=json.loads(f.read_text())
Path('readback.json').write_text(json.dumps(files,indent=1,ensure_ascii=False)+'\n')
print('read',len(files),'files')

