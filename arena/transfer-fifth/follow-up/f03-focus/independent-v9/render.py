from pathlib import Path
import sys, gi, json, cairo
import xml.etree.ElementTree as ET
gi.require_version('Rsvg', '2.0')
from gi.repository import Rsvg
def report(path):
    root = ET.parse(path).getroot()
    h = Rsvg.Handle.new_from_file(str(path))
    ok,w,ht=h.get_intrinsic_size_in_pixels()
    assert ok and w>0 and ht>0
    r=Rsvg.Rectangle()
    r.x,r.y,r.width,r.height=0,0,w,ht
    surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,round(w),round(ht))
    ctx=cairo.Context(surface)
    h.render_document(ctx,r)
    surface.write_to_png(str(path.with_suffix('.render.png')))
    items=[]
    for obj in root.iter():
        t=obj.tag.split('}')[-1]
        if t in ('defs','desc','metadata'):continue
        rec=dict(type=t,attr=obj.attrib)
        if t in ('title','text','tspan'):rec['text']=''.join(obj.itertext())
        if obj.get('id') and t not in ('svg','title','tspan'):
            success,ink,logic=h.get_geometry_for_layer('#'+obj.get('id'),r)
            rec['ink']=[round(n,2) for n in (ink.x,ink.y,ink.width,ink.height)]
        items.append(rec)
    return dict(size=[w,ht],items=items)
for name in sys.argv[1:]:
    p=Path(name)
    d=report(p)
    p.with_suffix('.xml.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
    print(name,d['size'],[(rec['type'],rec['attr'].get('id'),rec.get('text','').strip()[:48]) for rec in d['items'] if rec['type'] not in ('svg','title')])
