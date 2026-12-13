import os, json
from audit import read, expected, diff, base, raw_intervals
for folder in os.environ.get('MORE','run-follow run-notice').split():
 for f in sorted((base/folder).glob('Z*/run.json')):
  d=f.parent
  run=read(f)
  events=[json.loads(line) for line in (d/'events.jsonl').read_text().splitlines()]
  observed={'files':{},'status':[e['rect'] for e in events if e['action']=='status-box']}
  for item in run['downloads']:
   got=read(d/item['file'])
   diff(got,expected(item['name'],got))
   observed['files'][item['file']]={'sameFields':True,'n5':raw_intervals(got)['n5'],'n6':raw_intervals(got)['n6']}
  if 'before' in run['checkpoints']:
   for state in ['before','after']:
    data=read(d/(state+'.json'))
    observed[state]={'scroll':data['sy'],'message':'Could not open' in data['body']}
  print(folder,d.name,len(run['failures']),len(run['browserErrors']),len(observed['files']),observed['status'],observed.get('before'),observed.get('after'))
  with open(d/'extra.json','x') as dest:json.dump(observed,dest,default=str,ensure_ascii=False,indent=2)
