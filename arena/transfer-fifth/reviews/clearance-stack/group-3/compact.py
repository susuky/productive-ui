import sys,re,json,pathlib
base=pathlib.Path(__file__).resolve().parent
for f in sorted((base/sys.argv[1]/sys.argv[2]).glob('*/*/trace.json')):
 d=json.loads(f.read_text());print(d['viewport'][0],d['test'],len(d['events']),d['errors'],[x['step'] for x in d['issues']])
 for n,s in d['states'].items():
  if n.endswith(('menu','default','pending','clean')) or n.startswith('inspect-') or n in ['entry','blank','new-1','new-2','new-6','rank','original-saved','redone-pending','tightened']:continue
  if n=='original' and d['test']!='C02':continue
  t=' '.join(s['text'].split()); vals=re.findall(r'(?:Minimum|Min) ([−+\d.—-]+) Nominal ([−+\d.—-]+) (?:Maximum|Max) ([−+\d.—-]+)',t)
  print(' ',n,vals[:2] or t[:185],end='')
  if d['test']=='C12':print(' ',s['focus'][:3],s['width'],end='')
  if n in ['rank','reranked','mm','microns','undone'] and d['test'] in ['C04','C05','C07']:
   print(t[100:450],[(x[0]or x[1],x[4]) for x in s['fields'] if 'w-3' in str(x) or 'row 4' in str(x) or 'row 3' in str(x)],end='')
  if n in ['invalid','invalid-submit','invalid-file','offset','touch','compare','reopened-compare','receive-versions','saved-compare'] or n.startswith('problem'):print(' ',t[-250:],end='')
  print()

