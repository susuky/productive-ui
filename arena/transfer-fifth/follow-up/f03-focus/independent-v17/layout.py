import json,sys,glob
for pattern in sys.argv[1:]:
 for f in sorted(glob.glob('raw/'+pattern+'/steps.jsonl')):
  print(f)
  for line in open(f):
   x=json.loads(line);s=x['step'];d=x['data'];a=d.get('items',{}) if isinstance(d,dict) else {}
   if not a:print(s,str(d)[:150]);continue
   id=s.split()[0]
   print(s,d['focus'],d['sel'],d['h'][:2], [a[k]['text'] for k in ['wharf','tide','code']],(a[id]['chars'] if id in a and id=='code' else [a[k]['chars'][0] for k in ['wharf','tide','code']]))
