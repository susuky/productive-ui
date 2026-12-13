import xml.etree.ElementTree as ET,json,sys
from pathlib import Path
from ctypes import CDLL, c_int, c_void_p, c_char_p, string_at
from PIL import Image
rs=CDLL('librsvg-2.so.2')
pix=CDLL('libgdk_pixbuf-2.0.so.0')
gobj=CDLL('libgobject-2.0.so.0')
def bind(dll,name,ret,*args):
    fn=getattr(dll,name)
    fn.argtypes=list(args)
    fn.restype=ret
    return fn
read_svg=bind(rs,'rsvg_handle_new_from_file',c_void_p,c_char_p,c_void_p)
render_svg=bind(rs,'rsvg_handle_get_pixbuf',c_void_p,c_void_p)
width=bind(pix,'gdk_pixbuf_get_width',c_int,c_void_p)
height=bind(pix,'gdk_pixbuf_get_height',c_int,c_void_p)
stride=bind(pix,'gdk_pixbuf_get_rowstride',c_int,c_void_p)
pixels=bind(pix,'gdk_pixbuf_get_pixels',c_void_p,c_void_p)
release=bind(gobj,'g_object_unref',None,c_void_p)
def draw(f):
    handle=read_svg(str(f).encode(),None)
    if not handle: raise ValueError(str(f))
    pixbuf=render_svg(handle)
    im=Image.frombytes('RGBA',(width(pixbuf),height(pixbuf)),string_at(pixels(pixbuf),height(pixbuf)*stride(pixbuf)),'raw','RGBA',stride(pixbuf),1)
    release(pixbuf);release(handle)
    return im
def objects(f):
    xml=ET.parse(f)
    assert xml.getroot().tag=='{http://www.w3.org/2000/svg}svg'
    return [dict(type=e.tag.split('}')[-1],**e.attrib,content=''.join(e.itertext())) for e in xml.iter() if e.tag.split('}')[-1] in ('rect','circle','path','text')]
def parse(f):
    obj=objects(f)
    img=draw(f)
    checks={'objects':obj,'size':img.size,'rgba':[img.getpixel(pt) for pt in [(50,35),(146,34),(40,85)]],'samePaintingAsInput':img.size==original.size and img.tobytes()==original.tobytes()}
    if f.parent.name in ('color','text','text-undo','openUndo','double','moved','textOnly','attributeRecovery','baseline-undo'):
        img.save(f.with_suffix('.rsvg.png'))
    return checks
original=draw(Path('bay.svg'))
all_files={str(f):parse(f) for f in sorted(Path('.').rglob('*.svg'))}
Path('xml.json').write_text(json.dumps(all_files,ensure_ascii=False,indent=1))
print('Independent XML + librsvg',len(all_files))
for name,row in all_files.items():
    if '/320/' in name or '/double/' in name:
        print(name, [(i['id'],i.get('class'),i.get('cx'),i.get('fill'),i.get('content','')) for i in row['objects']],'unchanged',row['samePaintingAsInput'])

