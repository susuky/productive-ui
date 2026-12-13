from pathlib import Path
import json
for a in ['V15','V26','V12','V34']:
 d=Path('work-repaired' if a in ['V15','V34'] else 'work')
 for s in ['original-export','imported-undo-export','saved-export','undone-export','to-phone','reopened-undo-export','return-320x480-export','return-320x480-undo-export']:
  p=d/f'{a}-1440x900-{s}.json'
  f=json.loads(p.read_text());print(a,s,len(f['rooms']),f['filters'],f['selectedId'],[(r['status'],r['note']) for r in f['rooms'][-2:]],f['undo'])
 for s in ['390x844','320x568','390x640','320x480']:
  src=json.loads((d/f'{a}-{s}-to-desktop.json').read_text())
  dest=json.loads((d/f'{a}-1440x900-return-{s}-export.json').read_text())
  print(a,s,'phone==dest',src==dest)
