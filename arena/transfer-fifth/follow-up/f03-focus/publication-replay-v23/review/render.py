from pathlib import Path
import gi, cairo, math, json, re, collections, xml.etree.ElementTree as ET
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
root=Path('rendered');root.mkdir(exist_ok=True)
records=[]
logs=[json.loads(f.read_text()) for f in Path('runs').glob('*.json')]
downloads={item['file']:dict(item,run=log['tag']) for log in logs for item in log['downloads']}
errors=[]
for f in sorted(Path('files').iterdir()):
 data=dict(downloads.get(str(f),{'file':str(f)}))
 try:
  if f.suffix=='.json':
   data['palette']=json.loads(f.read_text())
   assert data['palette']=={'name':'Fjord '+f.stem.split('-')[1],'colors':['#4281EA','#41D7AA']}
  else:
   doc=ET.parse(f).getroot()
   ids=[t.attrib.get('id') for t in doc.iter() if t.get('id')]
   assert len(ids)==len(set(ids)), 'duplicate id'
   assert 'NaN' not in f.read_text() and 'undefined' not in f.read_text(), 'invalid value'
   assert not any(el.get(k,'').startswith('-') for el in doc.iter() for k in ['rx','width','ry','height']), 'negative dimension'
   handle=Rsvg.Handle.new_from_file(str(f));handle.set_dpi(96)
   ok,w,h=handle.get_intrinsic_size_in_pixels()
   assert ok and w>0 and h>0, 'No intrinsic size'
   w,h=round(w),round(h)
   surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h)
   viewport=Rsvg.Rectangle();viewport.width=w;viewport.height=h
   assert handle.render_document(cairo.Context(surface),viewport)
   png=root/(f.stem+'.png');surface.write_to_png(str(png));surface.flush()
   pixels=bytes(surface.get_data());n=sum(i>0 for i in pixels[3::4])
   data.update(viewport=[w,h],png=str(png),inkPixels=n,layers=[x.text for x in doc.findall('.//{*}title')],elements={t.get('id'):{'type':t.tag.split('}')[-1],**t.attrib,**({'text':''.join(t.itertext())} if t.tag.endswith('text') or t.tag.endswith('tspan') else {})} for t in doc.iter() if t.get('id')})
   if w==218 and h==161:
    pix=collections.Counter((pixels[k+2],pixels[k+1],pixels[k]) for y in range(53,108) for x in range(9,101) if pixels[(k:=4*(w*y+x))+3]>170)
    data['letterRegion']=pix.most_common(4)
   assert n or f.stem.endswith('blank'),'empty render'
 except Exception as ex:
  data['error']=str(ex);errors.append([str(f),str(ex)])
 records.append(data)
Path('downloads.json').write_text(json.dumps(records,indent=1,ensure_ascii=False))
print('SVG/JSON',collections.Counter(Path(d['file']).suffix for d in records),'unrecorded',[d['file'] for d in records if not d.get('original')],'errors',errors[:10])
for d in records:
 if d['file'] in ['files/multi-320-shift.svg','files/pal-390-reimport.svg','files/lines-320-navigated.svg','files/base-320-mm.svg']: print(d['file'],d.get('viewport'),d.get('letterRegion'))
