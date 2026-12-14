import json,sqlite3,base64,glob
original=sqlite3.connect("file:input/product/fixtures/workshop.sqlite?mode=ro",uri=True)
for path in glob.glob('output/*-workshop.sqlite.sqlime.json'):
    payload=json.load(open(path))
    sql=payload['queries'][1]['sql']
    print(path, [(q['id'],q['name'],q['note']) for q in payload['queries']])
    db=sqlite3.connect(':memory:')
    db.deserialize(base64.b64decode(payload['database']['base64']))
    for obj in ['people','workshops','bookings','confirmed_roster']:
        stmt='select * from '+obj
        rows=db.execute(stmt).fetchall()
        assert rows==original.execute(stmt).fetchall()
        print(obj,len(rows))
    assert db.execute(sql).fetchall()==original.execute(sql).fetchall()
    assert db.execute(payload['queries'][0]['sql']).fetchall()[1][2]=='alex.r@lantern.example'
    print('both drafts yield original rows')
