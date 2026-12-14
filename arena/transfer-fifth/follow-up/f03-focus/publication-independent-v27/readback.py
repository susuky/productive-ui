#!/usr/bin/python3
from pathlib import Path
import json, math, xml.etree.ElementTree as ET
import gi, cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
from PIL import Image
out=Path("renders")
out.mkdir(exist_ok=True)
records=[]
for f in sorted(Path('.').glob('*.svg')):
    try:
        s=ET.parse(f).getroot()
        handle=Rsvg.Handle.new_from_file(str(f))
        dimensions=handle.get_intrinsic_size_in_pixels()
        _,w,h=dimensions
        w,h=math.ceil(w),math.ceil(h)
        surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h)
        ctx=cairo.Context(surface)
        ctx.set_source_rgb(1,1,1)
        ctx.paint()
        r=Rsvg.Rectangle()
        r.x,r.y,r.width,r.height=0,0,w,h
        handle.render_document(ctx,r)
        target=out/(f.stem+".png")
        surface.write_to_png(str(target))
        img=Image.open(target).convert("RGB")
        data={'name':f.name,'xmlRoot':s.tag,'size':[s.get('width'),s.get('height')],'layers':[n.text for n in s.findall('./{*}g/{*}title')],'texts':[''.join(n.itertext()) for n in s.findall('.//{*}text')],'spans':[[n.text,n.attrib] for n in s.findall('.//{*}tspan')],'rectangles':[n.attrib for n in s.findall('.//{*}rect')],'circles':[n.attrib for n in s.findall('.//{*}circle')],'render':str(target),'pixels':[w,h],'rectangleRGB':img.getpixel((46,45)),'circleRGB':img.getpixel((151,52))}
    except Exception as exc:
        data={'name':f.name,'error':str(exc)}
    records.append(data)
    print(f,data.get('pixels'),data.get('error',data.get('texts')))
Path("native-readback.json").write_text(json.dumps(records,ensure_ascii=False,indent=2))
