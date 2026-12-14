import csv,json,pathlib,sys
root=pathlib.Path('output')/sys.argv[1]
for width in [1440,390,320]:
    data=json.loads((root/f'{width}-transfer.json').read_text())
    members={m['id']:m['name'] for m in data['members']}
    tools={t['id']:t['name'] for t in data['assets']}
    with (root/f'{width}-transfer.csv').open(newline='') as f:
        rows=list(csv.reader(f))
    assert rows[0]==['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']
    expected=[[l['id'],l['memberId'],members[l['memberId']],i['assetId'],tools[i['assetId']],l['borrowedOn'],l['dueOn'],'Returned' if i['returnedOn'] else 'On loan', i['returnedOn'] or '',l['note']] for l in data['loans'] for i in l['items']]
    assert rows[1:]==expected,(rows[1:],expected)
    print(width,'CSV parsed, all',len(expected),'item rows and columns exact')
