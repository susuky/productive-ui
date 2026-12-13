import sys,re,json,pathlib
base=pathlib.Path(__file__).resolve().parent
for f in sorted((base/sys.argv[1]/sys.argv[2]).glob('*/C12/trace.json')):
 d=json.loads(f.read_text()); events=d['events']; states=d['states']
 print(d['alias'],d['viewport'][0],len(events),[i['step'] for i in d['issues']])
 for name in ['inspect-br-2','pending','changed','compare','undone','saved-compare']:
  if name not in states:continue
  t=states[name]
  print(name,t['focus'][:5],t['focusRect'],t['scroll'],t['width'],' '.join(t['text'].split())[-93:])
  if name=='compare':
   items=events[states['original-saved']['event']:t['event']]
   print('attempts since saving Original',sum(1 for e in items if e['action'] in ['tap','click','keyboard activate']), 'navigation keys',sum(e['details']['count'] for e in items if e['action']=='navigate'),'key actions',sum(1 for e in items if e['action']=='key'),'edit',sum(1 for e in items if e['action']=='edit'))

