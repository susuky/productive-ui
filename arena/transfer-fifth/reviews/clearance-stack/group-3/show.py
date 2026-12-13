import json,sys,pathlib,re
root=pathlib.Path(__file__).parent
for file in sorted((root/sys.argv[1]/sys.argv[2]).glob('*/*/trace.json')):
 d=json.loads(file.read_text())
 if len(sys.argv)>3 and d['test'] not in sys.argv[3:]:continue
 print(d['alias'],d['viewport'][0],d['test'],'events',len(d['events']),'errors',d['errors'],'issues',[(x['step'],x['error'][:120]) for x in d['issues']])
 for key,s in d['states'].items():
  if key.endswith('menu'):continue
  text=s['text'].replace('\xa0',' ').replace('\n',' ')
  index=[m.start() for m in re.finditer('Minimum|Min ',text)]
  v=' | '.join(text[max(0,i-53):i+88] for i in index[:2]) or text[:160]
  print(key,s['focus'][:3],s['width'],v,('... '+text[-142:]) if any(x in key for x in ['invalid','compare','problem','versions','tightened','rank']) else '')

