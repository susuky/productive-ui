from pathlib import Path
import json,sys
from PIL import Image,ImageChops
here=Path(sys.argv[1]).resolve()/'review/group-2' if len(sys.argv)>1 else Path(__file__).resolve().parent
records=[]
for a in ['W08','W01','W35','W22']:
 for s in ['1440x900','390x640','320x480']:
  d=here/'visual'/a/s
  shots=[]
  for client in ['sender','receiver']:
   if not (d/(client+'.json')).is_file():continue
   data=json.load(open(d/(client+'.json')))
   for snap in data['snapshots']:
    f=here/snap['file']
    h=here/'host'/a/s/f.name
    if not h.exists():print('blocked',f);continue
    v=Image.open(f).convert('RGB');m=Image.open(h).convert('RGB');diff=ImageChops.difference(v,m)
    count=sum(1 for x in diff.getdata() if x!=(0,0,0))
    slider=[n[4] for n in snap['nodes'] if n[4]!=None]
    shots.append((count,slider))
    records.append(dict(alias=a,size=s,step=f.stem,config=data['settings'],actual=data['actual'],snapshotCSS=snap['css'],visualViewport=snap['viewport'],dpr=snap['dpr'],slider=slider,host=str(h.relative_to(here)),replay=str(f.relative_to(here)),replayRecord=str((d/(client+'.json')).relative_to(here)),diffPixels=count,diffBounds=diff.getbbox(),waits=[v for v in data['actions'] if v['action']=='natural wait']))
  print(a,s,shots)
print(len(records),'replayed')
json.dump(records,open(here/'visual-observations.json','w'),indent=2)

