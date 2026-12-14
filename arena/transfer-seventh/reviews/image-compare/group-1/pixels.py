"""Read only recorded native outputs, visible raster evidence and interactions."""
from pathlib import Path
import json,base64,io,sys,math
from PIL import Image,ImageChops
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
out=Path(__file__).resolve().parent
aliases=['W12','W20','W09','W04']
sizes=['1440x900','390x640','320x480']
def read(f):return json.loads(f.read_text())
def store(f,d):f.write_text(json.dumps(d,ensure_ascii=False,indent=2))
def decode(s):
 return Image.open(io.BytesIO(base64.b64decode(s.split(',',1)[1]))).convert('RGBA')
def diff(x,y):
 if x.size!=y.size:return {'sizeMismatch':[x.size,y.size]}
 diff=ImageChops.difference(x,y)
 box=ImageChops.lighter(ImageChops.lighter(*diff.split()[:2]),ImageChops.lighter(*diff.split()[2:]))
 return {'pixels':x.width*x.height-box.histogram()[0],'bounds':box.getbbox()}
def split(left,right,col):
 z=left.copy()
 z.paste(right.crop((col,0,right.width,right.height)),(col,0))
 return z
def summary(d):
 r=read(d/'record.json')
 a=r['alias'];s=r['size'];tag=d.parent.parent.name
 obs={x['label']:x for x in r['actions'] if x['action']=='observe'}
 gestures=[x for x in r['actions'] if x['action']=='drag']
 proofBounds=[x['b'] for x in r['actions'] if x['action']=='split-bounds']
 def im(name):return Image.open(d/(name+'.png')).convert('RGBA')
 orig=Image.open(root/'fixtures/harbor.png').convert('RGBA')
 views=[(m['innerWidth'],m['innerHeight'],m['scale']) for m in r['viewports']]
 E={'size':s,'alias':a,'source':tag,'input':r['config'],'actualViewports':sorted(set(views)),'totalViews':len(views),'browserErrors':r['browserErrors'],'blockedRequests':r['blockedNetwork'],'complete':r['complete'],'originalError':r.get('originalError'),'error':r.get('error')}
 E['gestures']=[{'kind':x['label'],'who':x['who'],'input':x['device'],'n':len(x['events']),'first':x['events'][0],'last':x['events'][-1]} for x in gestures]
 E['ui']={k:{p:v[p] for p in ('layers','tool','color','canvas','focus')} for k,v in obs.items()}
 E['dialogs']=[x for x in r['actions'] if x['action']=='file-dialog']
 E['keyboard']=[x for x in r['actions'] if x['action'] in ('keydown','keyboard-issue')]
 E['modes']=[x for x in r['actions'] if x['action']=='view-mode']
 E['nativeFiles']=r['files']
 E['nativeProjects']={}
 E['cuts']={};E['changeRows']={};E['comparisons']={};E['pngs']={};E['proofBounds']=proofBounds
 for k,v in obs.items():
  if not v['sliders'] or v['sliders'][0][1]==None:continue
  id,n,t,b=v['sliders'][0]
  if b['width']>0:
   frac=float(n)/(240 if id=='proof-divider' else 100)
   E['cuts'][k]={'aria':t,'ratio':frac,'column':round(240*frac),'actualCenterCSS':b['x']+b['width']/2}
 def pair(x,y):
  if not (d/(x+'.png')).exists() or not (d/(y+'.png')).exists():return
  E['comparisons'][x+' ↔ '+y]=diff(im(x),im(y))
 if (d/'art-initial.png').exists():E['comparisons']['art-initial ↔ harbor.png']=diff(im('art-initial'),orig)
 for x,y in [('art-first','art-pinned'),('art-undo','art-first'),('art-redo','art-second'),('art-hide','art-initial'),('art-show','art-second'),('art-returned','art-second'),('art-ready','art-fourth'),('M09-native','art-fourth'),('original-open','M09-native'),('original-hide','art-initial'),('original-show','M09-native'),('recipient-open','M09-native'),('recipient-undo','M09-native'),('M11-restored','M08-second'),('undo-split','M08-second'),('recipient-edit','original-edited')]:
  pair(x,y)
 for k,left,right in [('M02','first','second'),('M03-undo','first','undo'),('M03-redo','first','redo'),('M04-hide','first','hide'),('M04-show','first','show'),('M06','first','second'),('M07','third','fourth'),('M11-restored','third','fourth'),('M12-next','third','recipient-edit')]:
  for mode,name in [('before',left),('after',right)]:
   pair('render-'+k+'-'+mode,('art-' if not name.startswith('recipient') else '')+name)
 for p in [*d.glob('art-*.png'),*d.glob('recipient-*.png'),*d.glob('original-*.png'),*d.glob('M09-native.png')]:
  x=im(p.stem)
  E['changeRows'][p.stem]={'size':x.size,'blackAtColumn120':[y for y in range(x.height) if x.getpixel((120,y))[:3]==(0,0,0)],'differenceFromSource':diff(x,orig)}
 for p in [d/f['file'] for f in r['files'] if f['file'].endswith('.json')]:
  j=read(p)
  layer=[{'type':l['type'],'name':l['name'],'id':l['id'],'width':l['width'],'visible':l['visible'],'strokes':len(l['data'] or [])} for l in j['layers']]
  info={'size':[j['info']['width'],j['info']['height']],'layers':layer,'active':j['info']['layer_active'],'imageVsFixture':diff(decode(j['data'][0]['data']),orig)}
  if 'comparison' in j:
   info['split']=j['comparison']['split']
   info['beforeVsThird']=diff(decode(j['comparison']['before']),im('art-third'))
  if (d/'M10-native.json').exists():
   origLayers=read(d/'M10-native.json')['layers']
   info['sameFirstLayers']=j['layers'][:len(origLayers)]==origLayers
  E['nativeProjects'][p.name]=info
 if (d/'art-third.png').exists():
  for name,ref,cutLabel in [('M08-first','M09-native','M08-first'),('M08-second','M09-native','M08-second'),('M11-restored','M09-native','M11-restored-split'),('M12-split','recipient-edit','M12-next-split'),('undo-split','M09-native','restored-undo-split'),('continued','recipient-resumed','resumed-split')]:
   if not (d/(name+'.png')).exists() or cutLabel not in E['cuts'] or not (d/(ref+'.png')).exists():continue
   png=im(name);l=im('art-third');current=im(ref)
   col=E['cuts'][cutLabel]['column']
   if png.size!=l.size:
    E['pngs'][name]={'sizeMismatch':png.size};continue
   measured=ImageChops.difference(png,l).convert('RGB').getbbox()
   actual=measured[0] if measured else None
   v={'size':png.size,'observedColumn':col,'firstDifferentColumn':actual,'differenceAtObserved':diff(png,split(l,current,col)),'reference':ref,'firstDifferentBounds':measured,'differenceAtActual':diff(png,split(l,current,actual)) if actual!=None else None}
   E['pngs'][name]=v
 if len(proofBounds)>=2:
  E['dragFrames']=[]
  for i,k in enumerate(('left','right')):
   b=proofBounds[i]
   for step in ['moving','released']:
    label='M05-'+k+'-'+step
    if not (d/(label+'.png')).exists():continue
    screen=im(label)
    samples={}
    for col in [49,112,120,128,191]:
     x=math.floor(b['x']+b['width']*col/240)
     y=math.floor(b['y']+b['height']*63.5/160)
     samples[col]=screen.getpixel((x,y))[:3]
    E['dragFrames'].append({'label':label,'samplesAtBrush2':samples,'cut':E['cuts'][label]})
 return E
if __name__=='__main__':
 for a in aliases:
  for s in sizes:
   d=out/(sys.argv[2] if len(sys.argv)>2 else 'core1')/a/s
   if not (d/'record.json').exists():continue
   E=summary(d)
   store(d/'pixels.json',E)
   print(a,s,E['complete'], 'comparisons',len(E['comparisons']), 'different', {k:v for k,v in E['comparisons'].items() if v.get('pixels')!=0},'cuts',[(k,v.get('observedColumn'),v.get('firstDifferentColumn'),v.get('differenceAtObserved',{}).get('pixels')) for k,v in E['pngs'].items()],'originalError',str(E.get('originalError'))[:135])
