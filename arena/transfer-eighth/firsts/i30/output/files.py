import json,sqlite3,base64,pathlib
out=pathlib.Path('output')
for w in [320,390,1440]:
 for kind in ['', 'continued-']:
    filename=out/('final-%s-%sworkshop.sqlime.json'%(w,kind))
    work=json.loads(filename.read_text())
    conn=sqlite3.connect(':memory:')
    conn.deserialize(base64.b64decode(work['database']['base64']))
    counts=[conn.execute('SELECT count(*) FROM '+table).fetchone()[0] for table in ['people','bookings','workshops','confirmed_roster']]
    report=conn.execute('select title,capacity from capacity_report').fetchall()
    same=conn.execute("select email from people where name='Alex Lin' order by person_id").fetchall()
    print(w,kind,counts,report,same)
    assert counts==[8,17,5,11] and report==[('木刻版畫',12 if kind else 10)]
    assert same==[('alex.n@lantern.example',),('alex.r@lantern.example',)]
    conn.close()
    active=next(q for q in work['queries'] if q['id']==work['activeQueryId'])
    assert active['sql']==(out/f"final-{w}-Capacity review.sql").read_text()
 states=json.loads((out/f'audit3-{w}.json').read_text())
 print(w,len(states), 'states',sum(len(s.get('axe',[])) for s in states),'axe',sum(len(s['rendered']['findings']) for s in states),'rendered')
