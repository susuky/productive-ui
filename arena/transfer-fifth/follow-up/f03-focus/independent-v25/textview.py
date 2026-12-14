import json,sys,glob
for f in sys.argv[1:]:
 d=json.load(open(f));print(f,d['errors'][:1],str(d.get('issue',''))[:100]);
 for z in d['steps']:
  t='|'.join(q['content'] for q in z['items'] if q.get('type')=='text' and q.get('id') in (['tidal'] if 'compose' in f else ['hill','svg_1','reed'] if 'xys' in f else ['hill','svg_1']))
  print(z['n'],z['h'][:2],z['focus'][0],z['focus'][3:],t if 'xys' not in f else [(q.get('x'),q.get('y'),q.get('transform')) for q in z['items'] if q.get('id')=='reed'])

