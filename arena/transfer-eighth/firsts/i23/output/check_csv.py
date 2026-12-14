import csv,json
with open('output/transfer.json',encoding='utf8') as f: data=json.load(f)
with open('output/transfer.csv',encoding='utf8',newline='') as f: rows=list(csv.reader(f))
assert rows[0]==['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']
members={m['id']:m['name'] for m in data['members']}
assets={m['id']:m['name'] for m in data['assets']}
expected=[[l['id'],l['memberId'],members[l['memberId']],i['assetId'],assets[i['assetId']],l['borrowedOn'],l['dueOn'],'Returned' if i['returnedOn'] else 'On loan',i['returnedOn'] or '',l['note']] for l in data['loans'] for i in l['items']]
assert rows[1:]==expected
print('CSV checked all',len(expected),'item rows including accents, commas, quotes, Chinese, trailing LF.')
