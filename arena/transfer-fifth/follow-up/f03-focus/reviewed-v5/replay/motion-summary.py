import json
from pathlib import Path
for f in sorted(Path('captures').rglob('gesture*/events.json')):
 j=json.loads(f.read_text());print(f)
 for i in j['events']:
  if 'trace' in i or i['step'] in ('real-suffix','before-swipe','undo-swipe'):print(i['step'],i['next'],i['undo'],[c['id'] for c in i['children']],i.get('trace'))
