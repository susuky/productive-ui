from pathlib import Path
import json,csv,re,sys
from collections import Counter
from datetime import datetime,timezone
O=Path(__file__).resolve().parent
base=O.parents[1]
def j(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))
source=j(base/'original/sample.json')
expected=j(base/'judging/expected-H.json')
aliases=['Y12','Y29','Y28','Y09']
today=source['asOf']
due='2026-12-21'
original_ids={x['id'] for x in source['loans']}
def byid(a):
    return sorted(a,key=lambda x:x['id'])
def analyze(p):
    data=j(p)
    l=data['loans']
    new=[x for x in l if x['id'] not in original_ids]
    orig=[x for x in l if x['id'] in original_ids]
    items=[i for loan in l for i in loan['items']]
    active=[i['assetId'] for i in items if i['returnedOn'] is None]
    avail=sorted(set(x['id'] for x in data['assets'])-set(active))
    return dict(file=p.relative_to(O).as_posix(),sourcePreserved=(byid(data['assets'])==byid(source['assets']) and byid(data['members'])==byid(source['members']) and byid(orig)==byid(source['loans']) and data['asOf']==today),assets=len(data['assets']),members=len(data['members']),asOf=data['asOf'],loans=len(l),items=len(items),out=len(active),available=len(avail),availableIds=avail,duplicates=[k for k,v in Counter(active).items() if v>1],new=new,history=data['history'],complete=sorted(x['id'] for x in l if all(i['returnedOn'] for i in x['items'])),partial=sorted(x['id'] for x in l if all(z in [bool(i['returnedOn']) for i in x['items']] for z in (True,False))),overdue=sorted(x['id'] for x in l if x['dueOn']<today and any(not i['returnedOn'] for i in x['items'])),dueToday=sorted(x['id'] for x in l if x['dueOn']==today and any(not i['returnedOn'] for i in x['items'])))
def csvcheck(p,H):
    with p.open('r',encoding='utf-8-sig',newline='') as f:
        r=csv.DictReader(f)
        rows=list(r)
        cols=r.fieldnames
    mapping=[['Loan ID','Loan','loanId'],['Member ID','memberId'],['Asset tag','Asset ID','assetId','Tool ID'],['Borrowed','Borrowed on','borrowedOn'],['Due','Due on','dueOn'],['Returned','Returned on','returnedOn'],['Note','note']]
    fields=[next((c for c in cols if c.lower() in [x.lower() for x in group]),None) for group in mapping]
    def flat(loans):
        return [(l['id'],l['memberId'],item['assetId'],l['borrowedOn'],l['dueOn'],item['returnedOn'] or '',l['note']) for l in loans for item in l['items']]
    got=[tuple(row.get(k) for k in fields) for row in rows]
    target=flat(source['loans']+[{**expected['newLoan'],'id':H['new'][0]['id']}])
    return dict(file=p.relative_to(O).as_posix(),columns=cols,fields=fields,count=len(rows),sameAll=Counter(got)==Counter(target),sourceRows=sum((Counter(got)&Counter(flat(source['loans']))).values()),missing=list((Counter(target)-Counter(got)).elements()),extra=list((Counter(got)-Counter(target)).elements()),values=got)
def events(c):
    return [s['label'] for s in c['states']]
def inspect(a,dirs):
    d=O/'core'/a
    parsed={'alias':a,'at':datetime.now(timezone.utc).isoformat(),'attempts':{},'calculated':{}}
    for folder in dirs:
        f=d/folder/'observations.json'
        if not f.exists():continue
        rec=j(f)
        for k,c in rec['checks'].items():
            ent={'evidence':str(f.relative_to(O)),'at':c['started'],'end':c.get('completed'),'states':events(c),'attempt':folder,'interruption':c.get('interruption'),'files':{},'findings':c['findings'],'screens':[(f.parent/x).relative_to(O).as_posix() for x in c['screens']],'viewport':c.get('viewport')}
            for name in c['files']:
                p=f.parent/name
                key=name.split('-northbank.')[0] if name.endswith('.json') else 'csv'
                if name.endswith('.json'):
                    ent['files'][key]=analyze(p)
                elif name.endswith('.csv'):
                    ent['files'][key]=csvcheck(p,parsed['calculated']['08-H'])
            if 'keyboardJourney' in c:
                w=c['keyboardJourney']
                ent['keyboard']={'operations':len(w),'tabs':sum(x.startswith(('Shift+Tab','Tab')) for x in w),'entries':sum('keyboard text' in x for x in w),'confirm':sum(x.startswith('Enter') for x in w),'actions':w}
            if 'cost' in c:
                ent['taps']={name:sum(x.startswith('tap ') for x in seq) for name,seq in c['cost'].items()}
            if 'reopen' in c:
                ent['reopen']=c['reopen']
            parsed['attempts'].setdefault(k,[]).append(ent)
            parsed['calculated'].update({(folder[:3]+'-'+key if key.startswith('phone') else key):v for key,v in ent['files'].items()})
    return parsed
def conclusions(a):
    folders=sorted(x.name for x in (O/'core'/a).glob('*') if x.is_dir())
    parsed=inspect(a,folders)
    print(a)
    for k,arr in parsed['attempts'].items():
        z=arr[-1]
        print(k,('done' if z['end'] else str(z['interruption'])[:150]),z.get('keyboard',{}).get('operations',''),z.get('taps',''),str(z.get('findings',''))[:200])
    data=parsed['calculated']
    issues={}
    def compare(key,mode):
        z=data[key]
        exp=[]
        if mode=='csv':
            if not z['sameAll']:issues[key]=z
            return
        if mode.startswith('legacy'):
            exp=[dict(memberId='M-003',borrowedOn=today,dueOn=due,note='研習，借出\nÉté.',items=[dict(assetId='T-004',returnedOn=(today if mode=='legacy-return' else None))])]
        if mode=='keys':
            exp=[dict(memberId='M-007',borrowedOn=today,dueOn=due,note='',items=[dict(assetId=x,returnedOn=None) for x in ['T-002','T-009']])]
        if mode in ['S3','T2','H','both','next']:
            exp=[{**expected['newLoan'],'items':[dict(assetId='T-002',returnedOn=today if mode in ['T2','both','next'] else None),dict(assetId='T-003',returnedOn=today if mode in ['H','both','next'] else None)]}]
        if mode=='next':
            exp.append(dict(memberId='M-008',borrowedOn=today,dueOn=due,note='',items=[dict(assetId='T-003',returnedOn=None)]))
        def norm(a):
            def order(l):
                return {'memberId':l['memberId'],'borrowedOn':l['borrowedOn'],'dueOn':l['dueOn'],'note':l['note'],'items':sorted(l['items'],key=lambda i:i['assetId'])}
            return sorted([order(x) for x in a],key=lambda x:x['memberId'])
        reasons=[]
        if not z['sourcePreserved']:reasons.append('source')
        if norm(z['new'])!=norm(exp):reasons.append('edit')
        if z['duplicates']:reasons.append('simultaneous physical copies')
        if mode=='S0' and z['history']!=source['history']:reasons.append('changed history')
        z['expectedState']=mode
        z['matches']=not reasons
        if reasons:issues[key]=[reasons,z['new']]
    wants={'01-inventory':'S0','02-legacy':'legacy','02-upgraded':'legacy','02-return':'legacy-return','02-undo':'legacy','03-S3':'S3','04-keyboard':'keys','05-unavailable':'S0','05-empty':'S0','05-duplicate':'S0','06-first-return':'T2','06-undo':'S3','06-repeated-return':'T2','07-reopened':'T2','07-undo':'S3','07-corrected':'H','08-H':'H','csv':'csv','10-received':'H','10-undo':'S3','10-first':'T2','10-complete':'both','10-next':'next','10-reopened':'next'}
    for w in [390,320]:
        for name,mode in [('checked','S3'),('partial','T2'),('send','S3'),('received','S3'),('final','H')]:
            wants[str(w)+'-phone-'+name]=mode
    for key,mode in wants.items():
        if key in data:compare(key,mode)
    parsed['missingDownloads']=sorted(set(wants)-set(data))
    if '02-legacy' in data and '02-undo' in data:
        parsed['identicalLegacyReopenAndUndo']=all(j(O/data['02-legacy']['file'])==j(O/data[key]['file']) for key in ['02-upgraded','02-undo'])
    if all(k in data for k in ['02-legacy','02-upgraded','02-undo']):
        legacy=j(O/data['02-legacy']['file'])
        parsed['migration']={}
        for key in ['02-upgraded','02-undo']:
            compared=j(O/data[key]['file'])
            parsed['migration'][key]={'legacyFieldsEqual':all(compared.get(k)==v for k,v in legacy.items()),'addedFields':{k:v for k,v in compared.items() if k not in legacy}}
    parsed['issues']=issues
    print('files',len(data),'missing',parsed['missingDownloads'],'mismatch',str(issues)[:500],'legacy',parsed.get('identicalLegacyReopenAndUndo'))
    if 'csv' in data:print(data['csv']['columns'])
    if '08-H' in data:print('H',data['08-H']['history'])
    if '--save' in sys.argv:
        with (O/'core'/a/'parsed.json').open('x') as f:json.dump(parsed,f,ensure_ascii=False,indent=2)
for a in aliases:
    if (O/'core'/a).exists() and (a in sys.argv or 'all' in sys.argv):conclusions(a)

