import json,sys
for f in sys.argv[1:]:
 d=json.load(open(f));print(f,d['errors'][:1],str(d.get('issue',''))[:120],len([e for e in d['events'] if e[1]=='dblclick']))
 for z in d['steps']:
  if z['n'].endswith('redo'):continue
  print(z['n'],z['h'][:2],z['focus'][2:],[i[1]for i in z['curs'] if i[1][2]or i[0].get('visibility')=='visible'])
