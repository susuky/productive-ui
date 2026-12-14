from pathlib import Path
import json,re
def load(f):return json.loads(Path(f).read_text())
def log(f):return [json.loads(l) for l in Path(f).read_text().splitlines()]
def states(f):return {d['test']:d for d in log(f)}
out={'viewports':[[1440,900],[390,640],[320,480]],'entries':{},'nativeGestures':{},'fields':{},'tests':{},'readback':{}}
for w in [1440,390,320]:
 r={}
 for v in ['upstream','tide','direct']:
  f=f'final/{v}-{w}.jsonl';s=states(f); assert 'complete' in s
  assert s['initial']['sub']==s['mint-undo']['sub']
  points=len([n for n in s if n.startswith('point-')]);assert points==8
  assert s['choice']['field'][s['choice']['a']:s['choice']['b']]=='Lime'
  assert s['save-original']['sub'][1][1]=='Lime Cove'
  assert s['save-redo']['sub'][1][1]=='Mint! Cove'
  r[v]=dict(file=f,range=[s['choice']['a'],s['choice']['b']],row2=s['immediate']['sub'][1][1],pointCases=points,selectAll=[s['select-all']['a'],s['select-all']['b']],words=[n[4:] for n in s if n.startswith('dbl-')],triple='triple' in s,drag=s['drag-word']['dir'],cross=s['cross']['dir'])
  for ver in ['edit','undo','redo']:assert 'complete' in states(f'final/fresh-{v}-{ver}-{w}.jsonl')
 hist=states(f'final/history-{w}.jsonl')
 assert hist['toolbar-redo']['sub'][1][1]=='海灣R Cove'
 assert 'complete' in states(f'final/fresh-history-ime-{w}.jsonl')
 assert 'complete' in states(f'final/extras-{w}.jsonl')
 assert states(f'final-fields/attributes-{w}.jsonl')['class-replaced']['q']==['fir247','blue8']
 r['ime']=[e.get('data') for e in hist['native-ime']['events'] if e['name']=='compositionend'];r['palette']=hist['redo-ime']['style'];r['freshEdits']=10
 out['entries'][w]=r
 for phase,kind in [('baseline','vendor'),('baseline','candidate'),('baseline','compact'),('baseline','native'),('final-events','candidate'),('final-events','compact'),('final-events','native')]:
  f=f'{phase}/events-{kind}-{w}.jsonl';s=states(f);a=s['selection'];ev=s['events']['events']; data=dict(field=a['field'],selected=a['field'][a['a']:a['b']],range=[a['a'],a['b']],clicked=[e['t'] for e in ev if e['id']!='tool_text' and e['t'] in ('click','dblclick','touchend')],replacement=s['replaced']['field'],redo=s['redo']['field'])
  if phase=='final-events':
   if w==1440:assert data['selected']=='Moss' and 'dblclick' in data['clicked'] and 'Fern Glow' in data['replacement']
   else:assert data['selected']=='' and 'dblclick' not in data['clicked'] and 'click' not in data['clicked']
   assert len(s['undo']['sub'])==3 and data['replacement']==data['redo']
  out['nativeGestures'][f]=data
for folder,pattern in [('fields','*.jsonl'),('fields-4','*.jsonl'),('fields-meta','*.jsonl')]:
 for f in sorted(Path(folder).glob(pattern)):
  s=states(f)
  trace=s['events']['trace'];a=[z for z in trace if z['type']=='keydown' and z.get('key')=='f'][-1]
  id=s['rename']['sel'][0]
  if folder!='fields':assert id=='fir247' and a['sel']==[0,3]
  out['fields'][str(f)]=dict(original=s['dup']['sel'],atFirstLetter=a['sel'],id=id,focus=a['active'],dblclick=sum(z['type']=='dblclick' for z in trace))
files=[f for d in ['final','final-events','final-fields','fields-4','fields-meta'] for f in Path(d).glob('*-errors.json')]
assert not any(load(f) for f in files)
readback=load('final/readback.json')
assert readback['rendered']==69
out['readback']={k:v for k,v in readback.items() if k!='records'}
out['tests']=dict(browserRuns=len(files),browserErrors=0,unitFiles=6,unitPassed=85,freshReopenAndContinue=30,keyboardRapidID=21,metaRapidID=9,changedFiles=[line.split(' b/')[1] for line in Path('code.patch').read_text().splitlines() if line.startswith('+++ b/')])
Path('results.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print(out['tests'],out['readback'])
print('320',[(k,v['atFirstLetter'],v['dblclick']) for k,v in out['fields'].items() if '320' in k])
print('IME',out['entries'][1440]['ime'])
