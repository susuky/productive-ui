import json,sys,glob
for pattern in sys.argv[1:]:
 for f in sorted(glob.glob('raw/'+pattern+'/steps.jsonl')):
  print(f)
  for line in open(f):
   x=json.loads(line);s=x['step'];d=x['data'];a=d.get('items',{}) if isinstance(d,dict) else {}
   if not a:print(s,str(d)[:180]);continue
   c=d['pal'];print(s,d['sel'],d['h'][:2],c[0],c[1],c[2] if len(c[2])<8 else len(c[2]), [a[k]['fill'] for k in ['quay','beak','deck','cliff','pier','jetty','gates','tag','seal','mainsail'] if k in a])
