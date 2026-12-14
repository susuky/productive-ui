import sys,json,glob,collections
for p in sys.argv[1:]:
 t=json.load(open(p));print(p,len(t['actions']),t['env'][0], t['completed'])
 for row in t['photos']:
  v=row['ui'];fn=row['focus'];pt=v['parts'];rs=v['rows']
  cap=lambda s:next((it['value'] for it in pt if it['s']==s),'')
  geom=next((it['box'] for it in pt if it['s']=='#rows'),None)
  vr=[o['label'][3:5] for o in rs if geom and o['box'][1]>=geom[1] and sum(o['box'][1::2])<=sum(geom[1::2])]
  print(str(row['action']).rjust(3),row['label'].ljust(15),fn['target'].ljust(14),cap('.current .id').ljust(6),str(v['filter'] or '').ljust(11),'.'.join(o['label'][3:5] for o in rs if o['called']), '.', ''.join(o['label'][3:5] for o in rs if o['next']),','.join(vr),cap('#undo').replace('\n',' ')[:20],repr(fn['text']) if 'space' in row['label'] or '10-g' in row['label'] else '')
 print(' '.join(str(e['value']) for e in t['actions']))
