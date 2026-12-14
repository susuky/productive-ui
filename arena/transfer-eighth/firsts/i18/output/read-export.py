import base64, json, sqlite3
from pathlib import Path
for file in sorted(Path('output').glob('final-[0-9]*.json')):
    data=json.loads(file.read_text())
    db=sqlite3.connect(':memory:')
    db.deserialize(base64.b64decode(data['database']['data']))
    rows=db.execute('select (select count(*) from people), (select count(*) from workshops), (select count(*) from bookings), (select count(*) from confirmed_roster), (select paid_twd from bookings where booking_id=101), (select msg from edited)').fetchone()
    print(file, len(data['queries']), rows)
    assert rows==(8,5,17,11,912,'木刻🌱')
    db.close()
