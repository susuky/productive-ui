import json,re
from pathlib import Path
for a in ('V04','V32','V35','V30'):
 f='flow/'+a+'-1440x900-'
 t=json.load(open(f+'trace.json'))
 print(a,'desktop',' '.join(str(x['act']) for x in t))
 for suffix in ['active','three','one','removed','undo','egg','reload','reopen','single']:
  s=Path(f+suffix+'.txt').read_text()
  print(suffix, re.findall(r'(?:spinbutton|textbox).*',s), len(re.findall(r'checkbox ',s)),re.findall(r'checkbox "(?:水|白米|雞蛋|青蔥|醬油).*',s))
 for phone in ('390x844','320x568','390x640','320x480'):
  pre='phone/'+a+'-'+phone+'-'
  if not Path(pre+'reopen.csv').exists():print('ERROR',pre);continue
  t=json.load(open(pre+'trace.json'))
  print(pre, len([x for x in t if x['act'] in ('tap','touchscreen.tap')]),re.findall(r'(?:spinbutton|textbox).*',Path(pre+'three.txt').read_text()),re.findall(r'(?:spinbutton|textbox).*',Path(pre+'lime.txt').read_text()))
  if phone=='320x480':
   print([x['value'] for x in t if x['act']=='tap'])
   print(re.findall(r'checkbox "(?:白米|檸檬汁|雞蛋|醬油).*',Path(pre+'shopping.txt').read_text()))

