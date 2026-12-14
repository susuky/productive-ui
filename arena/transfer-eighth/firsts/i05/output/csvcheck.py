import csv, json, sys
prefix=sys.argv[1]
for width in (1440,390,320):
    root=f"output/{prefix}-{width}"
    with open(root+'.json',encoding='utf-8') as f: data=json.load(f)
    members={m['id']:m['name'] for m in data['members']}
    assets={a['id']:a['name'] for a in data['assets']}
    expected=[[l['id'],l['memberId'],members[l['memberId']],i['assetId'],assets[i['assetId']],l['borrowedOn'],l['dueOn'],'Returned' if i['returnedOn'] else 'On loan',i['returnedOn'] or '',l['note']] for l in data['loans'] for i in l['items']]
    with open(root+'.csv',newline='',encoding='utf-8') as f: rows=list(csv.reader(f))
    assert rows[1:]==expected
    print(width, 'CSV full row comparison passed,', len(expected), 'items')
