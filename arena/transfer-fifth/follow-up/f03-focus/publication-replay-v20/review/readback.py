#!/usr/bin/python3
from pathlib import Path
import os, json, math, sys
from xml.etree import ElementTree as ET
from collections import Counter
import gi, cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
root=Path(os.environ.get('OUT',Path(__file__).parent)).resolve()
def image(f):
 h=Rsvg.Handle.new_from_file(str(f));h.set_dpi(96.0)
 ok,w,hgt=h.get_intrinsic_size_in_pixels()
 if not ok:raise ValueError(f.name+' has no pixel size')
 W,H=round(w),round(hgt)
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H);ctx=cairo.Context(surface)
 region=Rsvg.Rectangle();region.x=0;region.y=0;region.width=w;region.height=hgt
 h.render_document(ctx,region);surface.flush()
 if f.name in ['lantern.svg','normal-320-after.svg','nav-320-edited.svg','mixed-320-after.svg','multiColor-320-fills.svg','fill-390-refill.svg','linehit-320-click.svg','mapcheck-1440-map.svg','swap-390-mixed-continued.svg']:
  surface.write_to_png(str(root/('render-'+f.stem+'.png')))
 raw=bytes(surface.get_data());stride=surface.get_stride()
 def color(x,y):
  i=y*stride+x*4;b,g,r,a=raw[i:i+4]
  return '#%02X%02X%02X'%(r,g,b) if a==255 else None
 sample={k:color(x,y) for k,x,y in [('mast',43,36),('barge',112,49),('kite',186,42),('sail',38,97),('moon',84,96)] if x<W and y<H}
 text={}
 for k,x1,x2,y1,y2 in [('north',20,84,127,153),('south',51,109,162,188),('end',111,160,162,188),('dy',61,132,220,241)]:
  count=Counter(color(x,y) for x in range(x1,min(x2,W))for y in range(y1,min(y2,H)))
  count.pop(None,None)
  text[k]=dict(count.most_common(3))
 return {'pixels':[w,hgt],'shape_centers':sample,'glyph_opaque_pixels':text}
def extract(f):
 doc=ET.parse(f).getroot()
 ids=[e.get('id') for e in doc.iter() if e.get('id')]
 items={e.get('id'):dict(e.attrib) for e in doc.iter() if e.get('id') in {'mast','torch','barge','reef','isle','sail','moon','kite','map','north','south','end'}}
 texts={e.get('id'):{'value':''.join(e.itertext()),'spans':len(e.findall('{*}tspan')),'stroke':e.get('stroke')}for e in doc.iter()if e.tag.endswith('}text')}
 return {'duplicate_ids':[k for k,v in Counter(ids).items() if v>1],'size':[doc.get('width'),doc.get('height')],'layers':[e.text for e in doc.findall('{*}g/{*}title')],'items':items,'text':texts,**image(f)}
files={}
for f in sorted(root.glob('*.svg')):
 try: files[f.name]=extract(f)
 except Exception as error:files[f.name]={'error':str(error)}
palettes={f.name:json.loads(f.read_text()) for f in root.glob('*-sage.json')}
out={'renderer':'librsvg '+str(Rsvg.MAJOR_VERSION)+'.'+str(Rsvg.MINOR_VERSION)+' + Cairo','dpi':96,'files':files,'palettes':palettes}
(root/'readback.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print('SVG',len(files),'palette',len(palettes),'errors',[(k,x.get('error') or x.get('duplicate_ids')) for k,x in files.items() if x.get('error') or x.get('duplicate_ids')])
for k in ['lantern.svg','multiColor-320-fills.svg','mixed-320-after.svg','normal-320-after.svg','nav-320-edited.svg','fill-390-refill.svg']:
 if k in files: print(k,files[k].get('shape_centers'),files[k].get('glyph_opaque_pixels'))

