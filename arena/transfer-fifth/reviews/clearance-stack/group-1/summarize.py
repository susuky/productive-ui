import sys,pathlib,json,re
p=pathlib.Path
def read(f):return json.loads(f.read_text())
for folder in map(p,sys.argv[1:]):
 print(folder)
 for f in sorted(folder.glob('*/*/run.json')):
  d=read(f)
  print(f.parent.name,d['screens'][-1] if d['screens'] else 'no states', len(d['events']),sum(x['details']['tabs'] for x in d['events'] if x['action']=='keyboard reach'), 'taps',sum(x['action'].startswith('tap') for x in d['events']))
  for name in d['screens']:
   s=read(f.parent/(name+'.json'))
   doc=' '.join(s['doc'].replace('−','-').split())
   active=s['active']
   focus='' if not name.endswith('focused') else str([active.get('aria') or active.get('id'),active.get('value'),active['bounds'],s['focusCenterVisible']])
   if name.endswith('fresh') or name.endswith('original'):continue
   if name.endswith('comparison') or name.endswith('delta') or 'failed' in name:
    print(' ',name,' '.join((s.get('dialog') or doc[doc.find("Comparison"):]).split())[:490],s.get('modalScroll',[])[:2],s['scrollWidth'])
   elif name.endswith('invalid') or 'bad-deviation' in name or name.endswith('failure') or name.endswith('invalid-submit'):
    print(' ',name,doc[:450],doc[-260:])
   elif ('C06' in name or 'C11' in name or 'C09' in name) and d['mobile'] and not focus:continue
   else:
    a=re.findall(r'[\-+]?\d+\.\d+',doc)
    start=re.search(r'Gap range|Interference|Clearance|Touching|Gap mm|Contact|Possible',doc)
    print(' ',name,(doc[start.start():start.start()+118] if start else doc[:120]) if not focus else focus,('overflow '+str(s['scrollWidth'])) if s['scrollWidth']>s['width'] else '',(doc[-95:] if name.startswith('C09-') or name.endswith('save') else ''))
    if name in ['C02-base','C04-tight']:print('  ',doc[110:505])
    if name.startswith('C05-'):print('  ',[e.get('value') for e in s['fields'] if 'w-3' in str(e['aria'])] or doc[-330:])

