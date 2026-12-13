"""Read actual screen pixels at the sail, jib and sun, and the native history in the captured editor."""
from pathlib import Path
from PIL import Image
import json,math,os
os.chdir(Path(__file__).resolve().parent)
def read(f):return json.loads(f.read_text())
report={}
for n,aliases in enumerate([['Z09','Z34'],['Z36','Z30'],['Z20','Z11']],1):
 root=Path('replay/svg-palettes')/f'group-{n}'
 for a in aliases:
  states={};folders={}
  for p in sorted(root.glob('adopt-*/'+a+'/*.json')):
   if p.name not in ['observed.json','observations.json','run.json']:continue
   j=read(p)
   assert not j['errors'] and not j.get('issues') and not j.get('failures') and not j.get('exceptions')
   data=j.get('captures') or j.get('states')
   states.update(data);folders.update({k:p.parent for k in data})
  stats={'native':{},'screen':{}}
  for kind in ['explicit','implicit']:
   start=next(k for k in states if k.endswith(kind+'-fill') or k.endswith(kind+'-applied'))
   pre=start.rsplit('-',1)[0]
   sequence=[start,pre+'-undo',pre+'-redo']
   history=[states[k]['history']['undo'] for k in sequence]
   fill=[[states[k]['shapes'][shape]['fill'] for shape in ('tag','seal')] for k in sequence]
   assert history==[2,1,2] and fill[0]==fill[2]==['rgb(18, 115, 168)']*2 and fill[1]==['rgb(232, 116, 57)','rgb(68, 187, 164)']
   stats['native'][kind]={'history':history,'fill':fill}
  draw=next(k for k in states if k.endswith('07-draw'))
  series=[k for k in states if '07-' in k and (k.endswith('-undo') or k.endswith('-redo') or k==draw)]
  stats['drawingObjects']=[len(states[k]['shapes']) for k in series]
  assert stats['drawingObjects']==[5,4,5]
  screenTests=[['S11-fill','S11-undo','S11-redo','S12-fill'],['11-blue','11-undo','11-redo','12-green'],['S11-applied','S11-undo','S11-redo','S12-applied']][n-1]
  for k in screenTests:
   p=folders[k]/(k+'.png')
   state=states[k]
   image=Image.open(p).convert('RGB')
   pixels={}
   for id,x,y in [('mainsail',74,76),('jib',115,80),('sun',155,49)]:
    shape=state['shapes'][id];origin=shape['bbox'];drawn=shape['screen']
    point=(math.floor(drawn[0]+(x-origin[0])*drawn[2]/origin[2]),math.floor(drawn[1]+(y-origin[1])*drawn[3]/origin[3]))
    pixels[id]=dict(css=shape['fill'],point=point,rgb=image.getpixel(point))
   stats['screen'][k]=dict(path=str(p),viewport=state['viewport'],pixels=pixels)
  print(a,stats['drawingObjects'],[[v['rgb'] for v in e['pixels'].values()] for e in stats['screen'].values()])
  report[a]=stats
Path('live-observations.json').write_text(json.dumps(report,indent=2)+'\n')
