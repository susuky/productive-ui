from pathlib import Path
import json
for root in sorted(Path('core').glob('Y*')):
 print('\n',root)
 for f in sorted(root.glob('*/*/operations.json')):
  d=json.loads(f.read_text())
  if 'interruption' in d: print('interruption',f,d['interruption']['message'][:110])
  if d['job']=='keyboard':
   print('keys', d['actions'][d['keyboardStart']:d.get('keyboardEnd')])
   print('focus',[(x['key'],x['focus']['id'] or x['focus']['label']) for x in d['focusTrace'] if not x['focus']['inViewport']])
   print('before',d.get('beforeCommitSavedDesk','')[:130])
  if d['job']=='invalid':
   for z in d['events']:
    if z['label'] in ['empty-before','first-add','second-add']: print(z['label'],z.get('disabled'),z['text'][-102:].replace('\n',' '),[x for x in z.get('tools',[]) if 'T-002' in str(x)][:2])
  if d['job']=='touch':
   taps=[x for x in d['actions'] if x.startswith('tap ')]
   events=[x for x in d['events'] if x['label'] in ['partial','received','returned']]
   print(d['configuredViewport']['width'],len(taps),[x['buttons'][:4] for x in events[:1]])
   if d['configuredViewport']['width']==320:
    for z in events: print(z['label'], z['text'][:325].replace('\n',' '))
