from pathlib import Path
from copy import deepcopy
import datetime, csv,json, os
out=Path(os.environ.get('REVIEW_OUTPUT', Path(__file__).resolve().parent))
base=Path(os.environ.get('REVIEW_ROOT', Path(__file__).resolve().parents[2]))
def read(p):return json.loads(p.read_text())
def save(p,o):p.write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n')
a0=read(base/'original/session.json')
u=read(base/'judging/upgrade-session.json')
o=read(base/'judging/oracle.json')
aliases=['W24','W07','W34','W10']
def records(j):return {r['id']:r for r in j['regions']}
def original():return deepcopy(records(a0))
def tracks(j):return {r['id']:[r['startMs'],r['endMs'],r['endMs']-r['startMs']] for r in j['regions']}
def native(j,expect):
 rec=records(j)
 mismatched=[key for key,value in o['expectedMetadata'].items() if j.get(key)!=value]
 if len(j['regions'])!=len(expect) or len(rec)!=len(expect):mismatched.append('size or unique IDs')
 for k,v in expect.items():
  for attr,x in v.items():
   actual=rec.get(k,{}).get(attr)
   if actual!=x or type(x)!=type(actual):mismatched.append([k,attr,x,actual])
 return {'count':len(j['regions']),'intervals':tracks(j),'differences':mismatched,'metadataAndAllRecordsMatch':not mismatched,'operations':[[r.get('type'),r.get('id')] for r in j['history']]}
def check(w,recovery=False):
 audit={};desktop=out/'core'/w/'1440x900'
 def load(name,d=desktop):return read(d/(name+'.json'))
 def ui(br,d=desktop):return {e['shot'][:-4]:e for e in load(br+'-log',d)['events'] if e['kind']=='observed UI'}
 def assess(key,j,expect):
  answer=native(j,expect)
  if answer['differences']:print('Mismatch',w,key,answer['differences'])
  return answer
 u0=deepcopy(records(u));u1=deepcopy(u0);u1['R04']=original()['R04'];u2=deepcopy(u1);del u2['R06']
 audit['SR01']={k:assess(k,load('01-'+k),expected) for k,expected in [('starter',u0),('upgraded',u0),('undo1',u1),('undo2',u2),('undo3',original())]}
 s=ui('02-03')
 audit['SR02']={k:{'filter':e['filter'],'rows':e['rows'],'selection':e['controls']} for k,e in s.items() if k.startswith('02')}
 for k in ['R02','R03']:audit['SR02'][k+'-native']=assess(k,load('02-'+k),original())
 m=load('03-clock')
 e=m['events']
 def segment(start,end):
  idx=lambda name:next(i for i,x in enumerate(e) if x['what']==name)
  return e[idx(start):idx(end)] if end else e[idx(start):]
 def event(seq,key):
  return next((x for x in seq if x['what']==key),None)
 start=segment('normal-start','seek-R02')
 seek=event(segment('seek-R02','pick-R03'),'seeked')
 preview=segment('preview-R03','seek-R03');post=segment('replay',None)
 first=event(preview,'playing');stop=event(preview,'pause')
 played=(stop['played'][-1] if stop else None)
 samples=[s for s in m['samples'] if s['wall']>first['wall'] and s['wall']<segment('seek-R03',None)[0]['wall'] and not s['paused'] and s['ready']>=3]
 audio={'normalPlay':event(start,'playing')['ms'],'normalPause':event(start,'pause')['ms'],'seekR02':seek['ms'],'playedInterval':played,'previewPlayingMs':first['ms'],'previewPauseMs':stop['ms'] if stop else None,'previewPlayingSamples':len(samples),'playingSampleEndpoints':[samples[0]['ms'],samples[-1]['ms']] if samples else None,'normalResume':event(post,'playing')['ms'],'normalStop':event(post,'pause')['ms'],'boundaryErrorMs':[played[0]-9200,played[1]-10500] if played else None}
 audit['SR03']=audio
 for vp,n in [('1440x900','04'),('390x640','11'),('320x480','12')]:
  d=out/'core'/w/vp
  if recovery and (out/'contact-recovery'/w/vp).exists():d=out/'contact-recovery'/w/vp
  glog=load(n+'-log',d)
  sums=[]
  previous=[13500,15800]
  for g in glog['gestures']:
   part=g['part'];inp=g['events'];down=g['down'];up=g['release']
   ax=g['startAxis'];az=g['releaseAxis']
   def mapTime(axis,x):return axis['origin']+(x-axis['surface']['x'])*axis['span']/axis['width']
   import math
   dx=mapTime(az,up['x'])-mapTime(ax,down['x']);delta=math.floor(dx+0.5)
   ex=[previous[0]+(0 if part=='end' else delta),previous[1]+(0 if part=='start' else delta)]
   j=read(out/g['file']);r=records(j)['R04'];actual=[r['startMs'],r['endMs']]
   eps=math.ceil(az['span']/az['width'])
   err=[a-b for a,b in zip(actual,ex)]
   good=actual[1]-actual[0]==2300 if part=='move' else actual[0]==previous[0] if part=='end' else actual[1]==previous[1]
   expect=original();expect['R04'].update(startMs=actual[0],endMs=actual[1])
   counts={k:sum(1 for e in inp if e['type']==k and e['trusted']) for k in ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend','touchcancel','pointercancel']}
   gesturesOk=counts['pointerdown']==counts['pointerup']==1 and counts['pointermove']>=2 and not counts['pointercancel']
   if n!='04':gesturesOk=gesturesOk and counts['touchstart']==counts['touchend']==1 and counts['touchmove']>=2 and not counts['touchcancel'] and len({z['contactId'] for z in inp if z['type'].startswith('touch')})==1 and all(z['touches']==(0 if z['type']=='touchend' else 1) for z in inp if z['type'].startswith('touch'))
   sums.append({'part':part,'expected':ex,'actual':actual,'duration':actual[1]-actual[0],'errorMs':err,'epsilonMs':eps,'axis':[ax['origin'],ax['span'],ax['width']],'x':[down['x'],up['x']],'preserved':good,'inBounds':0<=actual[0]<actual[1]<=20000,'withinPixel':max(map(abs,err))<=eps,'trustedEvents':counts,'completeGesture':gesturesOk,'native':assess(part,j,expect)})
   previous=actual
  audit['SR'+n]={'gestures':sums,'firstFailures':glog['firstFailures']}
  if n!='04':
   expect=original();expect['R04'].update(startMs=5073,endMs=10041)
   audit['SR'+n]['exact']=assess(n,load(n+'-exact',d),expect)
   last=ui(n,d)[n+'-exact']
   audit['SR'+n]['exactUI']={'rows':last['rows'],'controls':last['controls']}
 b=original();b['R04'].update(startMs=5073,endMs=10041)
 audit['SR05']={k:assess(k,load('05-'+k),b if k!='undo' else original()) for k in ['valid','bad1','bad2','bad3','bad4','reopen','undo']}
 audit['SR05']['attempts']=[{'actual':e['form'],'error':e['error']} for k,e in ui('05').items() if 'bad' in k]
 audit['SR06']={k:{'filter':e['filter'],'selected':[r['id'] for r in e['rows'] if r.get('selected')=='true'],'editor':e['form']} for k,e in ui('06').items()}
 draft=original();draft['R03'].update(note='East gate draft 47')
 for k in ['kept','committed','final']:audit['SR06'][k]=assess(k,load('06-'+k),original() if k=='kept' else draft)
 rail=next(r for r in load('07-added')['regions'] if r['label']=='Rail');railId=rail['id']
 br=original();br[railId]=dict(id=railId,label='Rail',startMs=11231,endMs=12367,note='Platform')
 audit['SR07']={'Rail':rail,'assignedDistinctId':railId not in original(),'keyboardAccess':[[e['selector'],e['tabs']] for e in load('07-log')['events'] if e['kind']=='Tab to']}
 for k in ['added','edited','deleted','undo']:
  if k=='edited':br[railId]['note']='Platform 2'
  audit['SR07'][k]=assess(k,load('07-'+k),original() if k=='deleted' else br)
 x=ui('08-10')
 H={r['id']:r for r in o['H']}
 j=load('08-H')
 audit['SR08']={'filter':x['08-filter']['filter'],'visible':[r['id'] for r in x['08-filter']['rows']],'native':assess('08',j,H),'lastHistory':j['history'][-1]}
 csvfile=desktop/'09-H.csv'
 with csvfile.open(encoding='utf-8-sig',newline='') as f:
  rows=[{k.lower():v.replace('\r\n','\n') for k,v in r.items()} for r in csv.DictReader(f)]
 errors=[]
 if len(rows)!=5 or {r.get('id') for r in rows}!=set(H):errors.append('count or IDs')
 for r in rows:
  for k in ['id','label','startMs','endMs','note']:
   if r.get(k.lower())!=str(H.get(r['id'],{}).get(k)):errors.append([r['id'],k,r.get(k.lower())])
 audit['SR09']={'filter':x['09-filter']['filter'],'visible':[r['id'] for r in x['09-filter']['rows']],'records':rows,'differences':errors}
 audit['SR10']={k:assess(k,load('10-'+k),{r['id']:r for r in o[exp]}) for k,exp in [('received','H'),('undo','afterUndo'),('continued','continued')]}
 return audit
if __name__=='__main__':
 for w in aliases:
  try:
   result=check(w)
   save(out/f'{w}-readback.json',result)
   if (out/'contact-recovery'/w).exists():
    recovered=check(w,True)
    save(out/f'{w}-contact-readback.json',{key:recovered[key] for key in ['SR11','SR12'] if (out/'contact-recovery'/w/('390x640' if key=='SR11' else '320x480')).exists()})
   print(w,'media',result['SR03'],'CSV',result['SR09']['differences'])
   for k in ['SR04','SR11','SR12']:print(w,k,[(g['part'],g['actual'],g['errorMs'],g['preserved'],g['completeGesture']) for g in result[k]['gestures']])
  except Exception as e:
   import traceback
   traceback.print_exc()
