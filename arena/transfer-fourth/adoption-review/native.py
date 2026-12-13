from common import *
import math
report=[];counts=Counter();view=[];cases=Counter()
def auditC(p,n):
 tag=p.name.split('--')[0] if '--' in p.name else p.parent.name
 if p.suffix=='.csv':
  early=tag.startswith('04')
  afternoon=tag.startswith('09') or '09-original/' in f
  done=tag.startswith('08') or tag=='present'
  idx=[8,9,10,12,13] if early else range(7,14) if afternoon else [7,10,11] if done else [13]
  want=crows('input' if early else 'first' if afternoon or done else 'phone')
  return tag,checkrows(rows(p),[want[i] for i in idx],True)
 if 'checkin.json' not in p.name:return
 x=read(p)
 z=clone(baseC);state='input';sel='p011';q='';scope='下午';status='all';undo=None
 if tag.startswith(('01','02','03-restored','03-reset','04','05')):
  undo=baseC['undo']
  if tag.startswith(('04','05')):scope='all';q='Jordan' if tag.startswith('04') else '李佳怡'
 elif tag.startswith('03-undo'):state='undo12'
 elif tag.startswith(('06','first-save')):
  if not tag.startswith('06-undo'):state='first';undo=11
 elif tag.startswith('07') or tag in ['09-original-next','09-original-undo']:
  sel='p009';q='C109' if n!=1 or tag!='09-original-undo' else '';state='first'
  if tag in ['07-saved','09-original-next']:state='second';undo=9
 elif tag.startswith('08'):state='first';sel='p009';status='done'
 elif tag.startswith('09') or tag=='handoff' or '09-original/' in f:
  state='first'
  if tag=='handoff' and '1440x900' not in f:sel='p009'
 elif tag.startswith('10'):state='phone';undo=11
 else:
  sel='p014';q='C114';state='first' if tag=='after-undo' else 'phone'
  if tag in ['11-saved','12-next','next']:state='third';undo=14
 if isinstance(undo,int):
  old=crows('first' if state=='phone' else 'input')[undo-1]
  undo=dict(id=old['id'],previous={k:old[k] for k in ['checkedIn','notes']})
 z.update(attendees=crows(state),selectedId=sel,filters=dict(session=scope,status=status,query=q),undo=undo)
 if n==2 and tag=='next':z['attendees'][13]['notes']='接班完成'
 return tag,[k for k in set(x)|set(z) if k not in x or k not in z or x[k]!=z[k]]
def auditU(p,n):
 if p.suffix=='.json':
  x=read(p)
  if not (isinstance(x,dict) and 'standards' in x and 'unknowns' in x):return
  return 'work',checkrows(x['standards'],states['correctS3'][0])+checkrows(x['unknowns'],baseU)
 stage='correctS3'
 if n==1:
  if f.startswith('numeric/'):stage=p.parent.name.split('-')[0].replace('reverted','excludedS5')
  if f.startswith('other-retry/') and '/both-' in f:stage='allSix'
  if f.startswith(('touch/','touch-retry/')) or (f.startswith(('receive/','received-retry/')) and '1440x900' not in f):stage='excludedS5'
 if n==2:
  if 'sequence/' in f:stage='allSix'
  elif '1440x900' not in f:stage='excludedS5'
 if n==3:
  if '/raw-reimport/' in f or '/source/' in f:stage='allSix'
  elif f.startswith(('transfer/','receive/','receive-attempt1/')) and '1440x900' not in f:stage='excludedS5'
 r=rows(p);std='included' in r[0]
 want=states[stage][0 if std else 1]
 return ('standards' if std else 'results')+'-'+stage,checkrows(r,want,True)
def auditM(p,n):
 if p.suffix=='.json':
  x=read(p)
  if not (isinstance(x,dict) and 'points' in x):return
  pts=x['points']
 else:pts=rows(p)
 a=re.search(r'V\d+',f).group(0)
 tag=re.sub(r'V\d+(-\d+x\d+)?-', '',p.parent.name) if n==2 else p.stem
 size=(re.search(r'\d+x\d+',f) or [''])[0]
 old=tag in ('02','03','01-original','same','immediate','after-select')
 short=tag in ('active','edited','post-zoom','04','05','05-short')
 phone=tag in ('back','phone','cycled','returned','lamp','live-returned','11-phone','12-received','12-final','12-reserve','14-changed','15-return','16-received','17-all','18-final')
 stage='input' if old else 'phone' if phone else 'edited'
 err=[]
 anchor=None
 if not old and not short:
  if n==1:anchor=(g/'screens'/a/'1440x900/downloads/added.json') if not f.startswith('records/') else p
  if n==2:
   if f.startswith('verify/'):anchor=next((g/'verify'/(a+'-06')).glob('*.json'))
   elif (g/f.split('/')[0]/(a+'-handoff')).exists():anchor=next((g/f.split('/')[0]/(a+'-handoff')).glob('*.json'))
  if n==3:anchor=g/('first-run' if f.startswith(('first-run/','adjusted/')) else 'audit')/a/'desk/07-add.json'
 key=(read(anchor)['points'][-1]['id'] if anchor else pts[-1]['id']) if not old and not short else None
 if not old and not short and (not key or key in [r['id'] for r in baseM['points']]):err.append('new ID')
 exp=mrows(stage,key)
 if tag=='04':exp[3].update(x=355.625,y=425.375)
 if tag=='07-deleted':exp.pop(1)
 err+=checkrows(pts,exp,p.suffix=='.csv')
 if p.suffix=='.csv':return tag,err
 if x.get('format')!=baseM['format'] or x.get('venue')!=baseM['venue']:err.append('metadata')
 if x['points']!=exp:err.append('point types or fields')
 sel=key if tag in ['06','07-add','added','seven','12-final','12-reserve','18-final','cycled'] else 'east-entry' if tag in ['undo','07-restored','08-undo'] else 'stand-b'
 if tag=='07-deleted':
  if x['selectedId'] is not None and x['selectedId'] not in [z['id'] for z in exp]:err.append('deleted selection')
 elif x['selectedId']!=sel:err.append('selection')
 ref=None
 if tag in ['immediate','02','01-original']:ref=baseM['view']
 if n==1:
  data=g/'screens'/a/'1440x900'/'downloads'
  if tag in ['reloaded','handoff']:ref=read(data/'before-reload.json')['view']
  if tag in ['received','live-received']:ref=read(data/'handoff.json')['view']
  if tag in ['returned','live-returned']:ref=read(g/'screens'/a/size/'downloads/phone.json')['view']
  if tag=='reload':ref=read(p.parent/'settled.json')['view']
 if n==2:
  if tag in ['09-handoff','10-received','12-received','received','back']:
   k={'09-handoff':'09-before','10-received':'09-handoff','12-received':size+'-11-phone','received':'handoff','back':'phone'}[tag]
   ref=read(next((p.parent.parent/(a+'-'+k)).glob('*.json')))['view']
 if n==3:
  if tag in ['11-reload','12-handoff']:ref=read(p.parent/'10-chosen.json')['view']
  if tag=='13-received':ref=read(anchor.parent/'12-handoff.json')['view']
  if tag=='16-received':ref=read(p.parent.parent/'15-return.json')['view']
 if ref is not None:
  delta=viewerr(x['view'],ref);view.append(dict(path=str(p.relative_to(B)),cssPx=delta))
  if type(delta)==str or delta>1:err.append('view')
 return tag,err
for t,func in zip(tasks,[auditC,auditU,auditM]):
 for g in sorted((B/t/'review').glob('group-*')):
  n=int(g.name[-1])
  for p in sorted(g.rglob('*')):
   f=str(p.relative_to(g))
   if 'replay' in f or p.suffix not in ['.json','.csv'] or p.stat().st_size>60000:continue
   r=func(p,n)
   if r is None:continue
   tag,err=r;counts[t+'-'+str(n)+p.suffix]+=1
   report.append(dict(path=str(p.relative_to(B)),stage=tag,errors=err))
   if err:cases[(t,n,tag,str(err)[:80])]+=1
errs=[r for r in report if r['errors']]
print('checked',len(report),'issues',len(errs),'views',len(view),'max',max(q['cssPx'] for q in view if type(q['cssPx'])!=str))
print(counts);print(cases)
for r in errs[:12]:print(r['path'],r['errors'][:2])
write(H/('native-downloads'+(sys.argv[1] if len(sys.argv)>1 else '')+'.json'),dict(savedAt=now(),files=len(report),counts=counts,exceptions=errs,views=view,downloads=report))

