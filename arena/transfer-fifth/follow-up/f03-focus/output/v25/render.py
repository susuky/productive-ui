#!/usr/bin/python3
import cairo,gi,xml.etree.ElementTree as ET,sys,json,re
from pathlib import Path
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
folder=Path(sys.argv[1]); out=folder/'renders';out.mkdir(exist_ok=True)
read=[]
for f in sorted(folder.glob('*.jsonl')):
 for row in f.read_text().splitlines():
  j=json.loads(row)
  if j.get('test')=='download': read.append((folder/j['name'],j.get('suggested')))
if folder.name=='final':
 for f in sorted([*Path('final-events').glob('events-candidate-*.jsonl'),*Path('final-fields').glob('attributes-*.jsonl')]):
  for row in f.read_text().splitlines():
   j=json.loads(row)
   if j.get('test')=='download': read.append((f.parent/j['name'],j.get('suggested')))
read += [(Path('tide.svg'),'input'),(Path('upstream.svg'),'untitled.svg'),(Path('direct.svg'),'tide.svg')]
records=[]
for path,name in read:
 try:
  doc=ET.parse(path);root=doc.getroot()
  lookup={e.attrib['id']:e for e in root.iter() if e.attrib.get('id')}
  assert len(lookup)==len([e for e in root.iter() if e.attrib.get('id')])
  ids=['oak','iris','bay'] if 'tide' in lookup else ['pine1','pine2','pine3']
  parent=lookup['tide' if 'tide' in lookup else 'verse']
  assert [e.get('id') for e in parent]==ids
  rows=[lookup[id].text for id in ids]
  coords=[{a:lookup[id].get(a) for a in ('x','y','dy','fill') if lookup[id].get(a)!=None} for id in ids]
  if 'tide' in lookup:
   kind='imu' if 'history' in path.stem else 'base' if '-undo' in path.stem or path.parent==Path('.') else 'edit'
   prefix='ZR' if path.name.startswith('fresh-') else ''
   expected=['Azul Noon',prefix+{'imu':'海灣R Cove','base':'Lime Cove','edit':'Mint! Cove'}[kind],'Otter Lake']
   assert rows==expected, (rows,expected)
   assert [(p.get('x'),p.get('y'),p.get('dy')) for p in coords]==[('19','66',None),('28',None,'1.55em'),('15','121',None)]
   assert [p.get('fill') for p in coords]==(['#458261']*3 if kind=='imu' else ['#1449ad',None,'#314061'])
   assert lookup['list'].text=='WispMint' and lookup['list'].get('x')=='15 27 38 49 18 32 43 54'
   assert lookup['list'].get('y')=='195 195 195 195 219 219 219 219'
   limits=[(45,72),(73,99),(101,126)]
  else:
   if path.parent.name=='final-fields':
    assert rows==['Rose Quiet','Moss Glow','Tree Fox']
    assert lookup['fir247'].get('class')=='blue8' and 'fir' not in lookup
   else: assert rows==['Rose Quiet','Fern Glow' if '1440' in path.name else 'MoFernss Glow','Tree Fox']
   limits=[(104,130),(131,155),(157,182)]
  handle=Rsvg.Handle.new_from_file(str(path));handle.set_dpi(96)
  valid,w,h=handle.get_intrinsic_size_in_pixels();assert valid
  assert (int(w),int(h))==((234,238) if 'tide' in lookup else (236,242))
  surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,int(w),int(h));cr=cairo.Context(surface)
  area=Rsvg.Rectangle();area.x=area.y=0;area.width=w;area.height=h
  assert handle.render_document(cr,area)
  surface.flush();raw=surface.get_data();stride=surface.get_stride()
  boxes=[]
  for start,stop in limits:
   pix=[(x,y) for y in range(start,stop) for x in range(int(w)) if raw[stride*y+x*4+3]>20]
   assert pix
   xs,ys=zip(*pix);boxes.append([min(xs),min(ys),max(xs),max(ys)])
  png=out/(path.stem+'.png');surface.write_to_png(str(png))
  records.append(dict(file=str(path),suggested=name,dimensions=[w,h],rows=rows,attributes=coords,inkBounds=boxes,png=str(png)))
 except Exception as exc:
  print('STOP',path,exc);raise
report=dict(backend='librsvg %d.%d, Cairo %s'%(Rsvg.MAJOR_VERSION,Rsvg.MINOR_VERSION,cairo.cairo_version_string()),dpi=96,rendered=len(records),originals=len(read)-3,records=records)
(folder/'readback.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(report['backend'], '96dpi',len(records),len(records)-3,'editor downloads + 3 original inputs',records[0]['inkBounds'])
