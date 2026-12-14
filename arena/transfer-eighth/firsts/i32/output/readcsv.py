import sys,json,csv
from pathlib import Path
for path in sorted(Path(sys.argv[1]).glob('*-transfer.csv')):
    with path.open(newline='',encoding='utf8') as stream:
        rows=list(csv.reader(stream))
    doc=json.loads(path.with_suffix('.json').read_text())
    people={m['id']:m['name'] for m in doc['members']}
    tools={t['id']:t['name'] for t in doc['assets']}
    expected=[['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']]
    for l in doc['loans']:
        for i in l['items']:
            expected.append([l['id'],l['memberId'],people[l['memberId']],i['assetId'],tools[i['assetId']],l['borrowedOn'],l['dueOn'],'Returned' if i['returnedOn'] else 'On loan',i['returnedOn'] or '',l['note']])
    assert rows==expected and len(rows)==14
    print(path.name,'13 item rows with all dates, IDs, statuses and notes verified',repr(rows[1][-1]))
