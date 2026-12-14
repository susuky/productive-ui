import json,glob,sys
for name in sys.argv[1:] or ['*']:
 for f in sorted(glob.glob('runs/'+name+'*.json')):
  o=json.load(open(f));aa=o['actions'];print(f,len(aa),aa[-1]['label'],len(o['downloads']),o.get('failure','')[:230],o['errors'][:1])
  if name=='num' and '1440' in f:
   for x in aa:
    if x['label'].startswith('after '): print(x['label'],x['history'],x['props'].get('rect_width'),x['shape']['ice']['width'],x['shape']['ice']['opacity'])
