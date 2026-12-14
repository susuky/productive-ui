import csv, json
from pathlib import Path
here=Path(__file__).parent
w=json.loads((here/'transfer.json').read_text())
names={entry['id']:entry['name'] for group in ('members','assets') for entry in w[group]}
with (here/'transfer.csv').open(newline='') as f:
    rows=list(csv.reader(f))
assert rows[0] == ['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']
expected=[]
for loan in w['loans']:
    for item in loan['items']:
        member,asset=loan['memberId'],item['assetId']
        expected.append([loan['id'],member,names[member],asset,names[asset],loan['borrowedOn'],loan['dueOn'],
                         'Returned' if item['returnedOn'] else 'On loan',item['returnedOn'] or '',loan['note']])
assert expected == rows[1:]
print('PASS',len(expected),'CSV rows across all',len(w['loans']),'loans equal every exported item including IDs, dates, status, multiline notes and quotes.')
