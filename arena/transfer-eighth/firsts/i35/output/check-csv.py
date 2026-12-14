import csv,json
with open('output/hand-off.json') as f: data=json.load(f)
with open('output/hand-off.csv',encoding='utf8',newline='') as f: rows=list(csv.reader(f))
names={a['id']:a['name'] for a in data['assets']+data['members']}
expected=[['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']]
for loan in data['loans']:
 for item in loan['items']:
  expected.append([loan['id'],loan['memberId'],names[loan['memberId']],item['assetId'],names[item['assetId']],loan['borrowedOn'],loan['dueOn'],'Returned' if item['returnedOn'] else 'On loan',item['returnedOn'] or '',loan['note']])
assert rows==expected
print('PASS',len(rows)-1,'item rows across',len(data['loans']),'loans, including full note, line breaks, accents, dates, statuses, IDs and names.')
