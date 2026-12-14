import json,re,glob,math
from pathlib import Path
from collections import Counter
def rows(folder):
 return list(map(json.loads,open(folder+'/steps.jsonl')))
def actions(folder):
 return {j['label']:j for j in rows(folder) if 'elements' in j}
def value(j,id,k):return j['elements'][id].get(k)
def fields(j,ids,keys):return {i:[value(j,i,k) for k in keys] for i in ids}
def paint(j):
 ids=['barge','hull','mast','stern','wave','low','swell','high']
 return fields(j,ids,['fill','stroke','color','pen','x','y','content'])
def chain(j):
 p=j['palette'];return [p['active'],p['colors'],p['options'],paint(j),j['labels']]
def glyph(j):
 t,b,e,_=j['text'];a=j['glyphs'][j['selected'][0]]
 if b==e:
  c=j['cursor'];g=a[b] if b<len(a) else a[-1];x=g[0] if b<len(a) else g[0]+g[2]
  return abs(float(c['x1'])-x)<.05 and abs(float(c['y1'])-g[1])<.05
 d=j['mark'].get('d','')
 boxes=[list(map(float,re.findall(r'-?\d+(?:\.\d+)?',x))) for x in d.split('M')[1:]]
 if len(boxes)!=e-b:return False
 return all(abs(s[0]-g[0])<.05 and abs(s[1]-g[1])<.05 and abs(s[2]-g[0]-g[2])<.05 and abs(s[5]-g[1]-g[3])<.05 for s,g in zip(boxes,a[b:e]))
def unit(v,base='px'):
 m=re.fullmatch(r'(-?[\d.]+)(\D*)',v);return float(m[1])*scale[m[2] or base]
scale={'px':1,'in':96,'mm':96/25.4,'cm':96/2.54,'pt':96/72,'pc':16,'%':2.24}
def numeric(j):
 e=j['elements']['barge']
 return [float(e.get(k,0)) for k in ['x','y','width','height','rx']]+[float(e.get('stroke-width',1)),float(e.get('opacity',1)),float(re.search(r'rotate\(([^ ]+)',e['transform'])[1]) if e.get('transform') else 0]
def same(a,b):return all(abs(x-y)<.0001 for x,y in zip(a,b))
report={'version':'reviewed-v22','verdict':'FAIL','blocking':[{'issue':'小數不透明度在欄位、畫布、下載和重開不一致','trigger':'選取 barge，輸入 0.85，按 ArrowDown','expected':0.0085,'actual':0,'source':'src/editor/panels/BottomPanel.js:158','evidence':'alpha-*/steps.jsonl, alpha-*/opacity0.svg'}],'screens':{},'testAttempts':{},'native':{},'upstream':{}}
for f in sorted(glob.glob('*-*/steps.jsonl')):
 run=f.split('/')[0];ds=rows(run)
 report['testAttempts'][run]={'observations':sum('elements' in j for j in ds),'firstFailures':[{'case':j.get('where'),'message':j.get('error','').splitlines()[0]} for j in ds if j['label'] in ['error','fatal']],'browserErrors':[e for d in ds for e in d.get('errors',[])],'downloads':[{'file':j['file'],'suggested':j['suggested']} for j in ds if j['label']=='download']}
for w,h in [('1440',900),('390',640),('320',480)]:
 s=report['screens'][w]={};A=lambda run:actions(run+'-'+w)
 s['checks']={};check=lambda k,v:s['checks'].__setitem__(k,bool(v))
 p=A('palette');check('viewport',all(j['viewport']==[int(w),h] and j['zoom']==1 for j in p.values()))
 sequence=['base','new','dye','nudge','rename','hue','order','remove','sameImport','deleted']
 check('paletteUndoRedo',all(chain(p['undo'+str(i)])==chain(p[sequence[9-i]]) and chain(p['redo'+str(i)])==chain(p[sequence[i]]) and p['undo'+str(i)]['history'][:2]==[10-i,i] and p['redo'+str(i)]['history'][:2]==[1+i,9-i] for i in range(1,10)))
 check('duplicateImportAndNoop',p['sameImport']['palette']['active']=='Delta 19 (2)' and p['untouched']['history']==p['remove']['history'] and p['persisted']['palette']['active']=='Delta 19')
 check('multi',p['multiPaint']['selected']==['crane'] and paint(p['multiUndo'])==paint(p['import']) and paint(p['multiRedo'])==paint(p['multiPaint']))
 check('shift',p['shiftPaint']['selected']==['barge','crane','wave'] and paint(p['shiftUndo'])==paint(p['multiPaint']) and paint(p['shiftRedo'])==paint(p['shiftPaint']) and paint(p['fresh'])==paint(p['shiftPaint']))
 check('textPaint',all(value(p['single'],i,'fill')=='#5B864C' for i in ('wave','low','swell','high')) and paint(p['unsingle'])==paint(p['import']) and paint(p['resingle'])==paint(p['single']) and p['single']['glyphs']==p['import']['glyphs'])
 t=A('cursor');i=A('edit');raw=rows('cursor-'+w)
 s['compositionEvents']={kind:dict(Counter(str(j.get('isTrusted')) for j in raw if j.get('type')==kind)) for kind in ('compositionstart','compositionupdate','compositionend','beforeinput','input')}
 s['pasteEvents']=sum(j.get('type')=='paste' and j.get('isTrusted') for j in rows('measure-'+w))
 s['trustedCompositionEnds']=sum(j.get('type')=='compositionend' and j.get('isTrusted') for j in raw)
 check('imeCancellation',all(t[k+'-before']['text']==t[k+'-cancel']['text']==t[k+'-undo']['text'] and t[k+'-cancel']['glyphs']==t[k+'-before']['glyphs'] and t[k+'-cancel']['history']==t[k+'-before']['history'] and t[k+'-cancel']['mark']==t[k+'-before']['mark'] for k in ['swell','mast2','shell','net']))
 check('glyphCursorAndSelection',all(glyph(t[k+'-'+n]) for k in ['swell','mast2','shell','net'] for n in ['before','cancel','undo','afterNav']) and all(glyph(i[k+'-'+n]) for k in ['swell','mast2','shell'] for n in ['cursor','forward','undoReplace']))
 check('externalHistory',all(t[a]['text']==t[b]['text']==t[c]['text'] for a,b,c in [('beforeExternal','externalUndo','externalRedo'),('beforePal','palUndo','palRedo')]))
 check('textUndoRedo',all(i[k+'-'+a]['text']==i[k+'-'+b]['text'] for k in ['swell','mast2','shell'] for a,b in [('forward','undoReplace'),('replace','redoReplace'),('rapid','redoK'),('backward','cancel'),('commit','redo1'),('commit2','redo2'),('cutBefore','cutUndo'),('cut','cutRedo'),('branch','noRedo')]))
 s['flattening']={k:{'before':i[k+'-forward']['text'][0],'after':i[k+'-replace']['text'][0],'childrenRemain':k in i[k+'-replace']['elements'],'undoRestores':k in i[k+'-undoReplace']['elements']} for k in ['swell','mast2']}
 f=A('files');check('toolbar',all(f[a]['focus'][0]==b for a,b in [('enterU','tool_undo'),('spaceU','tool_undo'),('spaceR','tool_redo'),('enterR','tool_redo'),('escape','BODY'),('ptrUndo','BODY'),('ptrRedo','BODY')]))
 if w!='1440':check('toolbarSwipe',f['swipe']['history']==f['backSwipe']['history']==f['start']['history'])
 check('idAndClass','barge' in f['duplicate']['elements'] and 'Fluke47' in f['idRedo']['elements'] and value(f['idsReload'],'Fluke47','class')=='amber delta')
 check('coordinates',value(f['netReopened'],'net','x')=='23.5 46.5 71.5 96.5' and value(f['netReopened'],'net','transform')=='matrix(1 0 0 1 27 -7)' and value(f['freshNudge'],'net','transform')=='matrix(1 0 0 1 27 -6)')
 check('plainNavigation',all(f[k+'-start']['glyphs']==f[k+'-navigation']['glyphs']==f[k+'-undo']['glyphs'] and f[k+'-start']['history']==f[k+'-navigation']['history'] for k in ['swell','mast2']))
 d=A('transition' if w=='1440' else 'docs');x=d['redoB' if w=='1440' else 'again'];check('cancelChooser',d['cancel']['history']==x['history'] and d['cancel']['labels']==x['labels'] and d['cancel']['layers']==x['layers'] and d['cancel']['elements']==x['elements'])
 r=A('drawing');check('drawAndContinue',value(r['fresh'],'svg_3','content')=='oOOo島橋Q19' and value(r['fresh'],'svg_1','width')=='73.5' and r['moved']['history'][0]==2)
 check('layers',A('layers')['fresh']['layers']==['晚潮','退水','Cloud9'])
 q=A('edge');check('numericUndoRedo',all(same(numeric(q[k[:-5]+'prior']),numeric(q[k[:-5]+'undo'])) and same(numeric(j),numeric(q[k[:-5]+'redo'])) for k,j in q.items() if k.endswith('-apply') and k[:-5]+'undo' in q))
 check('numberReopen',all(all(abs(a-b)<.00501 for a,b in zip(numeric(j),numeric(q[k[:-5]+'reopen']))) for k,j in q.items() if k.endswith('-apply')))
 check('bounds',all(same(numeric(q['n'+n+'-prior']),numeric(q['n'+n+'-apply'])) for n in ['13','16','21']) and all(abs(numeric(q['n'+n+'-apply'])[idx]-v)<1e-4 for n,idx,v in [('04',7,179.25),('05',7,-178.5),('07',5,98.375),('08',5,.285),('09',4,999.58),('10',4,unit('.212mm')),('12',3,unit('.185mm')),('15',2,0),('17',3,.58),('18',2,unit('.137mm')),('19',1,-3.375),('20',0,unit('-.315cm')-1)]))
 b=A('display' if w=='1440' else 'units')
 for base in ['mm','cm']:
  ok=True
  for n in range(8):
   a=b[base+str(n)+'-apply'];v=unit(a['v'],base)
   if a['c']=='ArrowUp':v+=scale[base]
   if a['c']=='down' and v>=scale[base]:v-=scale[base]
   if abs(v-numeric(a)[4])>1e-4:ok=False
  check('radius-'+base,ok)
 a=A('alpha');s['opacity']=[]
 for n in range(4):
  c=a[str(n)+'-commit'];z=a[str(n)+'-fresh'];s['opacity'].append({'input':c['v'],'step':c['c'],'field':c['values']['opacity'],'dom':value(c,'barge','opacity'),'fresh':value(z,'barge','opacity'),'fieldReselected':z['values']['opacity']})
 check('opacityConsistent',all(abs(float(v['field'])/100-float(v['dom']))<1e-6 for v in s['opacity']))
 print(w,[k for k,v in s['checks'].items() if not v],len(s['checks']))
data=json.load(open('native-readback/readback.json'));svg=[j for j in data if j['file'].endswith('.svg')]
report['native']={'readback':'native-readback/readback.json','svg':len(svg),'upstreamSVG':sum('upstream-' in j['file'] for j in svg),'paletteJSON':len(data)-len(svg),'blank':[j['file'] for j in svg if j.get('nonzero')==0],'errors':[j['file'] for j in svg if j.get('error') or j.get('invalid') or j.get('duplicates')],'dpi':96}
u=actions('upstream-1440')
report['upstream']={'opacity':[{'value':u['op'+str(i)]['v'],'step':u['op'+str(i)]['c'],'dom':value(u['op'+str(i)],'barge','opacity')} for i in range(5)],'text':{k:{'retained':k in u[k+'-next']['elements'],'undoHistory':u[k+'-undo']['history']} for k in ['swell','mast2']}}
Path('results.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
print(report['native'])
