import gi, cairo, json, math, os
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as E
gi.require_version("Rsvg","2.0")
from gi.repository import Rsvg
items=[]
root=Path('native-readback')
root.mkdir(exist_ok=True)
for f in sorted(Path('.').glob('*-*/**/*.svg')):
 if root in f.parents: continue
 info={'file':str(f)}
 items.append(info)
 try:
  svg=E.parse(f).getroot()
  ids=[e.get('id') for e in svg.iter() if e.get('id')]
  bad=[k for k,n in Counter(ids).items() if n>1]
  tags=[e.tag.rsplit('}',1)[-1] for e in svg.iter()]
  h=Rsvg.Handle.new_from_file(str(f));h.set_dpi(96)
  ok,w,t=h.get_intrinsic_size_in_pixels()
  if not ok: raise ValueError('No intrinsic dimensions')
  canvas=cairo.ImageSurface(cairo.FORMAT_ARGB32,int(math.ceil(w)),int(math.ceil(t)))
  ctx=cairo.Context(canvas);vp=Rsvg.Rectangle();vp.x=0;vp.y=0;vp.width=w;vp.height=t
  if not h.render_document(ctx,vp): raise ValueError('Rsvg render failed')
  canvas.flush()
  dst=root/f.with_suffix('.png');dst.parent.mkdir(exist_ok=True,parents=True);canvas.write_to_png(str(dst))
  pix=bytes(canvas.get_data());colored=len(pix[3::4])-pix[3::4].count(0)
  elems={e.get('id'):{**e.attrib,**({'text':''.join(e.itertext())} if e.tag.endswith(('text','tspan')) else {})} for e in svg.iter() if e.get('id')}
  info.update(xml=True,dpi=96,width=w,height=t,attrs=svg.attrib,duplicates=bad,tags=dict(Counter(tags)),elements=elems,rendered=str(dst),nonzero=colored,invalid=[str(e.attrib) for e in svg.iter() if any('NaN' in v or 'Infinity' in v or (k in ('width','height','rx','ry','r') and v.startswith('-')) for k,v in e.attrib.items())])
  if 'palette' in str(f):
   buf=memoryview(canvas.get_data()).cast('I')
   for key,l,u in [('low',52,82),('swell',85,114)]:
    hist=Counter(buf[l*canvas.get_width():u*canvas.get_width()]);info[key+'-pixels']={color:hist[int(color,16)] for color in ['ff5b864c','ffb35029','ff255484','ff4d7a54','ff664eb2']}
 except Exception as err: info['error']=str(err)
for f in sorted(Path('.').glob('palette-*/Delta19.json')):
 items.append({'file':str(f),'json':json.loads(f.read_text())})
(root/'readback.json').write_text(json.dumps(items,indent=1,ensure_ascii=False))
print('read',len(items),'invalid',[(d['file'],d.get('error'),d.get('invalid'),d.get('duplicates')) for d in items if d.get('error') or d.get('invalid') or d.get('duplicates')][:12])
print('blank',[d['file'] for d in items if d.get('nonzero')==0][:12])
for d in items:
 if str(d['file']).startswith('palette-1440/shift'):print(d.get('low-pixels'),d.get('swell-pixels'))
