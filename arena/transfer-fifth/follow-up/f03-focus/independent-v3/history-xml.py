#!/usr/bin/python3
import json
from pathlib import Path
import xml.etree.ElementTree as ET
import gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
from PIL import Image
def render(data):
    p=Rsvg.Handle.new_from_data(data).get_pixbuf()
    return Image.frombytes('RGBA',(p.get_width(),p.get_height()),p.get_pixels(),'raw','RGBA',p.get_rowstride())
def shapes(root):
    return [e for e in root.iter() if e.tag.split('}')[-1] in ['rect','circle','path','text','line','ellipse','polygon','polyline','image','use']]
rows=[]
for series in ('behavior','second-history','initial-history','reduced','single'):
    for report in sorted(Path(series).glob('*/report.json')):
        d=json.loads(report.read_text())
        docs=[]
        for f in sorted(report.parent.glob('*.svg')):
            b=f.read_bytes()
            nodes=shapes(ET.fromstring(b))
            ids=[n.get('id') for n in nodes]
            img=render(b)
            img.save(f.with_suffix('.rsvg.png'))
            ref=ET.parse('../../../private/svg/fixtures/tags.svg').getroot()
            original=shapes(ref)
            if len(nodes)==4:
                original[0].set('x',nodes[0].get('x','16'))
                original[1].set('cy',nodes[1].get('cy','49'))
            ET.register_namespace('','http://www.w3.org/2000/svg')
            want=render(ET.tostring(ref,encoding='utf-8'))
            different=sum(a!=b for a,b in zip(img.getdata(),want.getdata())) if img.size==want.size else -1
            rec=dict(file=str(f),ids=ids,ids_preserved=ids==['tag','seal','ribbon','pin'],duplicates=sorted({x for x in ids if ids.count(x)>1}),x=nodes[0].get('x') if nodes else None,cy=nodes[1].get('cy') if len(nodes)>1 else None,changed_pixels_at_read_coordinates=different,objects=[dict(e.attrib) for e in nodes])
            rows.append(rec);docs.append(rec)
        (report.parent/'xml.json').write_text(json.dumps(docs,indent=2,ensure_ascii=False)+'\n')
Path('history-xml.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n')
lines=['檔案\t各圖形 ID\t矩形 x\t圓形 cy\t同座標像素差']
for r in rows:
    lines.append('\t'.join([r['file'],','.join(r['ids']),str(r['x']),str(r['cy']),str(r['changed_pixels_at_read_coordinates'])]))
Path('history-xml.tsv').write_text('\n'.join(lines)+'\n')
print('\n'.join(lines))
