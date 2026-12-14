import sys,json,glob
for pat in sys.argv[1:]:
 for file in sorted(glob.glob("traces/"+pat+".json")):
  r=json.load(open(file));print(file,r["errors"][:3],r.get("driver","")[:150])
  for ev in r['events']:
   if ev[0]=='state':
    _,name,s=ev; e=s['els']; t=e.get('sheet',e.get('tart',{}));p=s['palette']
    out=[name,s['sel'],s['history'][:2],s['focus']]
    if 'pal' in file:out.extend([p[0],p[2][:2],*(e.get(i,{}).get('fill') for i in ['sheet','wing','eye','kite','logo','letter','end','dot'])])
    elif 'word' in file or 'text' in file:out.extend([s['txt'],*[e.get(i,{}).get('str') for i in ['simple','words','stair','logo']]])
    else:out.extend([*(t.get(i) for i in ['x','y','width','height','rx','ry','transform']),s['fields']])
    print(*out)
