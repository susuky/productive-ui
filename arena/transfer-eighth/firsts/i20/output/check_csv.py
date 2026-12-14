import csv,json,pathlib
for name in ['transfer','transfer-320','transfer-390']:
    src=json.loads(pathlib.Path('output/'+name+'.json').read_text())
    who={m['id']:m['name'] for m in src['members']}
    tool={a['id']:a['name'] for a in src['assets']}
    rows=[['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']]
    for l in src['loans']:
        for i in l['items']:
            rows.append([l['id'],l['memberId'],who[l['memberId']],i['assetId'],tool[i['assetId']],l['borrowedOn'],l['dueOn'],'Returned' if i['returnedOn'] else 'On loan',i['returnedOn'] or '',l['note']])
    with open('output/'+name+'.csv',encoding='utf-8',newline='') as f: actual=list(csv.reader(f))
    assert rows==actual
    print('PASS',name, len(rows)-1,'item rows with IDs, dates, statuses, accents, double quotes, newline and CJK')
