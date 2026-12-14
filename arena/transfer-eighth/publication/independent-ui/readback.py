"""Read real downloads without invoking a product or a score evaluator."""
import base64, csv, json, sqlite3, copy
from pathlib import Path
fixtures=Path('../../inputs')
output={}
def doc(f): return json.loads(f.read_text())
def rows(f):
    with f.open('r',encoding='utf-8-sig',newline='') as s:
        return list(csv.DictReader(s))
for id in ['i01','i02','i03','i25','i26','i30']:
    def f(s): return Path('downloads')/(id+'-a-'+s)
    a=output[id]={}
    if id in ('i01','i25'):
        start=doc(fixtures/'cue-desk/show.json')
        handoff=doc(f('show.json'))
        received=doc(f('continued.json'))
        sheet=rows(f('sheet.csv'))
        for j,out in enumerate((handoff,received)):
            expected=copy.deepcopy(start['cues'])
            expected[0]['note']+='\nGO after chime '+id+('\nSecond desk' if j else '')
            assert out['show']==start['show'] and out['cues']==expected
            assert out['nextCueId']==expected[j+1]['id']
            assert out['calledCueIds']==[v['id'] for v in expected[:1+j]]
            assert [e['id'] for e in out['history']][-1-j:]==out['calledCueIds']
        assert sheet==handoff['cues']
        a.update(csvRows=len(sheet),next=[x['nextCueId'] for x in [handoff,received]],receivedNote=received['cues'][0]['note'],called=received['calledCueIds'],orderAndOtherFields=True)
    elif id in ('i02','i26'):
        start=doc(fixtures/'tool-loans/sample.json')
        handoff=doc(f('library.json'))
        received=doc(f('continued.json'))
        sheet=rows(f('items.csv'))
        for state,asset in [(handoff,'T-016'),(received,'T-020')]:
            expected=copy.deepcopy(start)
            loan=next(l for l in expected['loans'] if l['id']=='L-008')
            next(i for i in loan['items'] if i['assetId']==asset)['returnedOn']=start['asOf']
            expected['history'].append(dict(type='return',loanId='L-008',assetId=asset))
            assert state==expected
        expectedRows=[(l['id'],l['memberId'],i['assetId'],l['borrowedOn'],l['dueOn'],i['returnedOn'] or '',l['note']) for l in handoff['loans'] for i in l['items']]
        assert [(r['Loan ID'],r['Member ID'],r['Asset tag'],r['Borrowed'],r['Due'],r['Returned'],r['Note']) for r in sheet]==expectedRows
        a.update(csvRows=len(sheet),loans=len(start['loans']),members=len(start['members']),assets=len(start['assets']),allFields=True,items=[s['loans'][0]['items'] for s in [handoff,received]])
    else:
        start=sqlite3.connect('file:'+str(fixtures/'sql-workspaces/fixtures/workshop.sqlite')+'?mode=ro',uri=True)
        schema='select type,name,sql from sqlite_master where type in ("table","view") order by type,name'
        objects=start.execute(schema).fetchall()
        original=start.execute('select name from people where person_id=8').fetchone()[0]
        a.update(original=original,objects=[d[:2] for d in objects])
        for js,sql,n,answer in [('workspace.json','query.sql',3,'Guest '+id),('continued.json','continued.sql',4,1)]:
            data=doc(f(js))
            db=sqlite3.connect(':memory:')
            db.deserialize(base64.b64decode(data['database']['base64']))
            assert db.execute(schema).fetchall()==objects
            for table in ('workshops','bookings'):
                assert db.execute('select * from '+table+' order by 1').fetchall()==start.execute('select * from '+table+' order by 1').fetchall()
            sample=start.execute('select * from people order by person_id').fetchall()
            sample[-1]=(8,'Guest '+id,sample[-1][-1])
            assert db.execute('select * from people order by person_id').fetchall()==sample
            q=data['queries']
            assert len(q)==n and q[2]['note']=='Handoff\nInés'
            if n==3: first=[(i['name'],i['note'],i['sql']) for i in q]
            else: assert [(i['name'],i['note'],i['sql']) for i in q[:3]]==first
            assert data.get('activeQueryId',data.get('currentQueryId'))==q[-1]['id']
            query=f(sql).read_text()
            assert query==q[-1]['sql']
            result=db.execute(query).fetchall()
            assert result==[(answer,)]
            a[js]=dict(drafts=[i['name'] for i in q],active=q[-1]['name'],sqlFile=sql,sql=query,answer=result,people=len(sample),otherTablesAndSchema=True)
            db.close()
        start.close()
    print(id,'readback ok')
print('sqlite',sqlite3.sqlite_version)
Path('events/readback.json').write_text(json.dumps(output,indent=2,ensure_ascii=False)+'\n')

