from pathlib import Path
from xml.etree import ElementTree as ET
import cairo,os,json,gi
from PIL import Image
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
raw=Path(os.getenv('OUT','raw'))
report={}
for file in sorted(raw.glob('*/*.svg')):
 root=ET.parse(file).getroot()
 assert root.tag=='{http://www.w3.org/2000/svg}svg'
 handle=Rsvg.Handle.new_from_file(str(file))
 w,h=[int(float(root.attrib[attr].replace('px',''))) for attr in ['width','height']]
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h)
 cr=cairo.Context(surface)
 bounds=Rsvg.Rectangle();bounds.width=w;bounds.height=h
 assert handle.render_document(cr,bounds)
 png=file.with_suffix('.rsvg.png')
 surface.write_to_png(str(png))
 im=Image.open(png).convert('RGBA')
 ids=[el.attrib['id'] for el in root.iter() if 'id' in el.attrib]
 attrs={el.get('id'):el.attrib for el in root.iter() if el.get('id')}
 data={'size':[w,h],'layers':[el.text for el in root.findall('./{*}g/{*}title')],'duplicates':sorted({i for i in ids if ids.count(i)>1}),'attrs':attrs,'bbox':im.getbbox(),'png':str(png)}
 if w==204:
  pts=[(55,49),(150,49),(100,122),(37,122),(94,49),(183,49),(95,104),(37,114),(177,122),(197,146),(105,94)]
  data['pixels']={str(pt):im.getpixel(pt) for pt in pts}
  ref=['#1273A8','#1273A8','#E87439','#44BBA4','#142C48','#663F71','#233B29','#142C48']
  expected=[tuple(bytes.fromhex(c[1:]))+(255,) for c in ref]+[(0,0,0,0),(0,0,0,0)]
  if '-red' in file.stem:expected.append((255,0,0,255))
  data['pointsMatch']=all(im.getpixel(pt)==val for pt,val in zip(pts,expected))
 if w==196 and 'mixed' in str(file):
  data['pixels']={str(pt):im.getpixel(pt) for pt in [(32,22),(105,29),(89,24),(154,25)]}
  data['blueInk']=[sum(1 for c in im.crop(box).getdata() if c==(33,111,166,255)) for box in [(13,71,73,90),(17,93,70,111),(13,115,68,132)]]
 if w==210:data['pixels']={str(pt):im.getpixel(pt) for pt in [(74,76),(115,78),(155,49)]}
 report[str(file.relative_to(raw))]=data
(raw/'rendered.json').write_text(json.dumps(report,ensure_ascii=False,indent=1))
print('renders',len(report),'duplicates',[k for k,x in report.items() if x['duplicates']],'point deviations',[k for k,x in report.items() if x.get('pointsMatch')==False])
for name in ['mixed320/multi.svg','provided320/tags-red.svg','harbor390/green.svg','edges320/px.svg','oldEdges320/px.svg']:
 item=report[name]; print(name,item.get('pixels'),item.get('blueInk'),item['attrs'].get('quay'))

