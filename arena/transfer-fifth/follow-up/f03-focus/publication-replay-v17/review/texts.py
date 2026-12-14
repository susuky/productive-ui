import json,sys,glob
for pattern in sys.argv[1:]:
 for f in sorted(glob.glob('raw/'+pattern+'/steps.jsonl')):
  print(f)
  for line in open(f):
   x=json.loads(line);s=x['step'];d=x['data'];a=d.get('items',{}) if isinstance(d,dict) else {}
   if not a:print(s,str(d)[:180]);continue
   print(s,d['focus'],d['sel'],d['h'][:2],d['caret'],[v['text'] for k,v in a.items() if ('text' in v and k not in ('wharf','tide','code'))])
