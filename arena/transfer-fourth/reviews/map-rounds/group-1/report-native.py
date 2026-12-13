import glob,json,math,re
for f in sorted(glob.glob('native/*/*/map.json')):
 x=json.load(open(f));a,s=f.split('/')[1:3]
 if 'position' not in x: print('partial',a,s,list(x));continue
 ant=x['position'];m=re.search(r'X\s*([\d.]+)\s*[·，, ]*\s*Y\s*([\d.]+)',ant['shown'])
 def dd(l,r):
  y,z=(x[k]['view']for k in [l,r]);return round(max(abs(i-j)for i,j in zip(y['center'],z['center']))*2**y['zoom'],3)
 print(a,s,x['initial']['leaflet'],[round(x[k]['view']['zoom'],4)for k in ['initial','in','out','home']],dd('beforeDrag','drag'),dd('beforeKey','arrow'),dd('initial','home'),x['zones']['view']['layer'],x['floor']['view']['layer'],ant['coords'],m.groups()if m else ant['shown'][:150])
