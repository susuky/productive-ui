from pathlib import Path
import gi,cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
for f in sorted(Path('.').glob('*-*/*.svg')):
    h=Rsvg.Handle.new_from_file(str(f))
    h.set_dpi(96)
    is_label=f.parent.name.startswith('label-sheet')
    ok,w,hgt=h.get_intrinsic_size_in_pixels()
    if is_label:w,hgt=840,1188
    if f.stem=='neato' and f.with_name('neato.png.download.png').exists():
        png=cairo.ImageSurface.create_from_png(str(f.with_name('neato.png.download.png')))
        w,hgt=png.get_width(),png.get_height()
    w,hgt=round(w),round(hgt)
    a=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,hgt);ctx=cairo.Context(a)
    ctx.set_source_rgb(1,1,1);ctx.paint()
    viewport=Rsvg.Rectangle();viewport.x=0;viewport.y=0;viewport.width=w;viewport.height=hgt
    h.render_document(ctx,viewport)
    a.write_to_png(str(f.with_suffix('.rsvg.png')))
    print(f,w,hgt)
