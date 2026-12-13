import json,csv
with open('output/checkin.json') as f: state=json.load(f)
with open('output/attendees.csv',encoding='utf-8',newline='') as f: rows=list(csv.reader(f))
cols='id,name,organization,session,ticket,checkedIn,notes'.split(',')
assert rows[0]==cols and len(rows)==2, rows
assert rows[1]==[str(state['attendees'][10][k]) if k!='checkedIn' else 'true' for k in cols],rows
print('PASS independent UTF-8 CSV read, exact header and only p011, escaped quote and multiline content')
