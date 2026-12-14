from pathlib import Path
import json,sys
P=Path(__file__).resolve().parent
for a in ('Y02','Y32'):
 for w in (1440,390,320):
  key=f'{a}-{w}'
  main=P/(sys.argv[1] if len(sys.argv)>1 else 'attempt2' if key=='Y02-1440' else 'attempt1')/key
  extra=P/(sys.argv[2] if len(sys.argv)>2 else 'supplemental')/key
  def load(file):return json.loads(file.read_text())
  def facts(file):
   x=load(file)
   return x['meet'],{r['entry_id']:r for r in x['entries']},{r['entry_id']:r for r in x.get('original_entries',x.get('originalEntries'))}
  d=load(extra/'steps.json')
  print(key,'closed',not d['dialogAfterSave'],'initial match',facts(main/'01-initial.json')==facts(extra/'original-reexport.json'),'corrected match',facts(main/'03-correct.json')==facts(extra/'save-button.json'))
  if w==320:
   for s in d['steps']:
    if s['key']=='ava-search':print(s['val'][-360:])
