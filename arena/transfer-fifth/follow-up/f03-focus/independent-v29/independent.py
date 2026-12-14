from pathlib import Path
import json,sys,os,re
from xml.etree import ElementTree as ET
import gi,cairo
gi.require_version("Rsvg","2.0")
from gi.repository import Rsvg
root=Path(sys.argv[1]).resolve()
to=Path(sys.argv[2]);to.mkdir()
entries=[];failed=[]
for f in sorted(root.glob('*/*.svg')):
 if f.stem in ('Iris','Opal','Quartz','Tulip')or f.stem.endswith('Orchid'):continue
 try:
  x=ET.parse(f).getroot()
  ids=[e.attrib['id'] for e in x.iter()if 'id'in e.attrib]
  duplicate=sorted(set(i for i in ids if ids.count(i)>1))
  rects=[dict(e.attrib)for e in x.iter()if e.tag.endswith('}rect')]
  hd=Rsvg.Handle.new_from_file(str(f));ok,w,h=hd.get_intrinsic_size_in_pixels()
  if not ok: w,h=640,480
  scale=min(4,960/w,1080/h)
  surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,int(w*scale),int(h*scale));ctx=cairo.Context(surface)
  rect=Rsvg.Rectangle();rect.x=0;rect.y=0;rect.width=w*scale;rect.height=h*scale
  rendered=hd.render_document(ctx,rect)
  png=to/(f.parent.name+'-'+f.stem+'.png');surface.write_to_png(str(png))
  entry=dict(file=str(f.relative_to(root)),size=[w,h],rects=rects,duplicate=duplicate,rendered=rendered,layers=[''.join(t.itertext()) for t in x.iter()if t.tag.endswith('}title')],texts=[dict(id=t.attrib.get('id'),text=''.join(t.itertext()),fill=t.attrib.get('fill'),stroke=t.attrib.get('stroke'),x=t.attrib.get('x'),y=t.attrib.get('y'))for t in x.iter()if t.tag.endswith(('}text','}tspan'))])
  if f.parent.name=='paints' and 'multi.svg' in f.name:
   pixels=bytes(surface.get_data())
   entry['visiblePurplePixels']=pixels.count(bytes.fromhex('B21596FF'))
  entries.append(entry)
 except Exception as e:
  failed.append((str(f.relative_to(root)),str(e)))
palettes=[dict(file=str(f.relative_to(root)),palette=json.load(f.open()))for f in root.glob('paints/*-pond.json')]
r=dict(renders=len(entries),failed=failed,duplicates=[e['file']for e in entries if e['duplicate']],nonrender=[e['file']for e in entries if not e['rendered']],negative=[e['file']for e in entries if any(r.get('width','').startswith('-')or r.get('height','').startswith('-')for r in e['rects'])],palettes=palettes)
print(r)
print([(e['file'],e['visiblePurplePixels'])for e in entries if 'visiblePurplePixels'in e])
json.dump(r,(to/'summary.json').open('x'),ensure_ascii=False,indent=2)
json.dump(entries,(to/'elements.json').open('x'),ensure_ascii=False,indent=2)
