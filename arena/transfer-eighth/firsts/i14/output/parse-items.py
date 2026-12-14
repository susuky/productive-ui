import csv,json
with open('output/transferred.json') as f: data=json.load(f)
with open('output/items.csv',newline='') as f: rows=list(csv.reader(f))
assert rows.pop(0)==['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']
tools={s['id']:s['name'] for s in data['assets']}
members={s['id']:s['name'] for s in data['members']}
expected=[]
for l in data['loans']:
 for i in l['items']:
  expected.append([l['id'],l['memberId'],members[l['memberId']],i['assetId'],tools[i['assetId']],l['borrowedOn'],l['dueOn'],'Returned' if i['returnedOn'] else 'On loan',i['returnedOn'] or '',l['note']])
assert rows==expected
print('PASS full filtered export:',len(rows),'items,',len(data['loans']),'loans. First row',rows[0])
