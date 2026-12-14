"""Read the actual trial outputs. Run from any directory with optional blind-task root and evidence directory."""
import csv, json, sys, copy
from pathlib import Path
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
out=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else Path(__file__).resolve().parent
def read(f): return json.loads(f.read_text(encoding='utf-8-sig'))
def save(f,d): f.write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
O=read(root/'judging/oracle.json')
S=read(root/'original/session.json')['regions']
U=read(root/'judging/upgrade-session.json')
def ids(rs): return {r['id']:r for r in rs}
def altered(rows,id,**patch):
    return [{**r,**patch} if r['id']==id else r for r in rows]
def ms(r): return [r['startMs'],r['endMs'],r['endMs']-r['startMs']]
def parse(a):
    d=out/'core'/a
    report={}
    def session(branch,name,expected):
        data=read(d/branch/(name+'.json'))
        data=data.get('session',data)
        regions=data['regions']
        metadata={k:data.get(k) for k in O['expectedMetadata']}
        history=data.get('history',[])
        indexed=ids(regions)
        actual={r['id']:{k:r.get(k) for k in expected[0]} for r in regions}
        report[branch+'/'+name]={
            'count':len(regions),'unique':len(indexed)==len(regions),'integerMs':all(type(r[k])==int for r in regions for k in ['startMs','endMs']),
            'recordsEqual':len(regions)==len(expected) and all(all(indexed.get(r['id'],{}).get(k)==v for k,v in r.items()) for r in expected),
            'metadataEqual':metadata==O['expectedMetadata'],'history':[[h.get('type'),h.get('id')] for h in history],
            'times':{r['id']:ms(r) for r in regions}}
        return data
    for branch in ['SR01','SR02-03','SR04','SR05','SR06','SR07','SR08-10','SR11','SR12']:
        log=read(d/branch/'log.json')
        if log['failed']:raise RuntimeError(branch+' '+log['failed'][:220])
        if log['errors']:print(a,branch,log['errors'])
    u=U['regions']; u1=u+[ids(S)['R04']];u2=[r for r in u1 if r['id']!='R06']
    for name,want in [('starter-U',u),('U',u),('undo-1',u1),('undo-2',u2),('undo-3',S)]: session('SR01',name,want)
    def entries(branch):return [v for v in read(d/branch/'log.json')['log'] if type(v)==dict]
    def captures(branch):return {e['name']:e for e in entries(branch) if 'name' in e}
    report['SR02/rows']=[v for v in entries('SR02-03') if 'rows' in v]
    m=read(d/'SR02-03/media.json')
    def phase(n):return [x for x in m['rows'] if x['phase']==n]
    def time(n,ev):return [x['ms'] for x in phase(n) if x['event']==ev]
    report['SR03/media']={k:{ev:time(k,ev) for ev in ['play','playing','pause','seeked','waiting']} for k in ['play','seek-R02','preview-R03','seek-R03','normal-R03']}
    report['SR03/media']['previewClock']=[x['ms'] for x in phase('preview-R03') if x['event']=='tick' and not x['paused']]
    report['SR03/media']['durationMs']=m['durationMs']
    report['SR03/media']['rate']=m['rate']
    exact=altered(S,'R04',startMs=5073,endMs=10041)
    for branch in ['SR04','SR11','SR12']:
        result=[]
        for name in ['body','start','end']:
            item=read(d/branch/(name+'.json'))
            events=item['events']
            down=next(e for e in events if e['type']=='pointerdown')
            up=next(e for e in events if e['type']=='pointerup')
            counts={k:sum(e['type']==k and e['trusted'] for e in events) for k in sorted(set(e['type'] for e in events))}
            result.append(dict(part=name,down=[down['x'],down['y']],release=[up['x'],up['y']],originMs=[down['axis']['originMs'],up['axis']['originMs']],span=up['axis']['spanMs'],width=up['axis']['width'],observed=ms(item['post']),events=counts,**{k:item.get(k) for k in ['expected','error','epsilon','invariant','unchanged','complete','pass']}))
        report[branch+'/gestures']=result
        if branch=='SR04':
            s,e,_=result[-1]['observed']
            session(branch,'after-drags',altered(S,'R04',startMs=s,endMs=e))
        else:
            session(branch,'corrected',exact)
            report[branch+'/ui']=captures(branch)['corrected']['visibleText']
    for name in ['valid','invalid-1','invalid-2','invalid-3','invalid-4','reopened']: session('SR05',name,exact)
    session('SR05','restored',S)
    report['SR05/entered']=[e for e in entries('SR05') if 'attempt' in e]
    report['SR06/intent']={k:v['values'].get('note') for k,v in captures('SR06').items()}
    for name in ['committed','cancelled']: session('SR06',name,altered(S,'R03',note='East gate draft 47'))
    rail=next(r for r in read(d/'SR07/added.json')['regions'] if r['label']=='Rail')
    report['SR07/rail']=rail
    first={'id':rail['id'],'label':'Rail','startMs':11231,'endMs':12367,'note':'Platform'}
    edited={**first,'note':'Platform 2'}
    for step,rows in [('added',S+[first]),('edited',S+[edited]),('removed',S),('restored',S+[edited])]:session('SR07',step,rows)
    report['SR07/tabPath']=[[e['tabTo'],len(e['visited'])-1] for e in entries('SR07') if 'tabTo' in e]
    for name,want in [('H','H'),('received','H'),('one-undo','afterUndo'),('continued','continued')]:session('SR08-10',name,O[want])
    report['SR08-10/filter']={k:captures('SR08-10')[k]['values'].get('find') for k in ['H-filter','CSV-filter','received']}
    with (d/'SR08-10/H.csv').open(encoding='utf-8-sig',newline='') as f:
        rows=list(csv.DictReader(f))
    parsed=[{k.lower():str(v).replace('\r\n','\n').replace('\r','\n') for k,v in r.items()} for r in rows]
    actual=[{k:r[k.lower()] for k in ['id','label','startMs','endMs','note']} for r in parsed]
    for r in actual:
        for k in ['startMs','endMs']:r[k]=int(r[k])
    target=[{k:r[k] for k in ['id','label','startMs','endMs','note']} for r in O['H']]
    report['SR09/csv']={'allRowsEqual':len(actual)==5 and ids(actual)==ids(target),'rows':actual}
    save(d/'parsed.json',report)
    print(a,'metadata / records / integer / uniqueness discrepancies',[(k,v) for k,v in report.items() if type(v)==dict and any(v.get(x)==False for x in ['metadataEqual','integerMs','unique','recordsEqual','allRowsEqual'])])
    print('gestures',[(k,[x['pass'] for x in v]) for k,v in report.items() if k.endswith('/gestures')])
    print('media',[(k,v.get('pause'),v.get('seeked'))for k,v in report['SR03/media'].items() if type(v)==dict])
    print('navigation',report['SR06/intent'],'keyboard',report['SR07/tabPath'],'filters',report['SR08-10/filter'],'history',report['SR08-10/H']['history'])
if __name__=='__main__':
    for a in ['W30','W32','W14','W25']:
        if (out/'core'/a/'SR12/log.json').exists():
            try:parse(a)
            except Exception as error: print(a,'incomplete',repr(error))