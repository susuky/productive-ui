import json,sys
for f in sys.argv[1:]:
 print(f)
 for x in json.load(open('runs/'+f+'.json'))['actions']:
  if 'text' in x:print(x['label'],x['history'][:2],x['active'],x['text'],x['shape'].get('foam',{}).get('value'))
