import json,os,sys,re
from pathlib import Path
from xml.etree import ElementTree as ET
raw=Path(os.getenv('OUT','raw'))
renders=json.loads((raw/'rendered.json').read_text())
out={'version':'v17','entry':'../reviewed-v17/site/index.html','verdict':'FAIL','firstFailure':'radius-units','failures':['radius-units','typing-after-in-field-redo'],'sizes':{},'parsedFiles':len(renders),'renderDetails':'rendered.json'}
suites='probe corners words redo position resume after open keyboard units edges pal mixed harbor provided drawing'.split()
def load(s,w):
 fn=raw/(s+str(w))/'steps.jsonl'
 return [json.loads(line) for line in fn.read_text().splitlines()]
def svg(s,w,name):return renders[f'{s}{w}/{name}.svg']
def rgb(vals):return ['rgb('+', '.join(str(a) for a in bytes.fromhex(t))+')' for t in vals]
def check(cond,tag):
 if not cond:print('Inspect',w,tag)
def q(d):return d['items']['quay']['attr']
def txt(d,k='captain'):return d['items'][k]['text']
def frame(d,k):return d['items'][k]['chars']
def compact(d):return [d['focus'],d['mode'],d['sel'],d['entry'],d['caret'],txt(d),d['h'][:2]]
def fills(d,ids):return [d['items'][k]['fill'] for k in ids]
def near(a,b):return abs(float(a)-float(b))<.0051
for w in [1440,390,320]:
 results=out['sizes'][w]={}
 streams={s:load(s,w) for s in suites+['upstream','oldEdges']}
 ev={s:{a['step']:a['data'] for a in v} for s,v in streams.items()}
 obs=results['observations']={}
 files=[s+str(w)+'/'+d['data']['file'].split('/')[-1] for s in suites for d in streams[s] if d['step'].startswith('download ')]
 results['candidateDownloads']=len(files)
 results['errors']={s:ev[s]['errors'] for s in suites if ev[s]['errors']}
 results['originalErrors']={s:len(ev[s]['errors']) for s in ['upstream','oldEdges']}
 results['evidence']={s:{'path':s+str(w)+'/steps.jsonl','events':len(streams[s])} for s in streams}
 check(not results['errors'],'page errors')
 check(all(f in renders and not renders[f]['duplicates'] for f in files),'renders')
 results['viewport']=ev['words']['captain']['viewport']
 a=ev['probe'];check(a['upButtonrect_rx']['h']==a['draft rect_rx']['h'],'first')
 f=ev['edges'];o=ev['oldEdges']
 def rd(d):return float(d.get('rx',d.get('ry','0')))
 obs['cornerRadius']={k:{'draft':f[k+' draft']['v'],'trigger':f[k+' draft']['key'],'history':[f[k+' draft']['h'][0],f[k+' commit']['h'][0]],'onAction':rd(q(f[k+' commit'])),'saved':rd(svg('edges',w,k)['attrs']['quay']),'reopened':rd(q(f[k+' reopen'])),'upstreamSaved':rd(svg('oldEdges',w,k)['attrs']['quay'])} for k in ['px','radius','rpc','radmin','radmax']}
 check(all(d['saved']==4 and d['reopened']==4 for d in obs['cornerRadius'].values()),'corner loss')
 check(obs['cornerRadius']['px']['upstreamSaved']==7,'upstream px')
 obs['bounds']={}
 for tag,attr,expected in [('w','width',.43*96/25.4),('h','height',.55*96/72),('zero','width',0),('tiny','height',.41),('radlo','rx',.413),('radhi','rx',999.63),('stroke','stroke-width',98.63)]:
  actual=[float(q(f[tag+' '+s])[attr]) for s in ['start','commit','end','undo','redo','reopen']]
  obs['bounds'][tag]={'expected':expected,'start_commit_leave_undo_redo_reload':actual}
  check(near(actual[0],actual[3]) and all(near(actual[i],expected) for i in (1,2,4,5)),tag)
 obs['angle']=q(f['angle reopen'])['transform']
 check('177.5' in obs['angle'],'angle upper')
 z=ev['corners'];check(rd(q(z['reopened']))==0,'omitted zero')
 u=ev['units'];obs['units']={}
 for v,k,target in [('3.68mm','x',3.68*96/25.4),('0.37cm','y',.37*96/2.54),('0.412in','width',.412*96),('17.25pt','height',17.25*96/72),('2.73pc','width',2.73*16),('21.7%','height',212*.217),('7.9%','y',212*.079),('9.35%','x',196*.0935),('12.545px','x',12.545),('3.617mm','width',3.617*96/25.4+1),('2.245pc','height',2.245*16-1),('-4.73px','x',-5.73),('-0.13cm','y',-.13*96/2.54+1)]:
  d=u['draft '+v];a=u['act '+v];x=float(q(a)[k])
  obs['units'][v]=[k,d['method'],d['action'],target,x]
  check(near(target,x) and a['h'][0]==d['h'][0]+1 and near(q(u[v+' undo'])[k],q(d)[k]) and near(q(u[v+' redo'])[k],x),'unit '+v)
 for v in ['67.53px','-5.4mm','-4','-.42','-2.75']:
  check(q(u['draft '+v])==q(u['act '+v]) and u['draft '+v]['h']==u['act '+v]['h'],'invalid '+v)
 for name in ['step7','step12','final']:
  check(near(float(q(u['reopened '+name])['x'])+1,q(u['resumed '+name])['x']),'reopen '+name)
 t=ev['words']
 obs['text']={key:[txt(t[key]),t[key]['h'][:2]] for key in ['fast','insert','back','preedit','cancel','gang','bei','shi','toolbar undo','toolbar redo','reopened','resumed']}
 check(txt(t['fast'])=='Coast2468Plot' and t['back']['h']==t['cancel']['h'] and txt(t['bei'])=='Coast2468Plot港北' and txt(t['reopened'],'svg_1')=='buoy17夜' and txt(t['resumed'])=='UCoast2468Plot港北市','text')
 hist=[txt(d['data']) for d in streams['redo'] if d['step'].startswith(('after','canvas'))];obs['imeHistory']=hist
 check(hist==['Coast','Coast潮']*8,'shortcuts')
 a=ev['after'];obs['lostAfterRedo']={}
 for mode in ['Control_y','Control_Shift-z','Meta_y','Meta_Shift-z']:
  d=a[mode+' typed'];r=a[mode+' reopen'];again=a[mode+' again']
  obs['lostAfterRedo'][mode]={'focus_mode_selection_field_caret_svg_history':compact(d),'reopened':txt(r),'typedWithReselection':txt(again)}
  check(d['focus']=='text' and d['mode']=='textedit' and d['entry']=='Coast海17' and txt(d)==txt(r)=='Coast海' and txt(again)=='Coast海17','redo loss '+mode)
 l=ev['position'];obs['positions']={}
 for id in ['code','wharf','tide']:
  obs['positions'][id]={k:frame(l[k],id) for k in ['initial',id+' moved',id+' drag',id+' property','reopened']}
  for before,act in [('initial',id+' key'),(id+' moved',id+' drag'),(id+' drag',id+' property')]:
   prior=l[before];after=l[id+' moved' if act.endswith('key') else act]
   check(frame(prior,id)==frame(l[act+' undo'],id) and frame(after,id)==frame(l[act+' redo'],id),'movement '+act)
  check(frame(l[id+' property'],id)==frame(l['reopened'],id)==frame(l[id+' navigate'],id)==frame(l[id+' input undo'],id) and l[id+' edit']['h']==l[id+' navigate']['h'],'positions '+id)
  if id!='code':
   r=ev['resume'];check(frame(r[id+' nav'],id)==frame(r[id+' start'],id)==frame(r[id+' edit undo'],id) and r[id+' start']['h']==r[id+' nav']['h'],'classic '+id)
 k=ev['keyboard'];obs['keys']={'tab':k['tab path'],'history':[[a['step'],a['data']['focus'],a['data']['h'][:2]] for a in streams['keyboard'] if a['step'].startswith('toolbar')],'rotation':[k[i]['items']['whistle_17']['attr'].get('transform') for i in ['rotate','rotate undo','rotate redo','angle boundary']]}
 if w<600:
  obs['keys']['swipe']=[k[i]['scroll'] for i in ['initial','swipe undo','swipe long']];check(k['initial']['h']==k['swipe long']['h'] and k['swipe long']['scroll']>0,'swipe')
 check(k['tab path'][-1]=='tool_undo' and k['toolbar Escape']['focus']=='BODY' and k['reopen']['items']['whistle_17']['attr']['class']=='dock gold' and 'quay' in k['duplicate']['items'],'id focus')
 d=ev['open'];obs['docs']={i:[d[i]['file'],d[i]['size'],d[i]['layers'],d[i]['h'][:2]] for i in ['blank','opened A','blank restored','redo A','moved A','cancel','open B','A restored','B restored']}
 check(d['cancel']['items']==d['moved A']['items'] and d['cancel']['h']==d['moved A']['h'],'cancel')
 for name,filename in [('blank','untitled.svg'),('a1','coast.svg'),('a2','coast.svg'),('a3','coast.svg'),('b2','bay.svg'),('b3','bay.svg')]:
  check(d['download '+name]['name']==filename,'filename '+name)
 a=ev['pal'];seq=['recolor','paint #216FA7','paint #216FA6','paint #E6C271','move','sort','remove','delete']
 def snap(x):return [x['pal'],q(x)['x'],x['items']['quay']['fill']]
 for i in range(1,8):
  check(snap(a['undo '+str(i)])==snap(a[seq[7-i]]) and snap(a['redo '+str(i)])==snap(a[seq[i]]),'pal '+str(i))
 obs['palette']={k:a[k]['pal'] for k in ['recolor','remove','duplicate import','restart','B restart','B other','C import']}
 check(a['recolor']['h']==a['unchanged']['h'] and a['duplicate import']['pal']==a['restart']['pal'] and a['B restart']['pal'][2]==['#26A7B4','#FC7546'] and a['B other']['pal'][2][-1]=='#D2C995','handover')
 m=ev['mixed'];obs['color']={}
 for mode in ['multi','shift','single']:
  ids=['pier','jetty','gates']+([] if mode=='single' else ['lamp','deck','cliff'])
  before=m[mode+' before'];after=m[mode+' fill']
  check(fills(before,ids)==fills(m[mode+' fill undo'],ids) and fills(m[mode+' reopen'],ids)==fills(after,ids)==fills(m[mode+' fill redo'],ids)==rgb(['216fa6']*len(ids)),'color '+mode)
  check(all(after['items'][id]['stroke']==before['items'][id]['stroke'] and before['items'][id]['box']==after['items'][id]['box'] for id in ids),'stroke '+mode)
  if mode!='single':
   check(m[mode+' excluded']['sel']==['quay'] and fills(m[mode+' excluded'],ids)==fills(m[mode+' imported'],ids) and before['sel']==['cliff','ferry','wharf'],'exclusion '+mode)
  obs['color'][mode]=[before['sel'],fills(after,ids),svg('mixed',w,mode)['blueInk']]
 for sample in ['tags','tags-implicit']:
  s=ev['provided'];ids=['tag','seal','ribbon','pin']
  check(fills(s[sample+' fill undo'],ids)==fills(s[sample+' selected'],ids) and fills(s[sample+' reopened'],ids)==fills(s[sample+' fill redo'],ids) and svg('provided',w,sample)['pointsMatch'] and svg('provided',w,sample+'-red')['pointsMatch'],'provided '+sample)
 h=ev['harbor'];obs['sail']={'v':h['green']['viewport'],'pixels':svg('harbor',w,'green')['pixels'],'invalid':h['bad edit message'],'badImport':h['bad import message']}
 check(h['bad edit']['h']==h['paint redo']['h'] and h['bad import']['h']==h['green']['h'] and h['green']['items']['mainsail']['fill']=='rgb(56, 179, 123)','harbor')
 y=ev['drawing'];obs['tools']=[y['reopen']['layers'],y['reopen']['items']['route']['attr']['x1'],y['resumed']['sel']]
 check(y['reopen']['layers']==['Map','Harbour','Buoys'] and near(y['reopen']['items']['route']['attr']['x1'],58.56) and y['resumed']['sel']==['svg_4'],'drawing')
 print(w,len(files),'complete',sum(len(streams[s]) for s in suites),'observations')
out['candidateDownloads']=sum(v['candidateDownloads'] for v in out['sizes'].values())
print('total reviewed candidate downloads',out['candidateDownloads'])
(raw/'observations.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')

