from pathlib import Path
import json,sys,math
from collections import Counter
def read(s): return json.loads(Path(s).read_text())
art=read('rendered.json')
results={'verdict':'FAIL','target':'reviewed-v16/site/index.html','source':'reviewed-v16/source/src/editor/components/seSpinInput.js','rendered':len(art),'parse_or_duplicate_errors':[k for k,v in art.items() if v.get('error') or v.get('duplicates')],'screens':{}}
for w,h in ((1440,900),(390,640),(320,480)):
 files={}
 checks=[]
 def load(d,name):
  base=f'{d}/{w}-{name}.json'
  obj=read(base)
  files[base]=len(obj['errs'])
  return {z['label']:z for z in obj['log']}
 def note(case,passed,details=None):
  row={'case':case,'pass':bool(passed)}
  if details!=None:row['details']=details
  checks.append(row)
 def rect(v,attr):return float(v['raw']['plate'][attr])
 def idval(d,key,node,attr):return d[key]['raw'][node].get(attr)
 def history(d,key):return d[key]['hist'][0]
 def svg(d,name):return art[f'{d}/{w}-{name}.svg']
 def saved(d,name):return svg(d,name)['values']
 def same(a,b):return abs(float(a)-float(b))<=0.00501
 def undoable(d,k,a):
  p,t,u,r=[d[k+' '+x] for x in ['pre','post','undo','redo']]
  return rect(p,a)==rect(u,a) and rect(t,a)==rect(r,a) and [x['hist'][0]-p['hist'][0] for x in [p,t,u,r]]==[0,1,0,1]
 def txt(v,node):return v['raw'][node]['_txt']
 for m,method in enumerate(['type','bulk','clipboard']):
  d='clipboard' if m==2 else 'n01'; num=load(d,'num'+str(m));ft=load(d,'num'+str(m)+'re10')
  vals=[]
  for i in range(11):
   k=f'M{m}-{i}';t=num[k+' post'];e=num[k+' draft'];a=t['attr'];ok=abs(rect(t,a)-e['expect'])<1e-7 and undoable(num,k,a) and e['active']==e['value']
   if m==2 or i in [6,10]:ok &= same(saved(d,f'num{m}-{k}')['plate'][a],e['expect'])
   vals.append([e['value'],e['commit'],rect(t,a),ok])
  note('numeric '+method,all(x[-1] for x in vals),vals)
  note('reopen '+method,all(same(rect(ft['reopen'],a),v) for a,v in [('x',9.555),('y',10.8),('width',45.125),('height',26.28)]) and history(ft,'resume')==2)
 num=load('n01','num3')
 note('Escape',num['cancel']['hist'][0]==1 and rect(num['cancel'],'width')==41.625 and num['cancel']['active']=='41.625')
 for i,v in [(0,1.19*96/2.54+1),(1,1.766*16-1),(2,4.325*96/25.4+1),(3,144*7.375/100-1),(4,50.125),(5,28.375),(6,.35),(7,.42),(10,0),(11,-3.125),(13,.72),(14,.65)]:
  k=f'S{i}';t=num[k+' post'];a=t['attr'];draft=num[k+' draft'];result=rect(t,a)
  note('step '+k,same(result,v) and same(saved('n01',f'num3-{k}')['plate'][a],v) and undoable(num,k,a),[draft['value'],draft['commit'],a,result])
 for i in [0,3,6,9,14]:
  r=load('n01','num3re'+str(i));val=saved('n01','num3-S'+str(i))['plate']
  note('step reopen S'+str(i),all(same(rect(r['reopen'],a),val[a]) for a in ['x','y','width','height']) and history(r,'resume')==2)
 n=load('delta-bulk','signed')
 ctrl={z['label']:z for z in read(f'delta-bulk/{w}-upstream.json')['log']}
 note('inherited signed coordinate +1',rect(n['post0'],'x')==rect(ctrl['post0'],'x')==1 and same(rect(n['post1'],'x'),-1.035*96/25.4),{'expected_with_signed_step':-2.91,'upstream':1,'candidate':1,'classification':'inherited'})
 for mode in ['bulk','type','blur','tab','down','max']:
  m=load('mini',mode);tt=m['finish'];att='rx' if mode=='max' else 'height'
  val=tt['raw']['plate'].get(att,'0');fin=saved('mini',mode+'-export')['plate'].get(att,'0')
  note('blocked '+mode,history(m,'finish')==2 and same(fin,1000 if att=='rx' else 1.22),{'input':m['draft']['active'],'after':val,'focus':tt['focus'][0],'history':tt['hist'][:2],'download':fin})
 mt=load('mini','bulkagain');note('blocked reopened',rect(mt['reopened'],'height')==1.22,rect(mt['reopened'],'height'))
 note('upstream boundary control',saved('mini','upstream-export')['plate']['height']=='1.22')
 f=load('f01','focus');fa=load('f01','focusagain')
 note('duplicate ID',history(f,'duplicate')==1 and f['duplicate']['sel']==['plate'] and 'fold' in f['duplicate']['raw'])
 note('ID class history',all([history(f,'ID')==2,'plate' in f['undo ID']['raw'],'cobalt' in f['redo ID']['raw'],idval(f,'class','fold','class')=='westPort',idval(f,'undo class','fold','class')==None,idval(f,'redo class','fold','class')=='westPort']))
 note('focus after properties',all(history(f,k)==i for i,k in enumerate(['back move','coord','coord exit','rename','again move','again type','last move','last type','after coord enter'],5)) and idval(f,'after coord enter','cobalt','x')=='16.75')
 note('ID class reopen',idval(fa,'reopen','cobalt','class')=='velvet' and idval(fa,'reopen','foldTwo','class')=='westPort' and idval(fa,'move','cobalt','y')=='12.25')
 tool=load('f01','tools')
 if w<600:note('swipe',tool['swipe']['before']!=tool['swipe']['after'] and tool['start']['hist']==tool['swipe']['hist'] and tool['start']['sel']==tool['swipe']['sel'],[tool['swipe']['before'],tool['swipe']['after']])
 note('pointer history',all(tool[x]['focus']==['BODY'] for x in ['pointer undo','pointer redo','pointer move']) and history(tool,'pointer move')==5)
 note('Tab Enter Space Escape',all(tool[k]['focus'][0]==k.split()[-1] and history(tool,k)==n for k,n in [('enter tool_undo',4),('space tool_undo',3),('enter tool_redo',4),('space tool_redo',5)]) and tool['escape']['focus']==['BODY'] and rect(tool['move'],'x')==12.75)
 shape=load('f01','shape');sa=load('f01','shapeagain');ly=load('ly3','layer')
 note('rotation',idval(shape,'rotate','plate','transform')==idval(shape,'rotate redo','plate','transform') and idval(shape,'rotate undo','plate','transform')==None and '28.5' in idval(sa,'reopen','plate','transform') and history(sa,'move')==2)
 note('draw group',idval(shape,'group move','badge','transform')==idval(shape,'group redo','badge','transform') and not idval(shape,'group undo','badge','transform') and 'x1' in sa['reopen']['raw']['svg_1'] and 'width' in sa['reopen']['raw']['svg_2'])
 note('layer edit', [idval(ly,k,'ridge','y1') for k in ['moved line','undo','redo']]==['131','132','131'] and ly['create']['layers']==['Altar','Helios','Tundra'])
 ds='f04' if w==1440 else 'f01'
 doc=load(ds,'docs');dr=load(ds,'docsagain')
 for key,label,dims,layers,name in [('blank undo','blank',[640,480],['Layer 1'],'untitled.svg'),('A redo','a-redo',[196,144],['Altar','Helios'],'Skylark.svg'),('A undo','a-undo',[196,144],['Altar','Helios'],'Skylark.svg'),('B redo','b-redo',[166,131],['West'],'Sea.svg')]:
  a=svg(ds,'docs-'+label)
  note('docs '+key,list(map(int,doc[key]['dim'][:2]))==a['wh']==dims and doc[key]['name']==doc['download '+label+'.svg']['name']==name and doc[key]['layers']==a['layers']==layers)
 note('Save Save As',all(doc['download '+label+'.svg']['name']==name for label,name in [('a-save','Skylark.svg'),('a-as','Skylark.svg'),('a-undoas','Skylark.svg'),('b-save','Sea.svg'),('b-as','Sea.svg'),('b-redoas','Sea.svg')]) and saved(ds,'docs-a-undoas')['plate']['y']=='12.25' and idval(dr,'move','arch','y')=='17')
 note('cancel',doc['cancel A']['hist']==doc['A redo']['hist'] and doc['cancel A']['raw']==doc['A redo']['raw'] and not doc['cancel A']['errors'])
 for source,mode in [('t2','ime'),('m2','meta')]:
  q=load(source,mode)
  note(mode+' fast cursor',txt(q['fast'],'rock')=='fQ7Wpsork' and txt(q['cursor'],'rock')=='f!Q7Wpsor3k' and txt(q['new'],'svg_1')=='L4nT9')
  note(mode+' cancel commits',q['cancel']['raw']==q['cursor']['raw'] and history(q,'cancel')==9 and history(q,'2 commits')==11 and txt(q['2 commits'],'rock').endswith('風海') and txt(q['new IME'],'svg_1')=='三木L4nT9' and txt(q['new undo'],'svg_1')=='三L4nT9' and txt(q['new redo'],'svg_1')=='三木L4nT9')
  note(mode+' history',all(history(q,k)==a for k,a in [('inside z',10),('inside y',11),('inside Shift+z',11),('outside z',10),('outside y',11),('outside Shift+z',11),('toolbar undo',10),('toolbar redo',11)]) and all(q[k]['focus']==['text'] for k in ['before z','before y','before Shift+z']) and txt(q['toolbar undo'],'rock').endswith('風') and txt(q['inside y'],'rock').endswith('風海'))
 q=load('t2','coords');v=q['vane0']['raw']['vane']
 for k in ['right','drag','selected_x','selected_y']:
  a=q[k]['raw']['vane'];note('position '+k,q['undo '+k]['raw']['vane']==v and q['redo '+k]['raw']['vane']==a and a!=v);v=a
 note('position lists',v['x']=='61.25 79.25 92.25 105.25' and v['y']=='53.5 56.5 53.5 51.5' and v['transform']=='matrix(1 0 0 1 16 11)')
 for mode in ['layout','prelayout']:
  l=load('t2',mode)
  for n in ['oak','lake','vane']:
   orig=l[n+' start'];nav=l[n+' nav'];undo=l[n+' undo'];edit=l[n+' edit'];redo=l[n+' redo']
   related={'oak':['oak','ash','bark'],'lake':['lake','fish','ship'],'vane':['vane']}[n]
   note(mode+' '+n,orig['hist']==nav['hist'] and all(orig['raw'][k]==nav['raw'][k]==undo['raw'][k] for k in related) and txt(edit,n)==txt(redo,n) and txt(edit,n)!=txt(nav,n) and edit['hist'][0]==nav['hist'][0]+1)
  note(mode+' movement',history(l,'resume moved')==2 and idval(l,'resume moved','vane','transform')!=idval(l,'reopened','vane','transform'))
 pal=load('p02','history')
 order=['start','add','fill','move','rename','recolor','more','sort','remove','delete','import','fill2','open B','moved B']
 def view(z):
  a=z['raw'].get('plate') or z['raw'].get('arch')
  return [z['name'],z['layers'],z['dim'][:2],z['pal'][:3],a.get('fill'),a['x'],a['y'],z['hist'][0]]
 bad=[]
 for i in range(1,14):
  for k,l in [('undo '+str(i),order[i-1]),('redo '+str(i),order[i])]:
   if view(pal[k])!=view(pal[l]):bad.append([k,l,view(pal[k]),view(pal[l])])
 note('combined document + palette history',not bad,bad)
 note('no edit duplicate persistence',view(pal['unchanged'])==view(pal['add']) and pal['duplicate']['pal'][0]=='June Finch (2)' and pal['palette persisted']['options']==['June Finch (2)','Standard','June Finch','June Finch (2)'])
 note('palette file',read(f'p02/{w}-history-june.json')=={'name':'June Finch','colors':['#D4447C','#087976','#999125']} and saved('p02','history-undo-open')['plate']['fill']=='#087976' and saved('p02','history-b-redo')['arch']['y']=='17')
 for name in ['single','multi','shift']:
  d=load('p01',name);r=load('p01',name+'again')
  if name!='single':
   sequence=[z['sel'] for k,z in d.items() if k.startswith('toggle')]
   expected=['badge wave','badge fold wave','fold wave','fold','','wave','badge wave','badge fold wave','fold wave']
   note(name+' exclusion',sequence==[x.split() for x in expected] and d['excluded']['style']['core']==d['base']['style']['core'] and d['excluded']['style']['orb']==d['base']['style']['orb'] and d['excluded']['style']['fold'][0]=='rgb(212, 68, 124)' and d['all']['sel']==['badge','fold','wave'])
  keys=['wave','born','next','last']+([] if name=='single' else ['core','orb','fold'])
  k='one' if name=='single' else 'all';before=d['base'] if name=='single' else d['all']
  note(name+' paint history',all(d[k+' fill']['style'][i][0]=='rgb(8, 121, 118)' and d[k+' undo']['style'][i]==before['style'][i] and d[k+' redo']['style'][i]==d[k+' fill']['style'][i] for i in keys))
  if name=='single':note('stroke',all(d['one stroke']['style'][i][1]=='rgb(153, 145, 37)' and d['stroke undo']['style'][i]==d['one redo']['style'][i] and d['stroke redo']['style'][i]==d['one stroke']['style'][i] for i in keys))
  note(name+' rendered and resume',min(svg('p01',name+'-colored')['text_ink'])>0 and all(r['reopened']['style'][i]==d['end']['style'][i] for i in keys) and txt(r['reopened'],'wave')=='Mead' and r['reopened']['raw']['wave']['_coords']==d['base']['raw']['wave']['_coords'] and history(r,'resume')==2)
 note('console',not sum(files.values()))
 note('CSS viewport',all(read(k)['log'][0].get('vp',[w,h,1,'en-US'])[:4]==[w,h,1,'en-US'] for k in files))
 results['screens'][str(w)]={'checks':checks,'failed':[z['case'] for z in checks if not z['pass']],'count':len(checks),'console_counts':files}
 print(w,len(checks),[(x['case'],str(x.get('details',''))[:300]) for x in checks if not x['pass']])
Path('results.json').write_text(json.dumps(results,indent=1,ensure_ascii=False))
