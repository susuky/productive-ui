from pathlib import Path
from xml.etree import ElementTree as et
import re,math,json,sys
import gi,cairo
gi.require_version("Rsvg","2.0")
from gi.repository import Rsvg
out=Path('readback');out.mkdir(exist_ok=True)
def write(path,data):
 path.parent.mkdir(exist_ok=True,parents=True)
 path.write_text(json.dumps(data,ensure_ascii=False,indent=1))
def local(x):return x.tag.split('}')[-1]
def parse(p):
 result={'path':str(p)}
 target=out/'renders'/p.with_suffix('.png')
 target.parent.mkdir(parents=True,exist_ok=True)
 try:
  root=et.parse(p).getroot()
  result['size']=[root.get('width'),root.get('height')]
  result['layers']=[next((e.text for e in l if local(e)=='title'),None) for l in root if local(l)=='g' and l.get('class')=='layer']
  ids=[e.get("id") for e in root.iter() if e.get('id')];assert len(ids)==len(set(ids)),'duplicate XML id'
  result['elements']=[dict(tag=local(e),attrs=e.attrib,**({'content':''.join(e.itertext())} if local(e) in ['tspan','text'] else {})) for e in root.iter() if local(e) in ['text','tspan','rect','ellipse','g','path','line','circle']]
  units={'':1,'px':1,'in':96,'cm':96/2.54,'mm':96/25.4,'pc':16,'pt':96/72}
  def length(v):
   n,u=re.fullmatch(r'([-+0-9.]+)([a-z]*)',v).groups()
   return round(float(n)*units[u])
  w,h=map(length,result['size']);result['css']=[w,h]
  surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h);ctx=cairo.Context(surface);ctx.set_source_rgb(1,1,1);ctx.paint()
  if not target.exists():
   svg=Rsvg.Handle.new_from_file(str(p));svg.set_dpi(96.0)
   region=Rsvg.Rectangle();region.x=region.y=0;region.width=w;region.height=h
   assert svg.render_document(ctx,region);surface.write_to_png(str(target))
  result['render']=str(target)
 except Exception as e:result['failure']=str(e)
 return result
def readpal(p):
 a=json.loads(p.read_text());assert a==dict(name='Otter Falls',colors=['#A41E62','#218976'])
 target=out/'renders'/p.with_suffix('.png');target.parent.mkdir(parents=True,exist_ok=True)
 s=cairo.ImageSurface(cairo.FORMAT_ARGB32,320,94);c=cairo.Context(s)
 for i,v in enumerate(a['colors']):
  c.set_source_rgb(*[int(v[n:n+2],16)/255 for n in [1,3,5]]);c.rectangle(160*i,0,160,94);c.fill();c.set_source_rgb(1,1,1);c.set_font_size(17);c.move_to(36+160*i,53);c.show_text(v)
 s.write_to_png(str(target));return {'path':str(p),'data':a,'render':str(target)}
svgs=[parse(p) for p in sorted(list(Path('runs').glob('*/*/*.svg'))+[Path('inputs/original.svg'),Path('inputs/current.svg')]+list(Path('continuations').glob('**/*.svg')))]
pals=[readpal(p) for p in Path('runs').glob('*/*/otter.json')]
write(out/'svg.json',svgs);write(out/'palette.json',pals)
print('svg',len(svgs),'palette',len(pals),'errors',[(v['path'],v['failure']) for v in svgs if v.get('failure')][:8])