import json,sys,glob
from pathlib import Path
from sheet import sheet
tags=['V31','V34','V30','V09']
def read(f):return json.loads(Path(f).read_text(encoding='utf-8-sig'))
def names(f):return sorted(s for s in f.glob("*.json") if s.stem!='work')
sizes=['390x844','320x568','390x640','320x480']
if __name__=='__main__':
 folder=Path(sys.argv[1])
 for a in tags:
  base=folder/a
  for tag in ['desk']+sizes+[s+'/desktop' for s in sizes]:
   d=base/tag
   if not d.exists():continue
   files=names(d)
   short=read(d/'work.json') if (d/'work.json').exists() else []
   print(a,tag,'+'.join(f.name[:2] for f in files),[r['action'] for r in short if r['action'] in ['touch-scroll','locator-assisted tap','retry','error']])
   for r in short:
    if r['action']=='error':print(r['err'][:180])
    if r['action']=='first-input' and r['actual']!=r['expected']:print('first',r)
   if tag=='desk' or tag=='320x480':
    for f in files:
     r=read(f);print(f.name[:2],len(r['points']),r['selectedId'],r['view'],r['points'][3]['note'].replace('\n','/'),r['points'][3]['done'])
  for phase in sys.argv[2:]:
   imgs=[base/s/(phase+'.png') for s in sizes]
   if all(f.exists() for f in imgs):sheet(str(base/phase),imgs)

