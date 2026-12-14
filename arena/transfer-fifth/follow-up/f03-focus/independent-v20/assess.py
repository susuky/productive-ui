#!/usr/bin/python3
import json,os,sys,math
from pathlib import Path
root=Path(os.environ.get('OUT',Path(__file__).parent)).resolve()
def read(f):return json.loads((root/(f+'.json')).read_text())
readback=read('readback')
files=readback['files'];palettes=readback['palettes']
def attr(d,el,key,default=None):
 return next((o[2].get(key,default) for o in d['geometry']+d['text'] if o[0]==el),default)
def val(d,id): return next((o[1] for o in d['text'] if o[0]==id),None)
def view(tag,w):return {e['name']:e['data'] for e in read(tag+'-'+str(w))}
def simple(d):
 return [d['palette'][0],[c.split()[2] for c in d['palette'][3]],attr(d,'mast','x'),attr(d,'mast','fill')]
def snapfiles(w):
 return {f:v for f,v in files.items() if ('-'+str(w)+'-') in f}
dims={1440:900,390:640,320:480}
scope={}
for width,h in dims.items():
 w=str(width)
 details={'viewport':[width,h],'device':'desktop' if width==1440 else 'touch + keyboard'}
 v=lambda key:view(key,width)
 selection={}
 for c in ['normal','shifted','mixed','mixedShift']:
  d=v(c)
  one=d['visible-after-rest']
  selection[c]={'display':one['scope'],'boxes':len(one['boxes']),'after_swatch':d['visible-painted']['scope'],'svg':c+'-'+w+'-after.svg'}
  if 'visible-empty' in d:selection[c]['empty']=[d['visible-empty']['scope'],len(d['visible-empty']['boxes'])]
  svg=files[selection[c]['svg']]
  selection[c]['pixels']=svg['shape_centers']
  selection[c]['expected_only_changed']='barge' if c in ('normal','shifted') else 'kite'
 details['selection']=selection
 hit={}
 for c,el,expected in [('linehit','lines','LimeA8bbaZoo'),('dyhit','drift','Taiwa8n2'),('wordhit','word','caca8o77')]:
  d=v(c);f=c+'-'+w+'-click.svg'
  hit[c]={'element':el,'hit':d['target'],'focus_before':d['start']['focus'],'focus_after':d['after-click']['focus'],'selection':d['after-click']['sel'],'expected':expected,'after_key':val(d['after-key'],el),'download':files[f]['text'][el]['value'],'fresh':val(d['fresh'],el),'svg':f}
 details['text_hit']=hit
 if '--short' in sys.argv:
  scope[w]=details
  continue
 digits={}
 for typ,attrname,expected in [('numeric','width',[13.625,22.375,8.25*96/25.4,1.23*96/2.54,.51*96,45.75*96/72,3.625*16,.275*240]),('rx','rx',[6.375,8.625,1.9*96/25.4,.265*96/2.54,.12*96,5.25*96/72,.8125*16,.0425*240])]:
  d=v(typ);rows=[];prev=57 if typ=='numeric' else 3
  for i,key in enumerate(k for k in d if k+':undo' in d):
   actual,undo,redo,fresh=[float(attr(d[k],'mast',attrname)) for k in (key,key+':undo',key+':redo','reopen-'+key)]
   f=typ+'-'+w+'-unit'+str(i)+'.svg'
   on_disk=float(files[f]['items']['mast'][attrname])
   ok=all(abs(a-b)<1e-7 for a,b in [(expected[i],actual),(actual,redo),(prev,undo),(fresh,on_disk)]) and abs(actual-on_disk)<=.00501
   rows.append(dict(input=key,expected=expected[i],canvas=actual,undo=undo,redo=redo,svg=on_disk,reopen=fresh,match=ok))
   prev=actual
  digits[typ]=rows
 details['units']=digits
 swap=v('swap')
 expected=[simple(swap[k]) for k in ['created','move','name','fill','recolor','reorder','remove','duplicate','deleted']]
 details['chronology']={'commits':expected,'undo':[simple(swap['undo-'+str(i)]) for i in range(1,10)],'redo':[simple(swap['redo-'+str(i)]) for i in range(1,10)],'reload':simple(swap['reload'])}
 details['chronology']['matches']=details['chronology']['redo']==expected and details['chronology']['undo'][:-1]==list(reversed(expected[:-1])) and details['chronology']['undo'][-1][0]=='Standard'
 d=v('phonetic')
 details['ime']={k:[d[k]['value'],d[k]['sel']] for k in ['before-cancel','cancelled','after-cancel-type','undo-type','month','flower','undo-flower','redo-flower','reverse-restored','both-redone','new-after-cancel','reenter-redo','type-after-redo','ime-continued']}
 d=v('word')
 details['word']={k:[d[k]['value'],d[k]['sel']] for k in ['repeat','undo-range','cut','uncut','recut','paste-cut','new-branch','redo-discarded','backspace','delete','direct-type','continued']}
 d=v('nav');details['layout']={k:[[row[0],row[1],len(row[3])] for row in d[k]['text'] if row[0] in ('lines','drift')] for k in ['nav-second-line','nav-relative','nav-undo','nav-redo','after-mid','undo-mid','redo-mid','dy-edit','dy-undo','dy-redo','flattened-reopen']}
 d=v('files')
 details['open']={k:[d[k]['file'],d[k]['dims'],d[k]['layers'],attr(d[k],'barge','x')] for k in ['blank','A','blank-undo','A-redo','A-moved','B','undo-A','redo-B','cancel','fresh-A-edited','fresh-B-edited']}
 d=v('focus')
 details['focus']={k:[d[k]['focus'],attr(d[k],'mast','x')] for k in ['escape','direct-arrow','reselect-move','undo-touch','redo-touch','touch-reselected']}
 d=v('tools');details['toolbar']={k:[d[k]['focus'],attr(d[k],'mast','x')] for k in ['enter-undo','space-redo','space-undo','enter-redo','back','pointer-undo','pointer-redo']}
 details['restart']=files['restart-'+w+'-continued.svg']['items']['barge']['fill'],files['restart-'+w+'-continued.svg']['text']['word']['value']
 details['specifics']={key:files[key.replace('WIDTH',w)]['items'].get(id) for key,id in [('mapcheck-WIDTH-continued-map.svg','map'),('recheck-basis-WIDTH-base.svg','mast'),('spin-WIDTH-spin.svg','mast'),('final-coord-WIDTH-coordinates.svg','mast'),('recheck-negatives-WIDTH-bounds.svg','mast'),('idcase-WIDTH-attrs.svg','torch'),('angle-WIDTH-rotated.svg','mast')]}
 scope[w]=details
issues=[]
for w,entry in scope.items():
 if any(x['boxes']==1 and x['display']!='Fill · 1 selected' for x in entry['selection'].values()):issues.append({'width':w,'observed':'移除選取項目後面板數量未更新','trace':'normal-'+w+'.json'})
 if any(x['expected']!=x['fresh'] for x in entry['text_hit'].values()):issues.append({'width':w,'observed':'點選文字子節點後失焦，下一個按鍵未寫入文件','trace':'linehit-'+w+'.json'})
failure={f.name:next((e['data'].splitlines()[0] for e in data if e['name']=='STOP'),'') for f in sorted(root.glob('*.json')) if f.stem not in ['results','readback'] and isinstance(data:=json.loads(f.read_text()),list) and any(e['name']=='STOP' for e in data)}
summary={'verdict':'FAIL' if issues else 'No blocker reproduced in replay','issues':issues,'readback':{'svg_total':len(files),'upstream':sum(k.startswith('origin-')for k in files),'inputs':[x for x in ('lantern.svg','lagoon.svg') if x in files],'json_total':len(palettes),'renderer':readback['renderer'],'dpi':readback['dpi'],'errors':[f for f,x in files.items() if x.get('error')],'duplicate_ids':[f for f,x in files.items() if x.get('duplicate_ids')]},'sizes':scope,'first_stops':failure}
(root/'results.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(summary['verdict'],summary['readback'])
for w,x in scope.items():
 print(w,'unit discrepancies',[y['input'] for v in x.get('units',{}).values() for y in v if not y['match']],'chronology',x.get('chronology',{}).get('matches'),'restart',x.get('restart'))

