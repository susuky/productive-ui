import json,csv,sys,pathlib
label=sys.argv[1]
loans=json.loads(pathlib.Path(f'output/{label}-northbank.json').read_text())
members={m['id']:m['name'] for m in loans['members']}
assets={a['id']:a['name'] for a in loans['assets']}
rows=[]
for loan in loans['loans']:
    for item in loan['items']:
        rows.append([loan['id'],loan['memberId'],members[loan['memberId']],item['assetId'],assets[item['assetId']],loan['borrowedOn'],loan['dueOn'],'Returned' if item['returnedOn'] else 'On loan',item['returnedOn'] or '',loan['note']])
with open(f'output/{label}-loan-items.csv',encoding="utf-8",newline="") as f:
    reader=csv.reader(f,strict=True)
    header=next(reader)
    assert header==['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']
    parsed=list(reader)
assert parsed==rows
print('CSV exact match',len(parsed),'items /',len(loans['loans']),'loans')
print('First two',repr(parsed[:2]))
