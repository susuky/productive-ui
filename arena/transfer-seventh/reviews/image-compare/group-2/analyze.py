from pathlib import Path
import json,sys,io,base64,os
from PIL import Image
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
out=root/'review/group-2'
aliases=['W08','W01','W35','W22']
sizes=['1440x900','390x640','320x480']
def read(p):return json.loads(p.read_text())
def pixels(im):
 im=im.convert('RGBA')
 return list(im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata())
def embedded(string):return pixels(Image.open(io.BytesIO(base64.b64decode(string.split(',')[1]))))
def diff(a,b):return sum(i!=j for i,j in zip(a,b))+abs(len(a)-len(b))
def black(x):return max(x[:3])<32 and (len(x)<4 or x[3]==255)
def layerSummary(x):
 return [{'id':v['id'],'name':v['name'],'type':v['type'],'visible':v['visible'],'marks':[[round(v['x']+g[0][0],3),round(v['y']+g[0][1],3),round(v['x']+g[-1][0],3),round(v['y']+g[-1][1],3)] for g in v.get('data') or [] if g] if v['type']=='brush' else []} for v in x['layers']]
rows=[32,112,62,134,88,48]
origin=pixels(Image.open(root/'fixtures/harbor.png'))
def analyze(alias,size,folder=None):
 if folder is None:folder=os.environ.get('RUN') or ('selector-correction' if alias in ('W35','W22') else 'first')
 path=out/folder/alias/size
 stages=['draft','sender','ordinary','receiver']
 if not all((path/(stage+'.json')).is_file() for stage in stages):return
 sessions={k:read(path/(k+'.json')) for k in stages}
 if not all('ended' in d for d in sessions.values()):return
 misses=[s['file'] for d in sessions.values() for s in d['snapshots'] if '-blocked' in s['file']]
 if misses:print(misses);return
 files={v['key']:v['path'] for d in sessions.values() for v in d['downloads']}
 snaps={Path(s['file']).stem:s for d in sessions.values() for s in d['snapshots']}
 png={n:Image.open(out/p) for n,p in files.items() if p.endswith('.png')}
 pix={n:pixels(i) for n,i in png.items()}
 jsons={n:read(out/p) for n,p in files.items() if p.endswith('.json')}
 scene={}
 cuts={}
 for name,s in snaps.items():
  dic={v[0]:v for v in s['nodes']}
  div=dic.get('proof-slider',dic.get('proof-divider'))
  if div and div[4]:
   ratio=float(div[4])/(100 if alias=='W22' else 240)
   cuts[name]=round(240*ratio,4)
  art=dic.get('proof-images') or dic.get('proof-paper') or dic.get('proof-art')
  if not art:continue
  box=art[3]; im=Image.open(out/s['file']).convert('RGB')
  def screen(x,y):
   X=int(box['x']+box['width']*x/240);Y=int(box['y']+box['height']*y/160)
   return min(max(im.getpixel((X,Y+j))) for j in [-1,0,1])
  scene[name]={'sourceLinesAtX48And192':[[y for y in rows if screen(x,y)<35] for x in [48,192]],'x120y112':screen(120,112),'art':[box[u] for u in ['x','y','width','height']]}
 first=pix['M02-first'];third=pix['M06-third'];current=pix['M09-current'];nxt=pix['M12-current'];last=pix['M12-final']
 second=[first[i] if 55<=i//240<70 else px for i,px in enumerate(third)]
 def selectedBefore(n):
  if n.startswith(('M02','M03','M04','M05')):return first
  return third
 def selectedAfter(n):
  if n=='M03-undo':return first
  if n=='M04-hidden':return origin
  if n.startswith(('M02','M03','M04','M05')):return second
  if n in ['M12-next','M12-redo']:return nxt
  if n=='M12-continued':return last
  return current
 splitShots={'M02-paint':'M02-paint-split','M03-undo':'M03-undo-split','M03-redo':'M03-redo-split','M04-hidden':'M04-hidden-split','M04-shown':'M04-shown-split','M05-left':'M05-left-end','M05-right':'M05-right-end','M08-a':'M08-a-end','M08-b':'M08-b-end','M11-sent':'M11-sent-end','M11-received':'M11-received','M12-next':'M12-next-split','M12-undo':'M12-undo-split','M12-redo':'M12-redo-split','M12-continued':'M12-continued-split'}
 splits={}
 for n,snapname in splitShots.items():
  before,after,received=selectedBefore(n),selectedAfter(n),pix[n]
  est=round(cuts[snapname])
  mismatches={k:sum(value!=(before[i] if i%240<k else after[i]) for i,value in enumerate(received)) for k in [est,est-1,est+1]}
  best=min(mismatches,key=mismatches.get)
  splits[n]={'image':files[n],'dimensions':list(png[n].size),'snapshot':snaps[snapname]['file'],'displayedCutPx':cuts[snapname],'observedCutPx':best if before!=after else None,'mismatchesAtDisplay':mismatches[est],'mismatchWithinOnePixel':mismatches[best],'testedPixels':len(received)}
 full={}
 for n,src in [('M02-first',origin),('M06-third',first),('M09-current',third),('M10-native-full',current),('M10-native-off',origin),('M10-native-next',nxt),('M11-restored',current),('M12-current',current),('M12-final',nxt)]:
  dat=pix[n];delta=[i for i,p in enumerate(dat) if p!=src[i]]
  full[n]={'image':files[n],'dimensions':list(png[n].size),'changedCount':len(delta),'changedRows':sorted(set(i//240 for i in delta)),'changedXRange':[min(i%240 for i in delta),max(i%240 for i in delta)] if delta else [],'lines':[[y for y in rows if black(dat[240*y+x])] for x in [48,192]]}
 projects={}
 for n,data in jsons.items():
  extra=data.get('proof') or data.get('comparison') or {}
  projects[n]={'file':files[n],'dimensions':[data['info']['width'],data['info']['height']],'active':data['info']['layer_active'],'layers':layerSummary(data),'baseImagePixelDelta':diff(embedded(data['data'][0]['data']),origin),'beforePixelDelta':diff(embedded(extra['before']),third) if 'before' in extra else None,'portableRatio':extra.get('split',extra.get('position'))}
 meta={}
 for k,d in sessions.items():
  events=[json.loads(x) for x in (path/(k+'.events.jsonl')).read_text().splitlines() if x]
  gestures=[]
  touch=size!='1440x900'
  down,move,up=('touchstart','touchmove','touchend') if touch else ('pointerdown','pointermove','pointerup')
  gesture=None
  for x in events:
   if x[1]==down:gesture={'start':x[4:6],'target':x[3],'moveCount':0,'time':x[0]}
   if x[1]==move and gesture:gesture['moveCount']+=1
   if x[1]==up and gesture:
    if gesture['moveCount']:gestures.append(dict(gesture,release=x[4:6]))
    gesture=None
  meta[k]={'actual':d['actual'],'started':d['started'],'ended':d['ended'],'gestures':gestures,'numScreenshots':len(d['snapshots']),'numDownloads':len(d['downloads']),'badViews':[v['file'] for v in d['snapshots'] if v['css']!=[int(i) for i in size.split('x')] or v['dpr']!=1 or v['viewport'][2]!=1],'keys':[x[6] for x in events if x[1]=='keydown'],'errors':d['errors'],'blockedRequests':d['blockedRequests']}
 layers={name:{'layers':s['layers'],'tool':s['tool'],'canvas':[n[3] for n in s['nodes'] if n[0]=='canvas_minipaint_background'][0]} for name,s in snaps.items() if name in ['M01-image','M01-draft','M01-draft-off','M01-draft-on','M02-first','M02-pinned','M02-second','M03-undo-edit','M03-redo-edit','M04-hidden','M04-shown','M06-resume','M06-third','M07-fourth','M10-native','M10-off','M10-on','M10-ordinary-edit','M11-editable','M12-next','M12-undo','M12-redo','M12-continued']}
 result={'alias':alias,'viewport':size,'sessions':meta,'downloads':files,'screens':scene,'displayedCutsPx':cuts,'splits':splits,'regularExports':full,'nativeProjects':projects,'editor':layers}
 (path/'analysis.json').write_text(json.dumps(result,indent=2)+'\n')
 print(alias,size,'view issues',sum(len(d['badViews']) for d in meta.values()),'gestures',[len(d['gestures']) for d in meta.values()],'bad splits',[(n,d['mismatchWithinOnePixel']) for n,d in splits.items() if d['mismatchWithinOnePixel']],'json',[(n,d['baseImagePixelDelta'],d['beforePixelDelta']) for n,d in projects.items() if d['baseImagePixelDelta'] or d['beforePixelDelta']],'errors',sum(len(d['errors']) for d in meta.values()))
if __name__=='__main__':
 for a in aliases:
  for s in sizes:analyze(a,s)

