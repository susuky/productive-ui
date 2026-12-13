import json,csv,pathlib
def read(name):
 return open('input/'+name,encoding='utf8')
with read('entries.csv') as f:
 entries=list(csv.DictReader(f))
with read('meet.json') as f:
 meet=json.load(f)
pathlib.Path('site/entries.js').write_text('const startingMeet = '+json.dumps({'meet':meet, 'entries':entries},indent=2)+';\n')
