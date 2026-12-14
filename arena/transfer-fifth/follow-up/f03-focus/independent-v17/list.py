import json,sys,glob
for pattern in sys.argv[1:]:
 for f in sorted(glob.glob('raw/'+pattern+'/steps.jsonl')):
  print(f)
  for line in open(f):
   x=json.loads(line);s=x['step'];d=x['data'];a=d.get('items',{}) if isinstance(d,dict) else {}
   if not a:print(s,str(d)[:180]);continue
   q=a.get('quay',{}).get('attr',{})
   print(s,d['focus'],d['sel'],d['h'][:2],list(q.get(k) for k in ('x','y','width','height','rx','transform')), [d['fields'].get(k) for k in ('selected_x','selected_y','rect_width','rect_height','rect_rx')],d['file'])
