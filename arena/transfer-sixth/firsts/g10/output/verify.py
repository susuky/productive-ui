import csv,json
def read(path):
 with open(path,newline='') as stream:
  return list(csv.DictReader(stream))
data=json.load(open('output/meet.json'))
original=read('input/entries.csv')
rows=read('output/meet.csv')
assert len(rows)==20 and data['originalEntries']==original
for r,e,o in zip(rows,data['entries'],original):
 assert all(r[k]==(str(v) if v is not None else '') for k,v in e.items())
 assert r['original_seed_time']==o['seed_time']
 assert r['team']==o['team']
print('20 CSV entries including quoted commas, original data, changed values, empty times, scratch positions and all current columns equal to JSON')
