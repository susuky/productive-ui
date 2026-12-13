from pathlib import Path
import json
for p in sorted(Path('continuation').glob('Z*')):
 print(p)
 for x in ['compare-bottom','versions','loaded-comparison']:
  f=p/(x+'.json')
  if f.is_file():
   a=json.loads(f.read_text())
   print(x,a['scrolls'],a['selected'][-2:],(a.get('modal') or a['text'][a['text'].find('Comparison'):]).replace('\n',' ')[:460])
 print(json.loads((p/'run.json').read_text())['errors'])
