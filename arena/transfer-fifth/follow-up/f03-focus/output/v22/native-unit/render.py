#!/usr/bin/python3
from xml.etree import ElementTree as ET
from collections import Counter
from pathlib import Path
import json, cairo, gi, sys, math, re
from PIL import Image
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
dest=Path(sys.argv[1] if len(sys.argv)>1 else 'records')
previews=dest/'render96'
previews.mkdir(exist_ok=True)
report={}
for file in sorted([*dest.glob('*.svg'),*Path('.').glob('*.svg')]):
 item=report[file.name]={}
 try:
  data=file.read_bytes()
  svg=ET.fromstring(data)
  item['size']=[svg.get('width'),svg.get('height')]
  item['layers']=[n.text for n in svg.findall('.//{*}title')]
  ids=[e.get('id') for e in svg.iter() if e.get('id')]
  item['duplicates']=[k for k,v in Counter(ids).items() if v>1]
  item['elements']={e.get('id'):{**e.attrib,**({'text':''.join(e.itertext())} if e.tag.endswith(('text','tspan')) else {})} for e in svg.iter() if e.get('id')}
  item['bad']=[(e.get('id'),k,v) for e in svg.iter() for k,v in e.attrib.items() if 'NaN' in v or 'undefined' in v or (k in ['width','height','rx','ry'] and re.match(r'^-\d',v))]
  h=Rsvg.Handle.new_from_data(data);h.set_dpi(96)
  ok,x,y=h.get_intrinsic_size_in_pixels();assert ok
  item['pixels']=[x,y]
  surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(x),math.ceil(y))
  rect=Rsvg.Rectangle();rect.x=0;rect.y=0;rect.width=x;rect.height=y
  assert h.render_document(cairo.Context(surface),rect)
  png=previews/(file.stem+'.png')
  surface.write_to_png(str(png))
  img=Image.open(png).convert('RGBA')
  item['bbox']=img.getbbox()
  if img.size==(240,288):
   item['colors']={name:['#%02X%02X%02X'%rgb[:3] for rgb,n in Counter(c for c in img.crop(region).getdata() if c[3]>200).most_common(3)] for name,region in [('jade',(19,13,99,60)),('base',(22,86,77,119)),('roof',(122,10,209,49)),('tea',(110,78,230,103)),('leaf',(110,109,230,135))]}
 except Exception as e:
  item['error']=repr(e)
(dest/'independent-xml.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('Read',len(report),'SVGs',[(k,v.get('error'),v.get('bad'),v.get('duplicates')) for k,v in report.items() if v.get('bad') or v.get('error') or v.get('duplicates')])
for f in ['shift.svg','shift-u.svg','solo.svg','desktop-lines.svg']:
 print(f,report.get(f,{}).get('colors'))
