import json,glob,sys,re
for f in sys.argv[1:]:
 d=json.load(open(f));print(f,len(d.get('downloads',[])),str(d.get('issue',''))[:220],d['errors'][:2])
 for i,z in enumerate(d['steps']):
  if not z.get('extra'):continue
  k=z['extra']['f'];att={'rect_rx':'rx','opacity':'opacity'}.get(k,k.split('_')[-1]);start=d['steps'][i-2];r=next(q for q in z['items'] if q.get('id')=='silt');print(z['n'].split(' acted')[0],z['h'][0]-start['h'][0],z['focus'][0],r.get(att),z['vals'][k],r['box'][:2] if 'selected' in k else r['box'][2:])
