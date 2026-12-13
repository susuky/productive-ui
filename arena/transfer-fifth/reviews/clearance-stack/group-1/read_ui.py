from pathlib import Path
import sys,json,re
def get(f):return json.loads(f.read_text())
ref=get(Path('../../judging/clearance/assembly.json'))
for folder in sys.argv[1:]:
 print(folder)
 for f in sorted(Path(folder).glob('*/*/run.json')):
  d=get(f);x=f.parent;alias=d['alias'];sc=d['scenario']
  nTap=nTab=keys=0
  for a in d['events']:
   if a['action']=='record' and a['details']=='C06-save':break
   if a['action'].startswith('tap'):nTap+=1
   if a['action']=='keyboard reach':nTab+=a['details']['tabs']
   if a['action']=='keyboard Enter':keys+=1
  print(x.name,'OK' if d.get('completed') else str(d.get('failure'))[:190],nTab,keys,nTap)
  for file in ['restored.json','corrected.json']:
   if (x/file).is_file():print(file,'drawing restored',get(x/file)==ref)
  for name in d['screens']:
   s=get(x/(name+'.json'));doc=' '.join(s['doc'].replace('−','-').split())
   if s['scrollWidth']>s['width']:print('overflow',name,s['scrollWidth'])
   if name.endswith('focused'):
    a=s['active'];print(name,a.get('aria') or a.get('id'),a.get('value'),a['bounds'],s['focusCenterVisible']);continue
   if name in ['C06-comparison','C06-delta','C09-list','C09-versions']:
    if d['width']==1440:print(name,' '.join((s.get('dialog') or doc[doc.find("Comparison"):]).split())[:450])
    elif name.startswith('C06'):print(name,s['modalScroll'][:2],'+0.065 count',doc.count('+0.065'))
    continue
   if name.startswith('C08') and name!='C08-restored':
    if name!='C08-still':print(name,(s.get('dialog') or doc).replace('\n',' ')[:415])
    continue
   if name in ['C02-base','C04-tight']:print(name,doc[:740])
   if name.startswith('C05'):print(name,[e.get('value') for e in s['fields'] if 'w-3' in str(e['aria'])] or doc[-337:])
   if name.endswith(('fresh','versions','original')):continue
   if alias=='Z32':m=re.search(r'Minimum\s?([0-9.-]+)\s?Maximum\s?([0-9.-]+)\s?mm\s?Nominal\s?([0-9.-]+)',doc)
   else:m=re.search(r'Minimum\s?([0-9.-]+)\s?(Nominal|Maximum)\s?([0-9.-]+).*?(Maximum|Nominal)\s?([0-9.-]+)',doc)
   if m:
    if alias=='Z32':out=[m[3],m[1],m[2]]
    elif m[2]=='Nominal':out=[m[3],m[1],m[5]]
    else:out=[m[5],m[1],m[3]]
   else:out=[doc[:200]]
   print(name,*out)

