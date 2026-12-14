from pathlib import Path
import sqlite3, base64, json
for f in Path('output/final').glob('*.json'):
    data=json.loads(f.read_text())
    db=sqlite3.connect(':memory:')
    db.deserialize(base64.b64decode(data['database']['sqliteBase64']))
    row=db.execute("select (select count(*) from people), (select count(*) from workshops), (select count(*) from bookings), (select count(*) from confirmed_roster), (select capacity from workshops where workshop_id=12), (select entry from new_view)").fetchone()
    assert row==(8,5,17,11,9,'updated')
    print(f, row, data['database']['name'], [q['name'] for q in data['queries']])
    db.close()
for line in Path('output/lines-final.log').read_text().splitlines():
    entry=json.loads(line.split(" ",1)[1])
    assert entry[0]==entry[-1], entry
print('All 32 newline variants match')
