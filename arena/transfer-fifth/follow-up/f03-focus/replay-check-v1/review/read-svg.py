from pathlib import Path
from xml.etree import ElementTree as ET
import json
root=Path(__file__).parent
def xml(p):
    r=ET.parse(p).getroot()
    assert r.tag=='{http://www.w3.org/2000/svg}svg'
    return {e.get('id'):dict(e.attrib,content=e.text) for e in r.iter() if e.get('id')}
result={}
for p in sorted(root.glob('*/*.svg')):
    items=xml(p)
    result[str(p.relative_to(root))]=items
    assert {'tag','seal','ribbon','pin'}<=items.keys()
    if p.name=='colored.svg':
        ref=xml(root/'translucent.svg')
        for name,obj in ref.items():
            if name=='tag':obj['fill']='#9648D2'
            if name=='ribbon':obj['d']='m16,104l170,0l-20,18l20,18l-170,0l0,-36z'
            assert items[name]==obj, (p,name)
        trace=json.loads((p.parent/'trace.json').read_text())
        refshape=trace['events'][0]['shapes']
        for event in trace['events']:
            for name,s in event['shapes'].items():
                t=dict(refshape[name])
                if name=='tag' and event['name'] in ['applied','redone','saved']:t['fill']='rgb(150, 72, 210)'
                assert {k:v for k,v in t.items() if k!='screen'}=={k:v for k,v in s.items() if k!='screen'}, (p,event['name'],name)
    if p.name=='first.svg':
        assert items['svg_1']['content']=='A臺B灣Z'
    if p.name=='second.svg' and p.parent.name.endswith('1440'):
        assert items['svg_1']['content']=='A臺B灣ZQ'
    if p.name=='continued.svg' and '-base-' not in p.parent.name:
        assert items['svg_1']['transform']=='matrix(1 0 0 1 1 0)' and items['seal']['cx']=='151' and items['svg_1']['content']=='A臺B灣Z'
(root/'xml-observations.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(len(result),'SVG downloads,',sum('-test-' in k for k in result),'candidate,',len(list(root.glob('*/*.png'))),'screens')
