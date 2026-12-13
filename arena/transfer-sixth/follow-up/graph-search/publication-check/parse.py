from pathlib import Path
from PIL import Image
from xml.etree import ElementTree as ET
import json
base=Path(__file__).parent
read=lambda p:json.loads((base/p).read_text())
rows=[]
expected_edges=sorted(['pier->east','pier->west','west->kiln','east->sail','kiln->sail'])
expected_nodes=sorted(['pier','west','east','sail','kiln'])
for row in read('published-handoff.json')['rows']:
    w=row['w']
    xml=ET.parse(base/row['svg'])
    groups=lambda item:[i.findtext('{*}title') for i in xml.findall('.//{*}g') if i.get('class')==item]
    labels=[i.text for i in xml.findall('.//{*}text')]
    with Image.open(base/row['png']) as png:
        rgb=png.convert('RGB')
        size=rgb.size
        dark=sum(1 for pixel in rgb.getdata() if max(pixel)<96)
    graph=read(row['json'])
    names={i['_gvid']:i['name'] for i in graph['objects']}
    edges=sorted(names[i['tail']]+'->'+names[i['head']] for i in graph['edges'])
    review=read(row['saved'])
    source=read('published-'+str(w)+'.json')['expected']
    checks={'SVG identifiers':sorted(groups('node'))==expected_nodes,'SVG directed edges':sorted(groups('edge'))==expected_edges,'two Gate labels':labels.count('Gate')==2,'PNG painted':min(size)>40 and dark>80,'JSON nodes':sorted(names.values())==expected_nodes,'JSON directed edges':graph['directed'] and edges==expected_edges,'review':review=={'engine':'neato','dot':source,'selected':'west','notes':{'east':row['east'],'west':row['west']}}}
    for method in ['file','review-url','graph-url']:
        handed=read('published-handoff-'+str(w)+'-'+method+'-graph-review.json')
        checks[method]=handed==review if method!='graph-url' else handed['notes']=={} and handed['dot']==source and handed['engine']=='neato'
    d={'w':w,'checks':checks,'PNG':{'size':size,'darkPixels':dark},'SVG':{'names':groups('node'),'edges':groups('edge'),'labels':labels},'JSON':edges}
    print(w,checks,d['PNG']);rows.append(d)
with (base/'decoded.json').open('x') as f: json.dump(rows,f,indent=2,ensure_ascii=False)
