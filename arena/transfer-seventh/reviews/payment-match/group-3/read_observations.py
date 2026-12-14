import json,sys
from pathlib import Path
base=Path(__file__).parent
for alias in (sys.argv[1:] or ['W17','W06','W36','W15']):
 for f in sorted((base/'core'/alias).glob('*/*/trace.json')):
  log=json.loads(f.read_text()); scenario=log['scenario'];w=log['configured']['viewport']['width'];ev=log['events'];obs=log['observations']
  print(alias,scenario, w, len(obs), 'done' if log.get('end') else 'running', 'error',log.get('blocked','-')[:180],'mismatches', [k for k,v in obs.items() if not v.get('correspondsToOracle')], 'off-origin',log['offOrigin'],'errors',log['browserErrors'])
  if scenario=='main':
   print(' PM01 Ari', [r['text'].replace('\n',' ')[:88] for r in obs.get('PM01-Ari',{}).get('rowData',[])])
   print(' PM03/07/08',[(k,len(o['rowData']),[f['val'] for f in o['fields'] if 'earch' in (f['label'] or '')]) for k,o in obs.items() if k in ('PM03-S3','PM03-S4','PM07-filtered-H','PM08-filtered-H')])
   print(' PM06 M re-open',obs.get('PM06-reopened-M',{}).get('computed',{}).get('allocated'),'PM09 clean',obs.get('PM09-clean',{}).get('computed',{}).get('allocated'))
   if 'PM09-S8' in obs:print(' PM09 S8',[r['text'].replace('\n',' ')[:110] for r in obs['PM09-S8']['rowData']])
  elif scenario.startswith('PM04') or scenario.startswith('PM05'):
   for key,o in obs.items():
    if o.get('trial'):
     print(' ',key,'enabled',o['trial']['enabled'],'submitted',o['trial']['submitted'],'validation',o.get('validation',''),'msgs',[l for l in o['text'].splitlines() if any(w in l.lower() for w in ['positive','exceeds','cannot','choose a','enter ','select a','less','more than','greater','left.','available.','owed.','at least'])][-3:])
  elif scenario=='PM10':
   print(' keys',[e['key'] for e in ev if e['event']=='keydown'])
   print(' focus',[(k, o.get('focusVisible'),o.get('focus',{}).get('id'),o.get('focus',{}).get('name','')) for k,o in obs.items()])
  elif scenario.startswith('PM1'):
   print(' taps',[e['id'] or e['target'].replace('\n',' ')[:24] for e in ev if e['event']=='pointerdown'],'swipes',len([a for a in log['actions'] if a['step']=='scroll by touch']))
   for key in ('S1-receipt','S1-invoice','S2-receipt','S2-invoice-2','S2-invoice-3','undo-invoice','undo-receipt'):
    if key in obs:
     print(' ',key, [r['text'].replace('\n',' ')[:85] for r in obs[key]['rowData'] if r['centerVisible'] and 'Ari' in r['text']])

