#!/usr/bin/python3
from pathlib import Path
import gi, cairo, json, sys, math, re
import xml.etree.ElementTree as ET
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
def unit(n): 
 value,s=re.fullmatch(r'([+\-.\d]+)(\D*)',n).groups()
 return float(value)*{'':1,'px':1,'mm':96/25.4,'cm':96/2.54,'in':96,'pt':96/72,'pc':16}[s]
def render(file):
 raw=file.read_bytes()
 e=ET.fromstring(raw)
 ids=[i.get('id') for i in e.iter() if i.get('id')]
 w,h=[unit(e.get(t)) for t in ['width','height']]
 el=Rsvg.Handle.new_from_data(raw)
 el.set_dpi(96)
 W,H=round(w),round(h)
 surf=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H)
 view=Rsvg.Rectangle();view.width=w;view.height=h
 if not el.render_document(cairo.Context(surf),view):raise ValueError('render')
 surf.flush()
 fileout=Path('rendered')/file.with_suffix('.png')
 fileout.parent.mkdir(parents=True,exist_ok=True)
 surf.write_to_png(str(fileout))
 data=surf.get_data().cast('B')
 a=bytes(data)[3::4]; count=len(a)-a.count(0)
 def px(x,y):
  n=4*(y*W+x);b,g,r,a=data[n:n+4];return [r,g,b,a]
 colors={}
 if W==224 and H==210:
  for k,x,y in [('silt',40,37),('cape',143,40),('pier',38,108),('ring',70,111),('dot',44,176)]:
   colors[k]=px(x,y)
  for k,x in [('Go',106),('ll',128),('er',149)]:
   region=[px(i,j) for i in range(x,x+21) for j in range(99,120)]
   p=max(region,key=lambda v:v[3])
   colors[k]=p
 return {'size':[w,h],'ids':ids,'duplicate':[i for i in set(ids) if ids.count(i)>1],'ink':count,'rgbaPremult':colors,'layer':[n.text for n in e.iter() if n.tag.endswith('}title')],'spans':[[n.get('id'),n.text,n.get('fill')] for n in e.iter() if n.tag.endswith('}tspan')],'attributes':{n.get('id'):n.attrib for n in e.iter() if n.get('id')}}
reports={}
for file in sorted(Path('.').rglob('*.svg')):
 try:reports[str(file)]=render(file)
 except Exception as exc:reports[str(file)]={'error':str(exc)};print('error',file,exc)
pal={}
for file in sorted(Path('.').glob('*/*.json')):
 d=json.load(file.open())
 if isinstance(d,dict) and 'colors' in d:pal[str(file)]=d
Path('native.json').write_text(json.dumps({'dpi':96,'rsvg':[Rsvg.MAJOR_VERSION,Rsvg.MINOR_VERSION,Rsvg.MICRO_VERSION],'files':reports,'palette':pal},ensure_ascii=False,indent=1))
print('rendered',len(reports),'palettes',len(pal),'duplicates',[n for n,x in reports.items() if x.get('duplicate')],'blank',[n for n,x in reports.items() if x.get('ink')==0])

