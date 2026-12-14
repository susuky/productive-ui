from pathlib import Path
from copy import deepcopy
import re,json,math,runpy
from datetime import datetime,timezone
import os
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent.parent
D=HERE/os.environ.get("PAPER_REVIEW_OUT","")
def read(p):return json.loads(p.read_text())
def put(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def now():return datetime.now(timezone.utc).isoformat()
aliases=['Y17','Y21','Y11','Y33']
sizes=(1440,390,320)
ref=runpy.run_path(str(ROOT/'judging/reference.py'))
source=read(ROOT/'judging/label-project.json')
expected=read(ROOT/'judging/expected.json')['label']
final=expected['finalProject']
sample=read(ROOT/'original/product/sample.json')
volunteer=deepcopy(sample)
volunteer['pages'][1]['stickers'][4]['text']='Volunteer, 北側'
def same(x,y):
 if isinstance(y,(int,float)):return type(x) in [int,float] and abs(x-y)<=1e-6
 if isinstance(y,list):return type(x)==list and len(x)==len(y) and all(same(a,b) for a,b in zip(x,y))
 if isinstance(y,dict):return type(x)==dict and x.keys()==y.keys() and all(same(x[k],v) for k,v in y.items())
 return x==y
def project(x):return {k:x[k] for k in ['version','name','pages']}
def selection(x):
 if 'selection' in x:return [x['selection'].get('page'),x['selection'].get('sticker')]
 return [x.get('page'),x.get('sticker')]
def geom(proj):
 out={}
 for page in proj['pages']:
  rows=page['stickers'];corners=[ref['corners'](s) for s in rows]
  areas={}
  for i,left in enumerate(rows):
   for j,right in enumerate(rows[i+1:],i+1):
    size=ref['intersection'](corners[i],corners[j])
    if size>1e-7 or left['id'] in ['angle-a','ticket-a','touch-a'] and right['id'] in ['angle-b','ticket-b','touch-b']:
     areas[left['id']+'/'+right['id']]=round(size,10)
  answer=ref['label_geometry'](proj)[page['id']]
  out[page['id']]={'areaMm2':areas,'outside':[k for k,v in answer.items() if v['outside']],'conflicts':{k:v['overlap'] for k,v in answer.items() if v['overlap']}}
 return out
def mapping(proj,index,**fields):
 p=deepcopy(proj);p['pages'][0]['stickers'][index].update(fields);return p
def stateMap(path):return {s['label']:s for s in read(path/'trace.json')['states']}
def readOne(a,w):
 key=a+'-'+str(w)
 md,cd,pd,ed=[D/name/key for name in ('migration','core','print','extra')]
 m,c,p,e=[stateMap(z) for z in [md,cd,pd,ed]]
 ctrl=read(cd/'trace.json')
 docs=read(pd/'measurement.json')
 checks={f'L{i:02}':[] for i in range(1,13)}
 out={'key':key,'checks':checks,'files':{},'geometry':{},'controls':{},'additional':{}}
 def test(n,what,ok):
  checks[f'L{n:02}'].append({'label':what,'ok':bool(ok)})
 def compare(n,name,wanted,directory=cd,select=None):
  actual=read(directory/(name+'.json'));ok=same(project(actual),wanted)
  test(n,'All project fields '+name,ok)
  out['files'][name]={'ok':ok,'pageSelection':selection(actual),'pages':[{'page':s['id'],'stickers':[u['id'] for u in s['stickers']]} for s in actual['pages']]}
  if select:test(n,'Current page/sticker encoded '+name,select==selection(actual))
  return actual
 def visible(n,key,proj,page,idx,states=c):
  state=states[key];sheet=proj['pages'][page];row=sheet['stickers'][idx]
  fields=state['geometry'];numbers=['x','y','rotation','width','height']
  ok=(state.get('page')==sheet['name'] and state['number']=='#'+str(idx+1) and fields['text']==row['text'] and fields['date']==row['date'] and
      all(abs(float(fields[k])-row[k])<1e-6 for k in numbers) and [i for i,y in enumerate(state['list']) if y[-1]=='true']==[idx])
  test(n,'Selected page / item / inputs '+key,ok)
  if state.get('art'):
   lookup={i[0]:i[1] for i in state['art']}
   correct=True
   for r in sheet['stickers']:
    nums=[float(n) for n in re.findall(r'-?\d+(?:\.\d+)?',lookup.get(r['id'],'') or '')]
    if not same(nums,[r['x'],r['y'],r['rotation'],r['width']/2,r['height']/2]):correct=False
   test(n,'Rendered transforms '+key,correct)
 def geometry(n,name,proj,page=0):
  data=geom(proj)
  sheet=proj['pages'][page]
  ids=[s['id'] for s in sheet['stickers']]
  predicted=data[sheet['id']]
  state=c[name]
  rendered={}
  for sid,entry in zip(ids,state['list']):
   text=entry[2] or ''
   links=[]
   if 'Overlap' in text:
    links=[ids[int(m)-1] for m in re.findall(r'#(\d+)',text.split('Overlap',1)[-1])]
   if 'Outside' in text or links:rendered[sid]={'outside':'Outside' in text,'links':links}
  wanted={sid:{'outside':sid in predicted['outside'],'links':predicted['conflicts'].get(sid,[])} for sid in ids if sid in predicted['outside'] or sid in predicted['conflicts']}
  test(n,'Independent polygon clipping vs list and status '+name,rendered==wanted and (state['status'].startswith(str(len(wanted))+' ') if wanted else 'Ready' in state['status']))
  out['geometry'][name]={'computed':data,'list':rendered,'status':state['status'],'selectedWarning':state.get('warning')}
 for name in ['original-saved','upgraded','unchanged']:compare(1,name,volunteer,md)
 for name in ['sample','sample-again']:compare(1,name,sample,md)
 visible(1,'upgraded',volunteer,1,4,m);visible(1,'new-profile',sample,0,0,m)
 visible(1,'updated-sample-front',volunteer,0,0,m)
 test(1,'Quarter-turn followed by reverse',m['angle-plus']['geometry']['rotation']=='90' and m['angle-back']['geometry']['rotation']=='0')
 test(1,'SVG on both original pages',all(not z['errors'] for z in docs['original'].values()))
 initial=compare(2,'L02-import',source)
 back=compare(2,'L02-back',source)
 visible(2,'L02-import',source,0,0);visible(2,'L02-back',source,1,0)
 geometry(3,'L02-import',initial);geometry(3,'L02-back',back,1)
 for i,suffix in enumerate(['a','b','Crew','Stage','Guide','touch-a','touch-b']):
  name='L03-'+suffix
  visible(3,name,source,0,i);geometry(3,name,initial)
  warning=c[name].get('warning') or ''
  test(3,'Selected warning '+suffix,('Overlap' in warning if i<4 else ('safe' in warning.lower() or 'outside' in warning.lower() if i==4 else 'Overlap' not in warning)))
 moved=mapping(source,1,x=90)
 actual=compare(4,'L04-move',moved);visible(4,'L04-move',moved,0,1);geometry(4,'L04-move',actual)
 for name,wanted in [('rotate',mapping(moved,3,rotation=35)),('width',mapping(moved,3,rotation=35,width=44.5)),('shape',final),('y85',mapping(final,3,y=85)),('y103',final),('x72',mapping(final,3,x=72)),('x64',final)]:
  n='L05-'+name
  actual=compare(5,n,wanted);visible(5,n,wanted,0,3);geometry(5,n,actual)
  test(5,'Selected warning '+n, ('Overlap' in (c[n]['warning'] or '')) == ('angle-b' in out['geometry'][n]['computed']['night-front']['conflicts']))
 pt=c['L06-drag']['geometry'];xy=[float(pt[x]) for x in ['x','y']]
 out['controls']['dragXY']=xy
 test(6,'ticket-b actually moved',xy!=[90,18])
 for name,wanted in [('drag',mapping(final,1,x=xy[0],y=xy[1])),('undoDrag',final),('text',mapping(final,1,text='Entry, 北門')),('undoText',final)]:
  n='L06-'+name;compare(6,n,wanted);visible(6,n,wanted,0,1)
 for label,i in [('stage',3),('crew',2),('return',3),('undone',3),('restored',3)]:visible(7,'L07-'+label,final,0,i)
 visible(7,'L07-focus-y',mapping(final,3,x=64.75),0,3)
 test(7,'Y field after X',c['L07-focus-y']['focus']=='y')
 if w==1440:
  test(7,'Tab to X',c['L07-focus-x']['focus']=='x')
  actions=ctrl['actions'][c['L07-undone']['action']:c['L07-next']['action']]
  out['controls']['tabsBackToY']=actions[:next(i for i,v in enumerate(actions) if v==['key','Control+a'])].count(['key','Tab'])
  out['controls']['focusAfterCtrlZ']=c['L07-undone']['focus']
 temp=mapping(final,3,y=102.5);visible(7,'L07-next',temp,0,3);compare(7,'L07-next',temp);compare(7,'L07-restored',final)
 for key,i,idx in [('Front',0,3),('Back',1,0)]:
  sid=[final['pages'][i]['id'],final['pages'][i]['stickers'][idx]['id']]
  visible(8,'L08-open-'+key,final,i,idx);compare(8,'L08-open-'+key,final,select=sid)
  compare(9,'L09-'+key,final,select=sid)
  visible(9,'L09-received-'+key,final,i,idx);compare(9,'L09-received-'+key,final,select=sid)
  r=docs['native'][key]
  visible(11,key+'-svg',final,i,idx,p)
  test(11,key+' independent XML and librsvg',not r['svg']['errors'])
  visible(12,key+'-print-first',final,i,idx,p);visible(12,key+'-pdf',final,i,idx,p)
  ev=r['printEvent'];test(12,key+' Print before PDF',ev.get('before')==0 and ev.get('type')=='beforeprint' and r['samePrintedDrawing'] and not r['button']['errors'])
  test(12,key+' one A4 page, artwork and text',not r['pdf']['errors'])
 rx=mapping(final,3,x=64.25);visible(10,'L10-edit',rx,0,3);compare(10,'L10-edit',rx)
 visible(10,'L10-undo',final,0,3);visible(10,'L10-saved',final,0,3);compare(10,'L10-saved',final,select=['night-front','angle-b'])
 for n in ('auto-move','auto-edge','auto-rotate','auto-undo','edge-undo','rotate-undo','empty-text','empty-undo','before-undo','undo','redo','original-redo','redo-button','manual-redo','unsaved-reopen'):
  if (ed/(n+'.json')).is_file():
   d=read(ed/(n+'.json'))
   out['additional'][n]={'geometry':geom(d),'screen':e[n]['geometry'],'page':e[n]['page'],'selection':selection(d),'angleBX':d['pages'][0]['stickers'][3]['x'],'sameAsInput':same(project(d),source)}
 for n in ['blank-width','zero-height']:
  out['additional'][n]={'screen':e[n]['geometry'],'notice':e[n]['toast']}
 failures=[(n,k['label']) for n,tests in checks.items() for k in tests if not k['ok']]
 out['mismatches']=failures
 put(cd/'comparison.json',out)
 print(a,w,'issues',failures[:12],len(failures),'drag',xy,'keyboard',out['controls'].get('tabsBackToY'))
if __name__=='__main__':
 for a in aliases:
  for w in sizes:readOne(a,w)
