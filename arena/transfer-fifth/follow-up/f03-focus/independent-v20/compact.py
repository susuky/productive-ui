import sys,json
for f in sys.argv[1:]:
 print(f)
 for e in json.load(open(f+'.json')):
  d=e['data']
  if isinstance(d,dict) and 'text' in d:
   geos={x[0]:x[2] for x in d['geometry']}
   print(e['name'],(list(d.get('fields',{})),d['text'][-1][2].get('transform') if d['text'] else '-') if 'map' in f else (d['palette'][:3],d['palette'][3][:3],geos.get('mast',{}).get('x'),geos.get('sail',{}).get('fill'),geos.get('kite',{}).get('fill'),[ch[1].get('fill') for t in d['text'] if t[0]=='lines' for ch in t[3]]) if f.startswith(('fill','shiftfill','swap')) else list(geos.keys()) if f.startswith('draw') else [d['focus'],geos.get('mast',{}).get('x')])
  else: print(e['name'],str(d)[:100])
