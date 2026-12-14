from pathlib import Path
import json
def read(f):return json.loads(Path(f).read_text())
def dump(file,x):Path(file).write_text(json.dumps(x,ensure_ascii=False,indent=1))
def pick(z,id):return next((e for e in z['items'] if e.get('id')==id),{})
def take(f):
 x=read(f);return x,{z['n']:z for z in x['steps']}
def cursor(z,sel=False):
 return next((c[1]for c in z['curs'] if c[0].get('id')==('text_selectblock' if sel else 'text_cursor')),None)
def raw(f,n):return str(Path(f).parent/n)
def extract(f):
 d,zs=take(f);es=d['events'];keep=[]
 for i,e in enumerate(es):
  if e[1]=='keydown' and e[5]=='a' and e[7] and e[3] in ('elem_id','elem_class'):
   key=next(q for q in es[i+1:]if q[1]=='keydown' and len(q[5])==1)
   if key[13] not in ['beach33','branchh','shore95','pretty0','tidal88','mount23']:continue
   tap=next(q for q in es[:i][::-1]if q[1] in ('touchstart','pointerdown'))
   keep.append(dict(mod=e[7],focus=key[11:13],previousRange=key[13:17],target=tap[3:5],trusted=[tap[2],e[2],key[2]],type=key[5],elapsedMs=round(key[0]-tap[0],1)))
 return keep
def topics(w):
 f='focus3' if w==1440 else 'focus';c='basic3' if w==1440 else 'basic';p='paint3' if w==1440 else 'paint2';out={}
 ds,z=take(f'{c}/doc{w}.json');out['viewport']=ds['setup'];out['documents']=[(e['n'],e['sel'],e['name'],raw(f'{c}/doc{w}.json',e['file']))for e in ds['downloads']]
 ds,z=take(f'finalchecks/cancel{w}.json');out['cancel']={'events':[e for e in ds['events'] if e[1]=='cancel'],'unchanged':all(z['before'][k]==z['cancel'][k]for k in ['h','items','doc','sel'])}
 ds,z=take(f'{p}/flow{w}.json')
 def pal(s):return [s['h'][0],s['pal'][0],s['pal'][2][:3],pick(s,'silt').get('x'),pick(s,'silt').get('fill')]
 out['sequence']=[pal(q)for q in ds['steps']];out['persist']=read(f'{p}/flow{w}-persist.json')['pal'];out['undoMatches']=all(pal(z['undo '+str(i)])==pal(next(q for q in ds['steps'] if q['h'][0]==8-i))for i in range(1,8));out['redoMatches']=all(pal(z['redo '+str(i)])==pal(next(q for q in ds['steps'] if q['h'][0]==i+1))for i in range(1,8))
 out['rapid']=extract(f'follow/tap{w}.json')
 out['saves']=[]
 for label in ['activeAs','activeSave','activeSaveZ','left','ime']:
  file=f'follow/ime{w}.json' if label=='ime' else f'{f}/{label}{w}.json';ds,z=take(file)
  tr=[dict(step=s['n'],focus=s['focus'],mode=s.get('mode'),selected=s['sel'],text=pick(s,('hill' if label=='ime' else 'tidal')).get('content'),history=s['h'][:2])for s in ds['steps'][2:]]
  first=next(e for e in ds['events']if e[1]=='click' and e[3]in ('tool_save','tool_save_as'));span=[e for e in ds['events']if e[0]>first[0] and e[1]=='keydown' and e[5].lower() in ('z','y','k','e','j','p')]
  out['saves'].append(dict(label=label,file=file,trail=tr,elapsedToUndoMs=round(span[0][0]-first[0],1),elapsedToTypingMs=round(next(e for e in span if e[5] in ['k','j'])[0]-first[0],1),downloads=[raw(file,v['file'])for v in ds['downloads']]))
 out['glyphs']=[]
 for typ in ('old','compact','new'):
  for target in ('cedar','loft'):
   file=f'hits/{typ}{target}{w}.json';ds,z=take(file);geo=z['hit left']['extra']['geo'];i=5 if target=='cedar' else 6
   err=[round(cursor(z[n])[0]-(geo[i][0]+geo[i][2]*v),3)for n,v in [('hit left',0),('hit right',1)]]
   restored=all(z[j]['focus']==z[j+' undo']['focus'] and cursor(z[j],True)==cursor(z[j+' undo'],True) and pick(z[j],target)['content']==pick(z[j+' undo'],target)['content']for j in ('forward','reverse','cross'))
   out['glyphs'].append(dict(source=file,hitError=err,restored=restored,navigation=[z[n]['h']for n in ('hit left','line ending','navigation','word selected')],ranges=[z[n]['focus'][3:]for n in ('forward','reverse','cross','double')],doubles=sum(e[1]=='dblclick' and e[2] for e in ds['events']),result=pick(z['replace redo'],target).get('content')))
 ds,z=take(f'words/compose{w}.json')
 out['ime']={'trusted':[e[1:6]for e in ds['events'] if e[1].startswith('composition')],'rangePreserved':[z[a]['focus']==z[b]['focus'] and cursor(z[a],True)==cursor(z[b],True) for a,b in [('range 15 to 11','cancel'),('range 6 to 11','across cancel')]],'history':[x['h'][0]for x in ds['steps']]}
 return out
report={str(w):topics(w)for w in (1440,390,320)}
dump('measured.json',report)
for w,d in report.items():
 print(w, d['cancel']['unchanged'],d['cancel']['events'][0][2],d['undoMatches'],d['redoMatches'],d['ime']['rangePreserved'],len(d['rapid']), [e['elapsedMs']for e in d['rapid']])
 print('saves',[(x['label'],x['elapsedToUndoMs'],x['elapsedToTypingMs'])for x in d['saves']]);print('hits',[(k['hitError'],k['restored'],k['doubles'],k['result'])for k in d['glyphs']])
logs=[]
for f in Path('.').glob('*/*.json'):
 d=read(f)
 if not isinstance(d,dict)or 'steps' not in d:continue
 logs.append({'file':str(f),'base':d['base'],'err':len(d['errors']),'stop':bool(d.get('issue')),'downloads':[str(f.parent/i['file']) for i in d['downloads']]})
dump('runs.json',logs)
print('tested logs',len(logs),'product errors',[(e['file'],e['err'])for e in logs if 'v25' in e['base']and e['err']],'native downloads',len(set(f for e in logs for f in e['downloads'] if f.endswith('.svg'))),'svg on disk',len(list(Path('.').rglob('*.svg'))))

