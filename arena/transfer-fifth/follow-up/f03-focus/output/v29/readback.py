from pathlib import Path
from datetime import datetime,timezone
import json,xml.etree.ElementTree as ET
import cairo,gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
base=Path(__file__).resolve().parent
renders=base/'native-readback';renders.mkdir(exist_ok=False)
files=[base/'orchard.svg',base/'old-orchard.svg']
for folder in ['before-interrupted','after-interrupted','select-entry','app']:files.extend(sorted((base/folder).glob('*/*.svg')))
rows=[]
for file in files:
 root=ET.parse(file).getroot();nodes={e.get('id'):e for e in root.iter() if e.get('id')}
 assert root.get('width')=='218' and root.get('height')=='178',file
 for key in ['crate','plum','orchard','lemon','almond','apple','plain','seedpod','kernel']:assert key in nodes,(file,key)
 trace=file.parent/'trace.json';expected=None
 if trace.is_file():
  row=json.loads(trace.read_text())
  expected=next((row.get(key) for key in ['branch','redone','typed','saved'] if isinstance(row.get(key),dict) and 'raw' in row[key]),None)
  if expected:
   assert any(''.join(e.itertext())==expected['raw'] for e in root.iter() if e.tag.endswith('}text')),(file,expected['raw'])
   for id,text,x,y,dy,fill in expected['spans']:
    node=nodes[id];assert (node.text,node.get('x'),node.get('y'),node.get('dy'),node.get('fill'))==(text,x,y,dy,fill),(file,id)
 handle=Rsvg.Handle.new_from_file(str(file));handle.set_dpi(96);ok,w,h=handle.get_intrinsic_size_in_pixels();assert ok and (w,h)==(218,178)
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,218,178);rect=Rsvg.Rectangle();rect.x=rect.y=0;rect.width=w;rect.height=h
 assert handle.render_document(cairo.Context(surface),rect)
 output=renders/(str(file.relative_to(base)).replace('/','-')+'.png');surface.write_to_png(str(output))
 rows.append({'file':str(file.relative_to(base)),'xmlParsed':True,'expectedTextAndSpans':expected is not None,'rsvgRendered':True,'width':w,'height':h})
(base/'native-readback.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'passed':len(rows),'total':len(rows),'rows':rows},indent=2)+'\n')
print('Native SVG readback:',len(rows),'passed')
