from readers import *
from panels import folder
for a in (sys.argv[1:] or names):
 ad=Path('adjacent')/a
 if (ad/'keyboard.json').exists():
  k=read(ad/'keyboard.json')
  print('keyboard',a,[(s[1],s[3]['note'])for s in k['steps'] if s[0]=='screenshot'],k.get('keyFailure'))
 if (ad/'archived-share.json').exists():
  o=read(ad/'archived-share.json');print('archive',o['path'],o['missing'],len(o['errors']),len(o['blocked']),o.get('receiverDOT')==dot)
 for w in widths:
  d=folder(a,w)
  if not (d/'trace.json').exists():continue
  t=read(d/'trace.json');o=t['observed']
  print(d,t.get('finished') or 'pending',len(t['downloads']),len(t['errors']),len(t['blocked']),len(t['missing']),[f['phase']+' '+f['error'][:90]for f in t['failures']])
  if not t.get('finished'):continue
  mat=t.get('camera',{})
  if mat: print('camera',[(k,v['nodes'][1][2]) for k,v in mat.items()])
  print('ids/notes',[(k,v.get('id'),v.get('note'))for k,v in o.items() if k[:2] in ('03','04','05','06','07','08','09','11','12') and 'undo' not in k and 'added' not in k and k not in ('06-raw','06-dot','03-east','04-west-initial') and (v.get('id')!=('west' if 'west' in k else 'east') or v.get('note')!= (west if 'west' in k else rev if k.startswith(('09','12')) or k in ('11-edited','11-reopened') else east))])
  print('first/next',o['03-east']['incoming'].split(),o['03-east']['outgoing'].split(),o['06-raw']['output'][:16],o['06-return']['engine'])
  if (d/'readback.json').exists():
   r=read(d/'readback.json');print('outputs',[(f,v.get('size')) for f,v in r['files'].items()if 'size' in v or v.get('matches')==False],r.get('errors'),r.get('share',{}).get('matchesOriginal'),r.get('clipboardMatches'))
