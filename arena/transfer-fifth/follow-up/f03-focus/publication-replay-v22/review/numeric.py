import glob,json,sys
for f in sorted(glob.glob((sys.argv[1] if len(sys.argv)>1 else 'measure-*')+'/steps.jsonl')):
 print(f)
 q={j['label']:j for j in map(json.loads,open(f))}
 def val(j,id):
  e=j['elements']['barge'];return str(e.get(dict(selected_x='x',selected_y='y',rect_width='width',rect_height='height',rect_rx='rx',angle='transform',opacity='opacity',stroke_width='stroke-width')[id],'-'))
 for k,j in q.items():
  if k=='error': print(j['where'],j['error'][:200])
  if k=='browser-errors': print(j['errors'][:3])
  if not k.endswith('-apply'):continue
  n=k[:3];id=j['id'];v=val(j,id);prior=q[n+'-prior'];h=j['history'][0]-prior['history'][0];a=q.get(n+'-undo');b=q.get(n+'-redo')
  dif=('undo failed '+val(a,id) if a and val(a,id)!=val(prior,id) else '')+(' redo failed '+val(b,id) if b and val(b,id)!=v else '')
  print(n,id,j['v'],j['c'],j['values'].get(id),v,h,dif)
