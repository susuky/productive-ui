from pathlib import Path
from datetime import datetime,timezone
import json,xml.etree.ElementTree as ET,math,gi,cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
base=Path(__file__).resolve().parent
review=base/'review/save-replay';renders=base/'renders';renders.mkdir(exist_ok=False)
ns='{http://www.w3.org/2000/svg}';rows=[];native=[]
for f in sorted(review.glob('*.json')):
 data=json.loads(f.read_text())
 if 'steps' not in data:continue
 assert not data.get('issue'),(f,data.get('issue'))
 assert not data['errors'],(f,data['errors'])
 steps={s['n']:s for s in data['steps']}
 def line(s):return next(x['content'] for x in s['items'] if x.get('type')=='text' and x.get('id')=='tidal')
 active=data['id'].startswith('active')
 before=steps.get('redo') or steps['undo'];direct=steps['direct ke']
 lost=line(before)==line(direct)
 if active:assert lost,data['id']
 for d in data['downloads']:
  p=review/d['file'];root=ET.parse(p).getroot();text=''.join(root.find('.//'+ns+'text[@id="tidal"]').itertext()).replace('\n','').replace('\r','')
  step=steps['committed'] if d['n']=='before' else direct if d['n']=='direct' else steps['reenter go']
  assert text==line(step),(p,text,line(step))
  handle=Rsvg.Handle.new_from_file(str(p));handle.set_dpi(96);ok,w,h=handle.get_intrinsic_size_in_pixels();assert ok
  surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(w),math.ceil(h));ctx=cairo.Context(surface)
  rect=Rsvg.Rectangle();rect.x=0;rect.y=0;rect.width=w;rect.height=h;assert handle.render_document(ctx,rect)
  output=renders/(p.stem+'.png');surface.write_to_png(str(output))
  native.append({'file':str(p.relative_to(base)),'text':text,'xmlParsed':True,'renderer':'Rsvg/Cairo 96 DPI','render':str(output.relative_to(base)),'dimensions':[w,h]})
 rows.append({'id':data['id'],'viewport':data['wh'],'activeTextRequired':active,'textBeforeTyping':line(before),'textAfterTyping':line(direct),'typed':'ke','inputLost':lost,'savedSelection':steps['saved']['sel'],'focusAfterTyping':direct['focus'],'nativeFiles':[d['file'] for d in data['downloads']]})
assert len(native)==36 and len(rows)==12,(len(native),len(rows))
record={'version':'v25','observedAt':datetime.now(timezone.utc).isoformat(),'execution':'execution.json','productVerdict':'BLOCKED','nativeDownloads':36,'xmlAndIndependentRendering':'36/36','requiredActiveTypingCases':9,'lostContinuationCases':sum(x['inputLost'] and x['activeTextRequired'] for x in rows),'explicitExitControls':3,'rows':rows,'native':native}
(base/'readback.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:record[k] for k in ['productVerdict','nativeDownloads','xmlAndIndependentRendering','requiredActiveTypingCases','lostContinuationCases','explicitExitControls']}))
