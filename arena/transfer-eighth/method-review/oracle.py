"""Run from method-review. Recompute user-visible records and operations from the public starter data."""
from pathlib import Path
import sqlite3, json, csv, copy, itertools, collections, datetime, sys
root=Path('..')
def read(p): return json.loads(Path(p).read_text())
def question(task,file):return read(root/'private'/task/file)
def source(task,file):return read(root/'inputs'/task/file)
def write(p,data):Path(p).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def orderfile(path):
    obs=read(path)
    tasks=['cue-desk','tool-loans','sql-workspaces']
    names=['release','candidate','no-skill','oil-ui']
    assert len(obs)==len({x['id'] for x in obs})==len({x['alias'] for x in obs})==36
    assert { (a['task'],a['condition'],a['repetition']) for a in obs }==set(itertools.product(tasks,names,range(1,4)))
    for w in range(1,13):
        wave=[a for a in obs if a['wave']==w]
        assert sorted(a['task'] for a in wave)==sorted(tasks)
        assert len({a['condition'] for a in wave})==3
        assert all(a['repetition']==(w-1)//4+1 for a in wave)
    bytask={}
    for t in tasks:
        bytask[t]=[]
        for r in range(1,4):
            group=sorted([a for a in obs if a['task']==t and a['repetition']==r],key=lambda a:a['position'])
            assert [a['position'] for a in group]==[1,2,3,4]
            bytask[t].append([a['condition'] for a in group])
        assert all(len({g.index(n) for g in bytask[t]})==3 for n in names)
    def summary(groups):
        positions={n:[sum(g[i]==n for g in groups) for i in range(4)] for n in names}
        before={a+' before '+b:sum(g.index(a)<g.index(b) for g in groups) for a,b in itertools.combinations(names,2)}
        adj={a+' -> '+b:sum(g.index(a)+1==g.index(b) for g in groups) for a,b in itertools.permutations(names,2)}
        return {'positions':positions,'before':before,'adjacent':adj}
    allgroups=sum(bytask.values(),[])
    report=summary(allgroups)
    assert all(x in (2,3) for v in report['positions'].values() for x in v)
    report['taskPrecedence']={t:summary(groups)['before'] for t,groups in bytask.items()}
    report['designated']=sum(36 if r['task']=='sql-workspaces' else 12 for r in obs)
    report['productChecks']=len(obs)*12
    report['visualScenes']=len(obs)*4*3
    report['pairsPerOutcome']=len(allgroups)*6
    return report
def cue():
    src=source('cue-desk','show.json')
    cues=copy.deepcopy(src['cues'])
    assert len(set(x['id'] for x in cues))==len(cues)==24
    def state(seq,called,nxt):return {'called':list(called),'next':nxt}
    def go(seq,called,nxt):
        return called+[nxt],seq[seq.index(nxt)+1]
    start=[q['id'] for q in cues]
    a=go(start,src['calledCueIds'],src['nextCueId'])
    b=go(start,*a)
    steps={'S0':state(start,[],src['nextCueId']),'twoCalls':state(start,*b),'undo':state(start,*a)}
    c=next(c for c in cues if c['id']=='C-006')
    c.update(trigger='Door closes — after 2 beats',action='Side light to 47%',note='Après la porte, wait.\n再等兩拍。')
    moving=next(c for c in cues if c['id']=='C-008')
    cues.remove(moving)
    cues.insert(cues.index(c),moving)
    order=[q['id'] for q in cues]
    atjump=b[0],c['id']
    h=go(order,*atjump)
    steps['order']=order
    steps['H']=state(order,*h)
    steps['reopenedUndo']=state(order,*atjump)
    steps['receivedTwoCallsAfterUndo']=state(order,*go(order,*go(order,*atjump)))
    phone=go(start,a[0],c['id'])
    steps['phoneBeforeTransfer']=state(start,*phone)
    steps['phoneAfterTransfer']=state(start,*go(start,*phone))
    computed={'show':src['show'],'cues':cues,'calledCueIds':h[0],'nextCueId':h[1]}
    assert computed==question('cue-desk','expected-H.json')
    steps['exactHContent']=True
    steps['visualFourth']=state(order,*go(order,*h))
    return steps
def loans():
    src=source('tool-loans','sample.json')
    s=(root/'inputs/tool-loans/product/sample.js').read_text().strip()
    assert src==json.loads(s.split('=',1)[1].rstrip(';'))
    assets={x['id'] for x in src['assets']}
    assert len(assets)==24 and len(src['members'])==12 and len(src['loans'])==8
    def stats(records):
        items=[i for l in records for i in l['items']]
        out=[i['assetId'] for i in items if i['returnedOn'] is None]
        assert set(out)<=assets and len(set(out))==len(out)
        return {'loanCount':len(records),'itemCount':len(items),'unreturnedItems':len(out),'availableAssets':len(assets-set(out)),'out':sorted(out)}
    orig=src['loans']
    today=src['asOf']
    opened=[l for l in orig if any(not i['returnedOn'] for i in l['items'])]
    result={'S0':stats(orig),'open':sorted(l['id'] for l in opened),'overdue':sorted(l['id'] for l in opened if l['dueOn']<today),'partial':sorted(l['id'] for l in opened if any(i['returnedOn'] for i in l['items'])),'completed':sorted(l['id'] for l in orig if l not in opened)}
    new={'memberId':'M-001','borrowedOn':today,'dueOn':'2026-12-21','note':'Bench repair, "blue"\nAprès la classe.','items':[{'assetId':i,'returnedOn':None} for i in ('T-002','T-003')]}
    loans=orig+[new]
    result['S3']=stats(loans)
    new['items'][0]['returnedOn']=today
    result['firstPartial']=stats(loans)
    new['items'][0]['returnedOn']=None
    assert stats(loans)==result['S3']
    new['items'][1]['returnedOn']=today
    result['H']=stats(loans)
    h={k:v for k,v in result['H'].items() if k!='out'}
    assert dict(sourceLoans=orig,newLoan=new,**h)==question('tool-loans','expected-H.json')
    result['exactHContent']=True
    new['items'][1]['returnedOn']=None
    assert stats(loans)==result['S3']
    for i in new['items']:i['returnedOn']=today
    result['bothReturned']=stats(loans)
    result['afterNextMember']=stats(loans+[{'memberId':'M-008','items':[{'assetId':'T-003','returnedOn':None}]}])
    native=read('native-loans.json')
    assert native['loans'][1:]==src['loans'] and native['members']==src['members'] and native['assets']==src['assets'] and native['asOf']==today
    assert native['loans'][0]=={'id':'L-009','memberId':'M-003','borrowedOn':today,'dueOn':'2026-12-21','note':'研習，借出\nÉté','items':[{'assetId':'T-004','returnedOn':None}]}
    with open('native-items.csv',newline='',encoding='utf8') as f: rows=list(csv.DictReader(f))
    assert len(rows)==12
    for row,(l,i) in zip(rows,((l,i) for l in native['loans'] for i in l['items'])):
        assert (row['Loan ID'],row['Member ID'],row['Asset tag'],row['Borrowed'],row['Due'],row['Returned'],row['Note'])==(l['id'],l['memberId'],i['assetId'],l['borrowedOn'],l['dueOn'],i['returnedOn'] or '',l['note'])
    result['nativeTL02JSONLoans']=len(native['loans'])
    result['nativeTL02CSVDataRows']=len(rows)
    return result
def sql():
    fixtures=root/'inputs/sql-workspaces/fixtures'
    qs=question('sql-workspaces','queries.json')
    def rows(db,sql):return [dict(r) for r in db.execute(sql)]
    def snap(db):
        assert db.execute("SELECT type FROM sqlite_schema WHERE name='confirmed_roster'").fetchone()[0]=='view'
        return {n:rows(db,'SELECT * FROM '+n) for n in ['people','workshops','bookings','confirmed_roster']}
    def explore(ext):
        db=sqlite3.connect(':memory:');db.row_factory=sqlite3.Row
        if ext=='sql':db.executescript((fixtures/'workshop.sql').read_text())
        else:
            origin=sqlite3.connect('file:'+str(fixtures/'workshop.sqlite')+'?mode=ro',uri=True)
            origin.backup(db)
            origin.close()
        raw=snap(db)
        start=rows(db,qs['A']['originalSQL'])
        beforeB=rows(db,qs['B']['currentSQL'])
        st,query=qs['C']['currentSQL'].split(';',1)
        db.execute(st);db.commit()
        changed=rows(db,query)
        post=snap(db)
        result={'A':rows(db,qs['A']['currentSQL']),'B':rows(db,qs['B']['currentSQL']),'C':changed}
        assert [x['booking_id'] for x,y in zip(raw['bookings'],post['bookings']) if x!=y]==[105]
        assert post['people']==raw['people'] and post['workshops']==raw['workshops']
        assert changed==[{'booking_id':105,'status':'confirmed','paid_twd':900,'note':'已補款, café'}]
        assert rows(db,qs['B']['currentSQL'].replace('ORDER BY booking_id;','ORDER BY booking_id DESC;'))==result['B'][::-1]
        for data in [raw,post]:
            people={p['person_id']:p['name'] for p in data['people']}
            expected=sorted((b['person_id'],people[b['person_id']],b['paid_twd'],b['workshop_id']) for b in data['bookings'] if b['status']=='confirmed')
            assert expected==sorted((b['person_id'],b['name'],b['paid_twd'],b['workshop_id']) for b in data['confirmed_roster'])
        db.close()
        return {'original':raw,'H':post,'resultsOriginalA':start,'resultsAfter':result},beforeB
    data,before=explore('sqlite')
    assert explore('sql')==(data,before)
    assert data==question('sql-workspaces','expected-H.json')
    return {'bothInputsAndAllExpectedFields':True,'rows':{s:{'counts':{k:len(v) for k,v in data[s].items()},'sumPaid':sum(x['paid_twd'] for x in data[s]['bookings'])} for s in ['original','H']},'originalA':data['resultsOriginalA'],'originalBIds':[x['booking_id'] for x in before],'after':data['resultsAfter']}
if __name__=='__main__':
    record={'cue':cue(),'loans':loans(),'sql':sql(),'firstPlan':orderfile(root/'preparation/method-first-draft/assignments.json')}
    print(json.dumps(record,ensure_ascii=False,indent=2))
    write('oracle-evidence.json',record)

