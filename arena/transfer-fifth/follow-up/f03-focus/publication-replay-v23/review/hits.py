import json,sys,glob
for f in sorted(glob.glob('runs/'+(sys.argv[1] if len(sys.argv)>1 else 'hit')+'-*.json')):
 print(f)
 for x in json.load(open(f))['actions']:
  if x['label'].endswith('-point'):print(x['label'],x['target'],round(x['x'],1),round(x['y'],1),x['extent'][:2],x['offset'],end=' ')
  if x['label'].endswith('-clicked'):print(x.get('active'),x['text'][1],[(x.get('caret') or {}).get(i) for i in ['x1','y1']],end=' ')
  if x['label'].endswith('-typed'):print(x['text'][0])
