from pathlib import Path
import json,xml.etree.ElementTree as ET,gi,cairo,collections,re
from PIL import Image
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
def write(name,d):
 Path(name).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def parse(f):
 root=ET.parse(f).getroot()
 ids=[s.attrib['id'] for s in root.iter() if 'id' in s.attrib]
 record={'size':[root.attrib['width'],root.attrib['height']],'duplicate':sorted(k for k,v in collections.Counter(ids).items() if v>1),'layers':[s.find('{*}title').text for s in root.findall('{*}g') if s.find('{*}title') is not None]}
 record['items']={s.attrib['id']:{k:v for k,v in s.attrib.items() if k!='id'}|({'text':''.join(s.itertext()),'tspan':len(s.findall('{*}tspan'))} if s.tag.endswith('text') else {}) for s in root.iter() if 'id' in s.attrib}
 h=Rsvg.Handle.new_from_file(str(f));w,ht=map(int,record['size'])
 output=Path('render')/f.with_suffix('.png');output.parent.mkdir(parents=True,exist_ok=True)
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,ht);ctx=cairo.Context(surface)
 bounds=Rsvg.Rectangle();bounds.x=bounds.y=0;bounds.width=w;bounds.height=ht
 record['render']=bool(h.render_document(ctx,bounds))
 surface.write_to_png(str(output))
 with Image.open(output) as im:
  record['ink']=im.getbbox()
  if w==208 and ht==192:
   record['pixels']=[im.getpixel(x) for x in [(35,30),(105,30)]]
 return record
files={};errors=[]
for f in [Path('Cove.svg'),Path('Grove.svg'),Path('Quay.svg'),Path('Fruit.svg')]+sorted(Path('.').glob('*/*.svg')):
 try:
  files[str(f)]=parse(f)
 except Exception as e:errors.append([str(f),str(e)])
write('parsed.json',{'files':files,'errors':errors})
print('parsed',len(files),'errors',errors,'duplicates',[(k,v['duplicate'])for k,v in files.items() if v['duplicate']])
print('rendered',sum(x['render'] for x in files.values()),'without ink',[k for k,v in files.items() if not v.get('ink')])
shots={}
for w in [1440,390,320]:
 source='doc'+('3' if w==1440 else '2')+'-files-'+str(w)
 results=[]
 for d in map(json.loads,open(source+'/downloads.jsonl')):
  row=files[d['file']];results.append([d['suggested'],row['size'],row['layers'],row['items'].get('bar',{}).get('y'),row['items'].get('box',{}).get('x')])
 print('documents',w,results)
 for tag in ['multi','painted','restored','repainted','individual']:
  f=Path('color-work-'+str(w));tr={q['tag']:q for q in map(json.loads,open(f/'trace.jsonl'))}
  with Image.open(f/(tag+'.png')) as im:
   sample=[]
   for id in ['drum','bar']:
    x,y,b,h=next(s['screen']for s in tr[tag]['shape'] if s['id']==id)
    sample.append(im.getpixel((int(x+b/2),int(y+h/2))))
   shots[str(w)+'-'+tag]=sample
 for tag in ['recolored','single']:
  sample=files['color-work-'+str(w)+'/'+tag+'.svg']['pixels'];shots[str(w)+'-rsvg-'+tag]=sample
 print('ID',w,files['focus-dupTab-'+str(w)+'/unique.svg']['items'].keys())
write('pixels.json',shots)
print('pixels',shots)

