import json,sys,glob
for pat in sys.argv[1:]:
 for f in sorted(glob.glob(pat)):
  d=json.load(open(f))
  print('\n',f)
  for e in d:
   n=e['name']; v=e['data']
   if n in ('error','STOP','pageerror','download','open','dialog') or not isinstance(v,dict) or 'sel' not in v:
    print(n,str(v)[:175]); continue
   t={a[0]:a[1] for a in v['text']}
   rec={el[0]:el[2] for el in v['geometry']}
   kind='geometry' if any(x in f for x in ['coord','num','spin','attr','unit','width','rx','angle','min','paste','bound','idcase','tools','shift','draw','layer','files','history','map','newtext']) else ('palette' if any(x in f for x in ['color','swatch','pal','fill']) else 'text')
   parts=[n,'/'.join(v['focus'])]
   if kind=='text':
    parts+=['%d.%d%s'%(v['sel'][0],v['sel'][1],v['sel'][2][0]),v['value'],str(list(t.values()) if 'rows' in f else t.get('word','-')),str(v['cursor'].get('x1',''))+','+str(v['cursor'].get('y1',''))]
   if kind=='geometry':
    m=rec.get('mast',rec.get('torch',{}));parts+=[v['file'],str([m.get(k) for k in ('id','class','x','y','width','height','rx','ry','transform')]), 'barge:'+rec.get('barge',{}).get('x','')]
    if 'map' in f:parts+=[str([el[2] for el in v['text'] if el[0]=='map'])]
    if 'files' in f:parts+=[str(v['layers']),str(v['dims'])]
    if 'draw' in f or 'layer' in f or 'newtext' in f:parts+=[str([(x[0],x[1]) for x in v['geometry']]+list(t.items())),str(v['layers'])]
    if 'num' in f or 'bound' in f or 'spin' in f:parts+=[str({k:a[1] for k,a in v.get('fields',{}).items() if k in ('rect_width','rect_rx','selected_x','opacity')})]
   if kind=='palette':
    parts+=[str(v['palette'][:3]),str(v['palette'][3][:3]),str([(k,e.get('fill')) for k,e in rec.items() if k in ('mast','duo','moon','sail','kite')]),str([(el[0],el[2].get('fill'),[c[1].get('fill') for c in el[3]]) for el in v['text'] if el[0]=='lines']),rec.get('mast',{}).get('x','')]
   print(*parts)

