import sys,glob,json
for name in sys.argv[1:]:
 for f in sorted(glob.glob(name)):
  d=json.load(open(f));print(f,len(d),d[-1]['name'])
  for e in d:
   v=e['data'];n=e['name']
   if not isinstance(v,dict) or 'geometry' not in v:
    if n not in ('open','download'):print(n,str(v)[:100])
    continue
   m=next((x[2] for x in v['geometry'] if x[0]=='mast'),{})
   if n not in ('finish',) and 'reopen' not in n:
    print(n,' '.join(str(m.get(k,'-')) for k in ('x','y','width','height','rx','ry','opacity','transform')),','.join(str(v.get('fields',{}).get(k,[None,None])[1])for k in ('selected_x','rect_width','rect_height','rect_rx','opacity','angle')) )

