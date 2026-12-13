"""Audit final anonymous records. Run python3 audit.py reviews/<task>/group-N ... from arena/transfer-third."""
from pathlib import Path
import csv, json, re, sys
from decimal import Decimal
from collections import Counter
from datetime import datetime,timezone
from copy import deepcopy
from PIL import Image
out=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
def typed(a,b):
    if type(a)!=type(b):return False
    if isinstance(a,dict):return a.keys()==b.keys() and all(typed(a[k],b[k]) for k in a)
    if isinstance(a,list):return len(a)==len(b) and all(typed(x,y) for x,y in zip(a,b))
    return a==b
def write(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
protocol=load(Path('protocol.json'))
views={'%dx%d'%tuple(v):tuple(v) for v in protocol['viewports']}
recipes={p.stem:load(p) for p in [*Path('inputs/kitchen-batch/samples').glob('*.json'),Path('judging/kitchen-batch/lime-egg.json')]}
plan={'chicken-rice':3,'egg-rice':1,'tofu-soup':2,'mushroom-omelet':2}
def expected(choices):
    qty=Counter()
    for key,number in choices.items():
        for line in recipes[key]['ingredients']:
            qty[tuple(line[k] for k in ('itemId','name','variant','unit'))]+=Decimal(str(line['quantity']))*number/recipes[key]['servings']
    return qty
plans={'initialTotals':plan,'eggRiceThree':dict(plan,**{'egg-rice':3}),'withoutSoup':{k:v for k,v in plan.items() if k!='tofu-soup'},'receiving':dict(plan,**{'egg-rice':3,'lime-egg':1})}
amounts={k:expected(v) for k,v in plans.items()}
constants=load(Path('judging/kitchen-batch/kitchen-expectations.json'))
assert all({i+'|'+u:n for (i,_,_,u),n in amounts[k].items()}=={a:Decimal(v) for a,v in constants[k].items()} for k in amounts)
def kitchen(f):
    if f.suffix=='.csv':
        with f.open(encoding='utf-8-sig',newline='') as fp:
            rows=list(csv.reader(fp))
        label='initialTotals'
        if re.search('egg3|eggRiceThree|-three',str(f)):label='eggRiceThree'
        if re.search('removed|withoutSoup',str(f)):label='withoutSoup'
        if re.search('receiving|-phone.csv|-reopen.csv|/(390|320)x[0-9]+.csv',str(f)):label='receiving'
        got={(i,n,v,u):Decimal(q) for i,n,v,q,u in rows[1:]}
        return label,rows[0]==['itemId','name','variant','quantity','unit'] and len(rows)==len(got)+1 and got==amounts[label]
    o=load(f)
    if 'ingredients' in o:return 'original recipe',typed(o,recipes['egg-rice'])
    items={a['id']:a for a in o['recipes']}
    schedule={(x if isinstance(x,str) else x['id']):(o['portions'][x] if isinstance(x,str) else x['servings']) for x in o['plan']}
    return 'full work',len(o['plan'])==4 and len(o['recipes'])==5 and typed(items,recipes) and schedule==plan and o.get('activeId',o.get('active'))=='egg-rice'
seed=load(Path('inputs/room-ledger/samples/evening-shift.json'))
def room(f):
    obj=load(f)
    def changed(changes={},selection='f3-lounge',undo=None):
        a=deepcopy(seed)
        a.update(selectedId=selection,undo=undo)
        for x in a['rooms']:
            if x['id'] in changes:x['status'],x['note']=changes[x['id']]
        return a
    baseUndo={k:seed['rooms'][-1][k] for k in ('id','status','note')}
    complete={'f3-lounge':('完成','已補杯子')}
    status={
        'start':seed,
        'importUndo':changed({'f3-303':('待檢','補水')},'f3-303'),
        'edited':changed({'f3-lounge':('待修','補杯子，剩 3 個\n窗邊 🌿')},undo=baseUndo),
        'undo':changed(),
        'lounge':changed(complete,undo=baseUndo),
        'both':changed({**complete,'f3-306':('完成','門窗正常')},'f3-306',{'id':'f3-306','status':'待檢','note':''}),
        'finalUndo':changed(complete,'f3-306')}
    name=f.stem
    if re.search('filter|lounge-[23]F|04-[23]F',name):
        floor='2F' if '2F' in name or 'filtered2' in name else '3F'
        filt={'floor':floor,'status':'待修' if floor=='2F' else '待檢'}
        active='f'+floor[0]+'-lounge' if 'lounge' in name or 'filtered' in name else ('f2-203' if floor=='2F' else 'f3-301')
        return 'filter '+floor,typed(obj,dict(seed,filters=filt,selectedId=active))
    if name.endswith('-after-next'):
        state=changed({'f3-lounge':('待修','補杯子，剩 3 個\n窗邊 🌿'),'f3-306':('完成','門窗正常')},undo={'id':'f3-306','status':'待檢','note':''})
        return 'extra next room',typed(obj,state)
    if re.search('import(ed)?-undo',name):label='importUndo'
    elif re.search('return-.+-undo|desktop-undo|^12-undo',name):label='finalUndo'
    elif re.search('undo|undone',name):label='undo'
    elif re.search('upgrade|original-export|install|unchanged|^input$',name):label='start'
    elif 'lounge' in name:label='lounge'
    elif re.search('back|to-desktop|return-|finished|^12-received|desktop$',name):label='both'
    else:label='edited'
    return label,typed(obj,status[label])
doc=load(Path('inputs/json-notes/samples/bookmobile.json'))
doc.update(onDuty='詠芯',extraStops=[dict(open=True,name='書店',copies=1.25)])
assert typed(doc,load(Path('judging/json-notes/judging-input.json')))
paths=load(Path('judging/json-notes/review.json'))['bookPaths']
def notes(f):
    a=load(f); target=deepcopy(doc)
    if re.search('input-raw|raw-start|raw-initial',f.stem):return 'input', typed(a,target)
    receiving=bool(re.search('return-raw|raw-final|work-phone|work-to-desktop|-back',f.stem))
    count=8 if receiving else 7
    target['route']='冬日巡迴 📚'
    target['branches'][1]['stops'][1]['books'][0]['copies']=count
    if 'work' not in f.stem and not f.stem.endswith('-back'):return 'raw '+str(count),typed(a,target)
    wanted={'west':'西區已取一本' if receiving else '西區留三本','east':'東區只展示'}
    marks=a['bookmarks']
    valid=len(marks)==2 and all(any(typed(b['path'],paths[k]) and b['note']==note for b in marks) for k,note in wanted.items())
    return 'work '+str(count),typed(a['document'],target) and valid and typed(a.get('selectedPath',a.get('selection',a.get('selected'))),paths['west'])
def originals(p,task,g):
    if task=='kitchen-batch':
        if g==1:return [*p.rglob('*.csv'),*(p/'flow').glob('*-work.json'),*(p/'flow').glob('*-recipe.json')]
        return [f for f in (p/'downloads').rglob('*') if f.suffix in ('.csv','.json')]
    if task=='room-ledger':
        if g==1:return [f for f in [*p.rglob('*-export.json'),*p.rglob('*-to-phone.json'),*p.rglob('*-to-desktop.json'),*p.glob('steps/V??-after-next.json')] if '-failure-' not in f.stem]
        if g==2:return list((p/'downloads').rglob('*.json'))
        return list((p/'workflow').rglob('*-download.json'))
    if g==3:return list(p.glob('*/V*.json'))
    if g==1:return [*p.glob('V*/*-raw.json'),*p.glob('V*/*-work-*.json')]
    return list((p/'downloads').rglob('*.json'))

def audit(p):
    t=p.parent.name
    num=int(p.name[-1])
    v,f,r=(load(p/(name+'.json')) for name in ('visual-first','first-judgments','functions'))
    j=f['groups'][0]
    checks=load(Path('judging')/t/'checks.json')['checks']
    before=v['judgedAt'];after=f['judgedAt']
    rec=dict(task=t,group=num,visualAt=before,operationalAt=after,judgmentOrder=before<after and j['visualOrder']==v['visualOrder'],issues=[],products={},downloads={})
    evidence=set(v['evidence']+j['evidence'])
    for category in ('visual','ease','overall'):
        ranks=j[category+'Order'];rec[category]=ranks
        if sorted(sum(ranks,[]))!=sorted(r['products']) or not j[category+'Reason']:rec['issues'].append(category+' coverage')
    for a,product in r['products'].items():
        tests=product['checks'];frames={}
        rec['products'][a]={'frames':frames,'checks':{}}
        for i,c in enumerate(tests):
            evidence.update(c['evidence'])
            rec['products'][a]['checks'][str(i+1)]={'status':c['status'],'observations':len(c['evidence'])}
            if c['number']!=i+1 or c['check']!=checks[i] or not c['evidence'] or not c['actual'] or c['status'] not in ('passed','failed','blocked'):rec['issues'].append(a+' check '+str(i+1))
        if len(tests)!=12:rec['issues'].append(a+' count')
        for dim,wh in views.items():
            frames[dim]={}
            for label in ('initial','active','received-first'):
                if label=='received-first':
                    if wh[0]>400:continue
                    paths=[e for e in tests[10 if t=='kitchen-batch' else 9]['evidence'] if dim in e and 'received-first.png' in e and e.endswith('.png')]
                else:
                    stem=a+'-'+dim+'-'+label+'.png'
                    if t=='json-notes' and num==1:paths=[a+'/'+dim+'-'+label+'.png']
                    else:paths=[folder+'/'+stem for folder in ('visual','retry','retry2') if (p/folder/stem).is_file()][:1]
                if len(paths)!=1:rec['issues'].append([a,dim,label,paths]);continue
                path=paths[0]
                with Image.open(p/path) as img:
                    if img.size!=wh:rec['issues'].append([path,'dimensions',img.size])
                frames[dim][label]=path
    missing=[s for s in evidence if not (p/s).exists()]
    if missing:rec['issues'].append(['missing',missing])
    rec['references']=len(evidence)
    parser={'kitchen-batch':kitchen,'room-ledger':room,'json-notes':notes}[t]
    for file in sorted(originals(p,t,num)):
        name=str(file.relative_to(p))
        try:kind,matches=parser(file)
        except Exception as error:kind,matches=str(error),False
        rec['downloads'][name]={'expected':kind,'matches':matches}
        if not matches:rec['issues'].append([name,kind])
    write(out/(t+str(num)+'.json'),rec)
    counts=Counter(c['status'] for row in r['products'].values() for c in row['checks'])
    print(t,num,dict(counts),len(rec['downloads']),'downloads',rec['references'],'refs','ordered',rec['judgmentOrder'],'issues',len(rec['issues']),rec['issues'][:8])
for s in sys.argv[1:]:audit(Path(s))
