import sys,json,glob,os
for f in sys.argv[1:]:
 x=json.load(open(f))
 print(f,x.get('errors',[])[:2],(x.get('issue') or '')[:130])
 for z in x.get('steps',[]):
  if os.getenv("F") and os.getenv("F") not in z['n']: continue
  s=[(s.get("id"),s.get("content",s.get("x"))) for s in z["items"] if s.get("type") in ('text','rect')]
  print(z['n'],z['sel'],str(z['h'])[:33],z['focus'],s if not os.getenv('R') else [q.get(os.getenv('R')) for q in z['items'] if q.get('type')=='rect'],z['pal'][:3] if os.getenv('P') else '')

