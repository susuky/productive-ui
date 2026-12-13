from pathlib import Path
import sys, json, xml.etree.ElementTree as ET
import gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
def readback(file):
    root=ET.parse(file).getroot()
    pick=lambda el: el.tag.split('}')[-1]
    xml=dict(size=[int(root.get(k)) for k in ['width','height']], layers=[g.findtext('{*}title') for g in root.findall('{*}g') if g.get('class')=='layer'],objects=[e.get('id','') for e in root.iter() if pick(e) in ('line','rect','text','ellipse','circle','path')],text=[e.text for e in root.iter() if pick(e)=='text'])
    pix=Rsvg.Handle.new_from_file(str(file)).get_pixbuf()
    png=file.name+'.png'
    pix.savev(str(file.parent/png),'png',[],[])
    raster=dict(size=[pix.get_width(),pix.get_height()],nontransparentPixels=sum(1 for a in pix.get_pixels()[3::4] if a),file=png)
    return dict(file=file.name,xml=xml,librsvg=raster)
dest=Path(sys.argv[1])
report=json.loads((dest/'canvas.json').read_text())
for record in report['records']:
    if 'file' in record:
        result=readback(dest/record['file'])
        record.update(result)
        record['mismatch']=[k for k,v in record['canvas'].items() if result['xml'][k]!=v]
        record['verdict']='FAIL' if record['mismatch'] else 'PASS'
report['verdict']='FAIL' if any(r.get('verdict')=='FAIL' for r in report['records']) else 'PASS'
def output(filename,data):
    Path(filename).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
output(dest/'readback.json',report)
if len(sys.argv)>2:
    output(sys.argv[2],[readback(Path(x)) for x in sys.argv[3:]])
print(json.dumps(report,ensure_ascii=False))
