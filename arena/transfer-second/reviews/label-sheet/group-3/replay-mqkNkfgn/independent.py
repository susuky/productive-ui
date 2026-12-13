from pathlib import Path
from contact import sheet,products,sizes
from copy import deepcopy
from xml.etree import ElementTree as ET
import json,re
def read(p):return json.loads(Path(p).read_text())
def write(p,data):Path(p).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def edit(project,id,**patch):
    q=deepcopy(project)
    next(x for p in q['pages'] for x in p['stickers'] if x['id']==id).update(patch)
    return q
def svg_check(path,page):
    tree=ET.parse(path).getroot()
    ns='{http://www.w3.org/2000/svg}'
    unit=[tree.get('width'),tree.get('height'),tree.get('viewBox')]
    groups=tree.findall(ns+'g')
    records={}
    for g,s in zip(groups,page['stickers']):
        rect=g.find(ns+'rect')
        t=[x.text for x in g.findall(ns+'text')]
        motif=g.find(ns+'g')
        shapes=[v.tag[len(ns):] for v in motif]
        kind='?'
        if shapes==['ellipse']*8+['circle']:kind='bloom'
        if shapes==['circle']*4 and [c.get('r') for c in motif]==['4','9','14','19']:kind='arc'
        if shapes==['path'] and 'Q' in motif[0].get('d',''):kind='spark'
        if shapes==['path']*3 and all('Z' in x.get('d','') for x in motif):kind='prism'
        transform=list(map(float,re.findall(r'-?\d+(?:\.\d+)?',g.get('transform',''))))
        observed={'geometry':transform+[float(rect.get(k)) for k in ('width','height')],'fill':rect.get('fill'),'motif':kind,'text':t}
        expected={'geometry':[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2,s['width'],s['height']],'fill':s['color'],'motif':s['motif'],'text':[x for x in [s['text'],s['date']] if x]}
        records[s['id']]={'equal':observed==expected,**observed}
    return {'file':str(path),'units':unit,'count':len(groups),'allMatch':unit==['210mm','297mm','0 0 210 297'] and len(groups)==len(page['stickers']) and all(v['equal'] for v in records.values()),'labels':records}
source=read('../../../original/sample.json')
common=edit(source,'studio-21',x=111,y=16,text='Studio pass · team B')
project=edit(common,'guest',width=87.5)
for a in products:
    base,case,recovery=Path('session')/a,Path('cases')/a,Path('recovery')/a
    jsons={base/'initial':source,base/'edited':common,base/'project':project,base/'roundtrip':project,base/'continued':edit(project,'guest',x=109),Path('touch')/a/'full':edit(source,'guest',x=109,y=107,width=87.5,height=39),case/'rotated':edit(source,'info',rotation=90),case/'unrotated':source,case/'overlap':edit(source,'studio-21',x=99),case/'overlap-undone':source,case/'margin':edit(source,'studio-21',y=4),case/'repaired':source}
    for file in ['undone-date','saved-spare','undo-import','back-to-saved','reimport']:
        jsons[recovery/file]=source
    jsons[recovery/'new-roundtrip']=read(recovery/'new-project.json')
    jsons[recovery/'new-date']=edit(source,'studio-21',date='2027-04-21')
    svgs={base/'Front':project['pages'][0],base/'Spare':source['pages'][1],case/'rotated':edit(source,'info',rotation=90)['pages'][0]}
    for size in sizes:
        prefix=Path('five')/a/size
        if (a,size)==('Q02','1440x900'):
            svgs[prefix]=common['pages'][0]
            prefix=Path('five-recheck')/a/size
        svgs[prefix]=common['pages'][0]
        jsons[prefix]=common
    result={'json':{str(k)+'.json':read(str(k)+'.json')==v for k,v in jsons.items()},'svg':{str(k):svg_check(str(k)+'.svg',v) for k,v in svgs.items()}}
    write(base/'independent.json',result)
    print(a,len(jsons),'JSON',[k for k,v in result['json'].items() if not v],len(svgs),'SVG',[k for k,v in result['svg'].items() if not v['allMatch']])
    sheet([case/(i+'.png') for i in ['rotated','overlap','margin','repaired']],2,case/'compare.png',720)
    sheet([Path('visual')/a/(i+'-pick.png') for i in sizes[1:]],4,base/'phone-selection.png')
    sheet([(Path('five')/a/(i+'-corrected.png')) for i in sizes[1:]],4,base/'phone-correction.png')
    sheet([(Path('five')/a/(i+'-viewer.png')) for i in sizes],5,base/'five-svgs.png',310)

