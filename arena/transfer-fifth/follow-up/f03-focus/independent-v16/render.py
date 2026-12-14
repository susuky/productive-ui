import gi,json,sys
from collections import Counter
from pathlib import Path
import xml.etree.ElementTree as ET
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
rd=Path("rendered")
rd.mkdir(exist_ok=True)
def render(p):
 root=ET.parse(p).getroot()
 assert root.tag=='{http://www.w3.org/2000/svg}svg'
 ids=[x.get('id') for x in root.iter() if x.get('id')]
 keys={x.get('id'):dict(x.attrib) for x in root.iter() if x.get('id')}
 layers=[x.findtext('{*}title') for x in root.findall('{*}g') if x.get('class')=='layer']
 pb=Rsvg.Handle.new_from_file(str(p)).get_pixbuf()
 w,h=pb.get_width(),pb.get_height()
 target=rd/(p.parent.name+'-'+p.stem+'.png')
 pb.savev(str(target),'png',[],[])
 state={'wh':[w,h],'layers':layers,'duplicates':[k for k,v in Counter(ids).items() if v>1],'n':len(ids),'art':str(target),'values':{k:v for k,v in keys.items() if k in ('plate','cobalt','foldTwo','arch','wave','born','next','last','vane','ship','svg_1','svg_2','ridge')}}
 if 'colored.svg' in p.name:
  mem=pb.get_pixels()
  def pixels(x,y):
   o=y*pb.get_rowstride()+x*pb.get_n_channels()
   return mem[o:o+4]
  state['text_ink']=[sum(1 for y in range(40,60) for x in range(start,end) if pixels(x,y)[:3]==bytes.fromhex('087976') and pixels(x,y)[3]>140) for start,end in [(12,29),(29,39),(39,64)]]
  state['core_fold']=[list(pixels(x,21)) for x in [80,145]]
 return state
out={}
for p in sorted(Path('.').glob('*/*.svg')):
 try:out[str(p)]=render(p)
 except Exception as e:out[str(p)]={'error':str(e)}
Path('rendered.json').write_text(json.dumps(out,indent=1,ensure_ascii=False))
print(len(out),'SVGs',[(k,v.get('error'),v.get('duplicates')) for k,v in out.items() if v.get('error') or v.get('duplicates')]);print({k:v['text_ink'] for k,v in out.items() if 'text_ink' in v})
