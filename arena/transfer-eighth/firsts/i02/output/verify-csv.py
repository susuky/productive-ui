import csv, json
from pathlib import Path
p=Path(__file__).parent
work=json.loads((p/'northbank.json').read_text())
members={m['id']:m['name'] for m in work['members']}
assets={a['id']:a['name'] for a in work['assets']}
expected=[]
for loan in work['loans']:
    for item in loan['items']:
        expected.append([loan['id'],loan['memberId'],members[loan['memberId']],item['assetId'],assets[item['assetId']],loan['borrowedOn'],loan['dueOn'],'Returned' if item['returnedOn'] else 'On loan',item['returnedOn'] or '',loan['note']])
with open(p/'loan-items.csv',encoding='utf8',newline='') as f:
    header,*actual=csv.reader(f)
assert len(header)==10 and actual==expected and len(actual)==14
print("PASS:",len(actual),"rows; all 10 values matched per item, including Unicode, quotes, commas, multiline notes, dates and partial returns.")
