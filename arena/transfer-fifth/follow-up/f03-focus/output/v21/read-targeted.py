from pathlib import Path
import json,xml.etree.ElementTree as ET,math
import gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
import cairo
b=Path('.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/output/v21')
r=b/'after'
out=b/'targeted-renders'
out.mkdir(exist_ok=True)
rows=[]
for p in sorted(r.glob('*.json')):
 if p.name=='execution.json':continue
 events=json.loads(p.read_text())
 if not isinstance(events,list):continue
 by={e['name']:e['data'] for e in events}
 checks=[]
 def ck(name,a,e):checks.append({'name':name,'observed':a,'expected':e,'passed':a==e})
 ck('run completed without driver stop','STOP' in by,False)
 if p.name.startswith(('normal-','shifted-','mixed-','mixedShift-')):
  for name,d in by.items():
   if name.startswith('visible-'):
    n=len(d['boxes'])
    ck(name+' selection label',d['scope'],'Fill · '+str(n)+' selected' if n else 'Select a shape')
  target='kite' if p.name.startswith(('mixed-','mixedShift-')) else 'barge'
  native=r/(p.stem+'-after.svg')
  root=ET.parse(native).getroot()
  lookup={e.get('id'):e for e in root.iter() if e.get('id')}
  painted={x[0]:x[2] for x in by['painted']['geometry']}
  ck('native remaining selection fill',lookup[target].get('fill'),painted[target].get('fill'))
  fresh={x[0]:x[2] for x in by['fresh']['geometry']}
  ck('fresh receiver remaining selection fill',fresh[target].get('fill'),painted[target].get('fill'))
  for row in by['painted']['text']:
   ck('native unchanged text '+row[0],''.join(lookup[row[0]].itertext()),row[1])
 else:
  before=by['after-click'];after=by['after-key']
  start,end=before['sel'][:2]
  expected=before['value'][:start]+'8'+before['value'][end:]
  target='lines' if p.name.startswith('linehit-') else 'drift' if p.name.startswith('dyhit-') else 'word'
  native=r/(p.stem+'-click.svg')
  root=ET.parse(native).getroot()
  lookup={e.get('id'):e for e in root.iter() if e.get('id')}
  ck('focused input after child click',before['focus'],['text'])
  ck('next actual key',after['value'],expected)
  ck('caret after insertion',after['sel'][:2],[start+1,start+1])
  ck('native edited text',''.join(lookup[target].itertext()),expected)
  fresh={x[0]:x[1] for x in by['fresh']['text']}
  ck('fresh receiver edited text',fresh[target],expected)
 handle=Rsvg.Handle.new_from_file(str(native))
 handle.set_dpi(96)
 ok,w,h=handle.get_intrinsic_size_in_pixels()
 assert ok
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(w),math.ceil(h))
 rect=Rsvg.Rectangle()
 rect.x=0;rect.y=0;rect.width=w;rect.height=h
 assert handle.render_document(cairo.Context(surface),rect)
 render=out/(native.stem+'.png')
 surface.write_to_png(str(render))
 rows.append({'run':p.stem,'native':str(native.relative_to(b)),'render':str(render.relative_to(b)),'renderSize':[w,h],'checks':checks,'passed':all(x['passed'] for x in checks)})
result={'scope':'Author replay of independent v20 selection and hit routes on v21 build; fixed assertions derived from visible selection and actual next text action','groups':len(rows),'passed':sum(x['passed'] for x in rows),'failed':sum(not x['passed'] for x in rows),'nativeSVG':len(rows),'reader':'ElementTree + Rsvg/Cairo at 96 DPI','results':rows}
(b/'targeted-readback.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
print(json.dumps({k:v for k,v in result.items() if k!='results'},ensure_ascii=False))
assert result['failed']==0
