from pathlib import Path
import json,collections
for name in ['results.json','instrument-first.json']:
    r=json.load(open(name))
    checks=[test for p in r['products'] for test in p['checks']]
    events=[e for t in checks for e in t['designatedViewportObservations']]
    print(name,len(checks),len(events),collections.Counter(t['status'] for t in checks),collections.Counter(t['status'] for t in events))
    print('missing evidence',[f for s in events for f in s['evidence'] if not Path(f).is_file()])
    print('failures',[(p['alias'],t['id'],e['viewport']) for p in r['products'] for t in p['checks'] for e in t['designatedViewportObservations'] if e['status']!='passed'])
print('visual',len(list(Path('visual').glob('*/*x*/SV*.png'))))
print('readbacks',len(list(Path('functional').glob('*/*x*/xml-readback.json'))))
for a in ['Z02','Z31','Z15','Z26']:
 for s in ['1440x900','390x640','320x480']:
  d=Path('functional')/a/s
  out=json.load(open(d/'run.json'))
  print(a,s,len(json.load(open(d/'xml-readback.json'))),out.get('receiverViewport',{}).get('innerWidth'),repr((d/'selection-clipboard.txt').read_text()),[(n,v.get('error')) for n,v in out['outputs'].items() if v.get('error') or v.get('match')==False])

