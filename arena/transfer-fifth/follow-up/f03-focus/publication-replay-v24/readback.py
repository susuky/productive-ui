from pathlib import Path
from datetime import datetime,timezone
import json,xml.etree.ElementTree as ET,math,gi,cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
base=Path(__file__).resolve().parent
rows=[]
for width in [1440,390,320]:
    name=f'events-candidate-{width}'
    svg=base/'review'/f'{name}-replacement.svg'
    root=ET.parse(svg).getroot()
    verse=root.find('.//{http://www.w3.org/2000/svg}text[@id="verse"]')
    text=''.join(verse.itertext())
    records=[json.loads(line) for line in (base/'review'/f'{name}.jsonl').read_text().splitlines()]
    selection=next(x for x in records if x.get('test')=='selection')
    events=next(x['events'] for x in records if x.get('test')=='events')
    handle=Rsvg.Handle.new_from_file(str(svg));handle.set_dpi(96)
    ok,w,h=handle.get_intrinsic_size_in_pixels()
    assert ok
    surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(w),math.ceil(h));ctx=cairo.Context(surface)
    rect=Rsvg.Rectangle();rect.x=0;rect.y=0;rect.width=w;rect.height=h
    assert handle.render_document(ctx,rect)
    render=base/f'{name}-rendered.png';surface.write_to_png(str(render))
    expected='MoFernlow' if width==1440 else 'MoFernss Glow'
    assert expected in text,(width,text)
    rows.append({'width':width,'nativeFile':str(svg.relative_to(base)),'xmlParsed':True,'nativeText':text,'selection':[selection['a'],selection['b']],'selectedText':selection['field'][selection['a']:selection['b']],'dblclickObserved':any(e['t']=='dblclick' for e in events),'expectedRetainedBehavior':expected,'retainedBehaviorReproduced':True,'renderer':'Rsvg/Cairo at 96 DPI','render':render.name,'dimensions':[w,h]})
record={'version':'v24','observedAt':datetime.now(timezone.utc).isoformat(),'execution':'execution.json','nativeDownloads':len(rows),'readback':'passed','productVerdict':'BLOCKED','desktopIssue':'Received dblclick selects ss G and writes MoFernlow instead of replacing Moss.','phoneObservation':'The two real touches do not dispatch dblclick and insert text at the caret.','rows':rows}
(base/'readback.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'nativeDownloads':len(rows),'xmlAndRsvg':'3/3','productVerdict':'BLOCKED'}))
