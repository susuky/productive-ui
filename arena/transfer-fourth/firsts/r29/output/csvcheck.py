import csv,json
with open('output/current.csv',encoding='utf8',newline='') as f:
 r=list(csv.reader(f))
with open('output/handoff.json',encoding='utf8') as f:
 x=json.load(f)['attendees'][8]
keys='id,name,organization,session,ticket,checkedIn,notes'.split(',')
assert r==[keys,[(str(x[k]).lower() if k=='checkedIn' else x[k]) for k in keys]],r
print('CSV exact',r)
