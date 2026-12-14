from pathlib import Path
from PIL import Image,ImageChops
import io,base64,json,sys,datetime
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
d=root/'review/group-3'
aliases=['W03','W16','W21','W13'];sizes=['1440x900','390x640','320x480']
def load(f):return json.loads(Path(f).read_text())
def save(f,x):Path(f).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def path(f):return str(Path(f).relative_to(d))
def rgba(f):return Image.open(f).convert('RGBA')
def dataimage(s):return rgba(io.BytesIO(base64.b64decode(s.split(',',1)[-1])))
def profile(im):
 return dict(size=list(im.size),alphaCounts=[(i,n) for i,n in enumerate(im.getchannel('A').histogram()) if n][:18],alphaMinMax=im.getchannel('A').getextrema())
def differences(a,b):
 if a.size!=b.size:return dict(measured=a.size,expected=b.size,different=None)
 ch=ImageChops.difference(a,b).split()
 rgb=ImageChops.lighter(ImageChops.lighter(ch[0],ch[1]),ch[2]);allch=ImageChops.lighter(rgb,ch[3])
 return dict(different=sum(allch.histogram()[1:]),rgb=sum(rgb.histogram()[1:]),alpha=sum(ch[3].histogram()[1:]),bbox=allch.getbbox(),maxAbs=allch.getextrema()[1])
def splitcheck(download,before,after,px):
 got=rgba(download)
 if before.size!=after.size:return dict(expectedSizeMismatch=[before.size,after.size])
 expect=after.copy();expect.paste(before.crop((0,0,px,after.height)),(0,0))
 return dict(download=path(download),observedDivider=px,**profile(got),**differences(got,expect),seam=[(x,y,got.getpixel((x,y))) for x in [px-1,px] if 0<=x<got.width for y in [73,89,110,135] if y<got.height])
def info(f):
 obj=load(f)
 parts=obj['layers']
 q=dict(file=path(f),width=obj['info']['width'],height=obj['info']['height'],active=obj['info'].get('layer_active'),layers=[dict(id=l['id'],name=l['name'],type=l['type'],visible=l['visible'],xy=[l['x'],l['y']],wh=[l['width'],l['height']],color=l.get('color'),status=l.get("status"),strokes=len(l['data'] or [])) for l in parts],embedded=len(obj.get('data',[])))
 ext=next((v for k,v in obj.items() if isinstance(v,dict) and 'before' in v),None)
 if ext:q.update(pinned=profile(dataimage(ext['before'])),ratio=ext.get('split'),transparency=ext.get('transparency'))
 return q
def pin(f):
 return dataimage(next(v for v in load(f).values() if isinstance(v,dict) and 'before' in v)['before'])
def analyze(base,alias,sz):
 z=load(base/'record.json');o=z['observations'];report={}
 def png(k):return rgba(base/(k+'.png'))
 def js(k):return base/(k+'.json')
 def observed(k):
  k=o[k]
  return round(int(k['px'])*240/int(k['max']))
 def cut(k,obs,before,after):
  return splitcheck(base/(k+'.png'),before,after,observed(obs))
 def bands(image):
  return {str(x):[y for y in range(image.height) if max(image.getpixel((x,y))[:3])<=15 and image.getpixel((x,y))[3]==255] for x in (55,120,185)}
 def sample(k,obs=None):
  rec=o[obs or k];box=rec['art'];im=png(k)
  row={}
  for x in [0.23,.5,.77]:
   vals=[]
   for y in [.14,.28,.45,.55,.68,.84]:
    u=round(box[0]+box[2]*x);v=round(box[1]+box[3]*y)
    if any(0<=u<im.width and 0<=v+dy<im.height and max(im.getpixel((u,v+dy))[:3])<48 for dy in [-1,0,1]):vals.append(y)
   row[str(x)]=vals
  return dict(art=box,marks=row)
 tags=['02','03-undo','03-redo','04-hidden','04-shown','07','11','12']
 layers={name:info(js(name)) for name in [*(t+'-proof' for t in tags),'10-native','10-original-edited','11-portable','12-layers','12-final'] if js(name).exists()}
 report['files']=layers
 report['contexts']=z['contexts']
 report['editor']={k:o[k] for k in o if isinstance(o[k],dict) and 'layers' in o[k]}
 report['keyboard']=o.get('keyboard')
 report['downloadedPNG']={v['name']:{**profile(rgba(d/v['file'])),'blackY':bands(rgba(d/v['file']))} for v in z['downloads'] if v['file'].lower().endswith('.png')}
 report['screens']={k:sample(k) for k in o if k.endswith(('-before','-after','-split')) or k in ['05-start','05-left-mid','05-right-mid','06-before','06-after','07-new-pin','12-undo','12-redo']}
 for k,orig in [('05-left','left'),('05-right','right'),('08-cut1','cut1'),('08-cut2','cut2'),('11-sent','sent'),('11-received','received')]:report['screens'][k]=sample(k,orig)
 report['dividers']={k:observed(k) for k in o if isinstance(o[k],dict) and 'px' in o[k] and o[k].get('max') and o[k].get('px') is not None}
 report['drags']=[]
 for a in z['actions']:
  if a.get('name') in ['05-left','05-right','08-cut1','08-cut2'] and a.get('pts'):
   b=a['art'];report['drags'].append(dict(label=a['name'],art=b,sourcePixelPath=[round((pt['x']-b['x'])/b['width']*240,2) for pt in a['pts']]))
 original=rgba(root/'fixtures/harbor.png');first=png('02-first');third=png('06-third-full');four=png('09-current');new=png('12-full')
 second=first.copy();second.paste(third.crop((0,94,240,122)),(0,94))
 report['beforeMatches']={tag:differences(pin(js(tag+'-proof')),first if tag in tags[:5] else third) for tag in tags}
 report['beforeMatches'].update({tag:differences(pin(js(tag)),third) for tag in ['11-portable','12-final']})
 report['comparison']={}
 for k,after in [('02',second),('03-undo',first),('03-redo',second),('04-hidden',original),('04-shown',second),('07',four),('11',four),('12',new)]:
  name=k+'-comp';report['comparison'][name]=cut(name,name,first if k in tags[:5] else third,after)
 for k in ['05-left-download','05-right-download']:report['comparison'][k]=cut(k,k,first,second)
 for k,expected in [('08-a',four),('08-b',four),('12-undo-file',four),('12-redo-file',new)]:report['comparison'][k]=cut(k,k,third,expected)
 report['nativeMatches']={'originalOpen':differences(png('10-original-current'),four),'originalHidden':differences(png('10-original-hide-png'),original),'originalSaveEdit':differences(png('10-original-edited-image'),four),'received':differences(png('11-full'),four),'nextStroke':differences(new,four),'beforeToCurrent':differences(four,third),'undo':differences(png('12-undo-file'),png('11-comp')),'redo':differences(png('12-redo-file'),png('12-comp'))}
 report['geometry']={k:o[k] for k in ['sent','received','left','right','cut1','cut2']}
 report['layerMatches']={}
 for a,b in [('10-native','11-portable'),('10-native','11-proof'),('12-final','12-layers'),('03-redo-proof','02-proof'),('04-shown-proof','02-proof')]:
  x,y=load(js(a)),load(js(b));report['layerMatches'][a+' to '+b]=dict(active=x['info']['layer_active']==y['info']['layer_active'],layers=x['layers']==y['layers'],embedded=x['data']==y['data'])
 for tag in ['10-native','12-layers']:
  if 'pinned' in layers[tag]:
   report['beforeMatches'][tag]=differences(pin(js(tag)),third)
 report['fileDifferencesAfterRedo']=[dict(layerId=a.get('id'),fields={k:[str(a.get(k))[:100],str(b.get(k))[:100]] for k in set(a)|set(b) if a.get(k)!=b.get(k)}) for a,b in zip(load(js('12-layers'))['layers'],load(js('12-final'))['layers'])]
 save(base/'measurements.json',report)
 return report
if __name__=='__main__':
 batch=sys.argv[2] if len(sys.argv)>2 else 'c1'
 for alias in aliases:
  for sz in sizes:
   b=d/batch/alias/sz
   if not (b/'record.json').exists():continue
   z=load(b/'record.json')
   if not z.get('done') or z.get('blockedStages'):
    print(alias,sz,'pending',z['shots'][-1]['name'],list(z.get('blockedStages',{})),z.get('error','')[:96]);continue
   a=analyze(b,alias,sz)
   print(alias,sz,'diff',{k:v['different'] for k,v in a['comparison'].items() if v['different']},'pins',{k:v['different'] for k,v in a['beforeMatches'].items() if v['different']},'native',[v['different'] for k,v in a['nativeMatches'].items()],'extra',[k for k in ['10-native','12-layers'] if 'pinned' in a['files'][k]],'redo',[v for v in a['fileDifferencesAfterRedo'] if v['fields']])
