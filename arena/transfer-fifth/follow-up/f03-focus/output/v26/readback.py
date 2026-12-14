from pathlib import Path
from datetime import datetime, timezone
import json, xml.etree.ElementTree as ET, math, gi, cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
base=Path(__file__).resolve().parent
out=base/'renders';out.mkdir(exist_ok=False)
ns='{http://www.w3.org/2000/svg}'
rows=[]
for area in ['candidate','fresh']:
 for svg in sorted((base/area).glob('*.svg')):
  root=ET.parse(svg).getroot()
  verse=root.find('.//'+ns+'text[@id="verse"]')
  text=''.join(verse.itertext()).replace('\n','').replace('\r','')
  expected='Reed BayDawn RidgeMist Pinq'
  if '-continued' in svg.name: expected+='ke'
  if area=='fresh': expected+='ke!'
  assert text==expected,(str(svg),text,expected)
  spans=list(verse)
  assert [(s.get('id'),s.get('x'),s.get('y'),s.get('dy')) for s in spans]==[('reed1','20','82',None),('reed2','32',None,'1.5em'),('reed3','16','140',None)]
  assert verse.get('fill')=='#20314e'
  assert root.find('.//'+ns+'rect[@id="box"]').get('fill')=='#275c43'
  handle=Rsvg.Handle.new_from_file(str(svg));handle.set_dpi(96)
  ok,w,h=handle.get_intrinsic_size_in_pixels();assert ok and w==220 and h==180
  surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(w),math.ceil(h));ctx=cairo.Context(surface)
  rect=Rsvg.Rectangle();rect.x=0;rect.y=0;rect.width=w;rect.height=h
  assert handle.render_document(ctx,rect)
  render=out/(area+'-'+svg.stem+'.png');surface.write_to_png(str(render))
  rows.append({'file':str(svg.relative_to(base)),'text':text,'expected':expected,'textMatched':True,'positionsAndColorsPreserved':True,'xmlParsed':True,'renderer':'Rsvg/Cairo 96 DPI','dimensions':[w,h],'render':str(render.relative_to(base))})
assert len(rows)==27,len(rows)
record={'observedAt':datetime.now(timezone.utc).isoformat(),'nativeDownloads':len(rows),'xmlAndIndependentRendering':'27/27','rows':rows}
(base/'readback.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'nativeDownloads':len(rows),'xmlAndIndependentRendering':'27/27'}))
