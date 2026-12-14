import sqlite3,base64,json,pathlib
for w in (1440,390,320):
    for suffix,expected in (('',900),('-continued',901)):
        path=pathlib.Path(f'output/final-{w}{suffix}.json')
        record=json.loads(path.read_text())
        connection=sqlite3.connect(':memory:')
        connection.deserialize(base64.b64decode(record['database']['base64']))
        counts={table:connection.execute('SELECT count(*) FROM '+table).fetchone()[0] for table in ['people','workshops','bookings','confirmed_roster','receipts']}
        assert list(counts.values())==[8,5,17,11,1]
        assert connection.execute('SELECT label FROM receipts WHERE seq=7').fetchone()==('紙燈籠',)
        assert connection.execute("SELECT email FROM people WHERE name='Alex Lin' ORDER BY person_id").fetchall()==[('alex.n@lantern.example',),('alex.r@lantern.example',)]
        paid=connection.execute('SELECT paid_twd FROM bookings WHERE booking_id IN (101,102) ORDER BY booking_id').fetchall()
        assert paid==[(931,),(expected,)]
        assert len(record['queries'])==3
        print('OK',path,counts,paid)
        connection.close()
