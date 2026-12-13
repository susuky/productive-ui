import json,xml.etree.ElementTree as ET
from pathlib import Path
out={}
for path in sorted(Path('v6').glob('*/draw/')):
    events=json.loads((path/'events.json').read_text())
    assert events.get('completed') and not events['errors'],events.get('error')
    save={}
    for name in ['line','undone','redone']:
        root=ET.parse(path/(name+'.svg'))
        obj=[e for e in root.iter() if e.tag.split('}')[-1] in ('line','rect','circle','path','text')]
        save[name]=[e.attrib for e in obj]
        assert [x.get('id') for x in obj][:4]==['teak','lagoon','estuary','pier']
        assert len(obj)==(4 if name=='undone' else 5)
        if name!='undone':
            e=obj[-1]
            assert e.tag.endswith('}line')
            assert [float(e.get(k)) for k in ('x2','y2')]==[float(e.get('x1'))+40,float(e.get('y1'))+20]
    assert save['line']==save['redone']
    out[path.parent.name]=save
Path('native-drawing.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
for w,rows in out.items():print(w,rows['line'][-1])
