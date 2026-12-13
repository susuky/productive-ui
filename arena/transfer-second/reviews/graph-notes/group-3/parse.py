import json,re,shlex,struct,xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter
here=Path(__file__).resolve().parent
root=here.parent.parent
def read(p):return p.read_text(encoding='utf8')
def parse(p):return json.loads(read(p))
def output(p,m):p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
spec=parse(root/'review.json')
order=[x['alias'] for x in parse(root/'comparison.json')['groups'][2]['entries']]
dot=read(root/'original/exhibit.dot')
revised=dot.replace('review_design [label="Review"]','review_design [label="Copy review"]').replace('  graph [rankdir=LR]','  graph [rankdir=LR]\n  // 保留展覽交接註記 · preserve me')
labels=dict(re.findall(r'^\s*(\w+)\s+\[label="([^"]+)"\]',revised,re.M))
edges=sorted(re.findall(r'^\s*(\w+)\s*->\s*(\w+)',revised,re.M))
def portable(f,target,mode):
    data=parse(f)
    notes=dict(data.get('notes',{}))
    notes={k:(v[0] if isinstance(v,list) and len(v)==1 else v) for k,v in notes.items()}
    expected=spec['noteInputs'].copy()
    if mode=='phone': expected['review_access']+='\n已交接'
    if mode=='one':expected.pop('review_access')
    return dict(file=str(f.relative_to(here)),exactDOT=data['dot']==target,exactNotes=notes==expected,actual=notes,selection=data.get('selected'),view=data.get('view'),sourceComment='保留展覽交接註記 · preserve me' in data['dot'],sourceEdges=sorted(re.findall(r'^\s*(\w+)\s*->\s*(\w+)',data['dot'],re.M))==edges)
def exportcheck(p):
    r={}
    for fmt in ['svg','png','json','xdot','plain','ps']:
        f=p/('output.'+fmt)
        if not f.exists():continue
        entry={'filename':read(p/(f.name+'.meta.txt'))}
        if fmt=='png':
            with f.open('rb') as img:img.seek(16);entry['dimensions']=struct.unpack('>II',img.read(8))
            entry['independentPage']=(p/'png-opened.png').exists()
        else:
            if fmt=='svg':
                svg=ET.parse(f);g=svg.findall('.//{*}g')
                n={x.find('{*}title').text:x.find('{*}text').text for x in g if x.get('class')=='node'}
                e=[tuple(x.find('{*}title').text.split('->')) for x in g if x.get('class')=='edge']
                entry['independentPage']=(p/'svg-opened.png').exists()
            elif fmt=='json':
                product=parse(f)
                items={v['_gvid']:v for v in product['objects'][product.get('_subgraph_cnt',0):]}
                n={v['name']:v['label'] for v in items.values()}
                e=[(items[v['tail']]['name'],items[v['head']]['name']) for v in product['edges']]
            elif fmt=='plain':
                lines=[shlex.split(line) for line in read(f).splitlines()]
                n={v[1]:v[6] for v in lines if v[0]=='node'}
                e=[(v[1],v[2]) for v in lines if v[0]=='edge']
            elif fmt=='xdot':
                source=read(f);n={k:v for k,v in labels.items() if re.search(r'^\s*'+re.escape(k)+r'\s+\[',source,re.M) and v in source}
                e=re.findall(r'^\s*(\w+)\s*->\s*(\w+)',source,re.M)
            elif fmt=='ps':
                source=read(f);n={k:v for k,v in labels.items() if '% '+k+'\n' in source and '('+v+')' in source};e=re.findall(r'^% (\w+)->(\w+)',source,re.M)
            entry.update(nodes=n,edges=sorted(e),exactLabels=n==labels,exactEdges=sorted(e)==edges,revise='revise' in read(f))
        r[fmt]=entry
    return r
output(here/'expected.dot.json',dict(labels=labels,edges=edges,expectedDOT=revised))
for a in order:
    p=here/'journey'/a
    results=dict(handoff=portable(p/'transfer.json',revised,'both'),phone=portable(p/'phone-transfer.json',revised,'phone'),firstDownloads=exportcheck(p),formats=exportcheck(here/'details'/a))
    entries=[]
    for w,h in spec['viewports']:
        f=here/'matrix'/a/(str(w)+'x'+str(h)); item={'size':[w,h]}
        if (f/'transfer.json').exists():item['export']=portable(f/'transfer.json',dot,'one')
        if (f/'events.json').exists():item['events']=parse(f/'events.json')
        entries.append(item)
    results['matrix']=entries
    for w in [390,1440]:
        f=here/'compat'/a/('file-'+str(w)+'-echo-transfer.json')
        if f.exists():results['reopened'+str(w)]=portable(f,revised,'both')
    f=here/'compat'/a/'sharing-1440.dot'
    if f.exists():results['downloadDOT']=read(f)==revised
    out=here/'details'/a/'parsed.json';output(out,results)
    print(a,[(k,results[k]['exactDOT'],results[k]['exactNotes']) for k in ['handoff','phone']],[(k,v.get('exactLabels'),v.get('exactEdges'),v.get('revise')) for k,v in results['formats'].items()],results.get('downloadDOT'))
    for item in entries:
        print(' -',item['size'],item.get('export',{}).get('exactDOT'),item.get('export',{}).get('exactNotes'),[(x['k'],x.get('issue')) for x in item.get('events',[]) if not x.get('ok')])
