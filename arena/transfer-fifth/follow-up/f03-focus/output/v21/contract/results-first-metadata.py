#!/usr/bin/python3
from pathlib import Path
import json,sys,math
mode=sys.argv[1] if len(sys.argv)>1 else 'review'
readback=json.loads(Path('readback.json').read_text())
screens={1440:900,390:640,320:480}
cases={'text':1,'multiword':3,'radius':3,'prefer':3,'units':3,'palette':4,'pick':4,'focus':5,'toolbar':5,'motion':5,'docs':7,'meta':7,'caret':8,'draw':9,'baseline':9,'limits':10,'newCJK':11,'explicit':11,'bound':11,'repeat':'v19','middle':'v19'}
if mode=='quick':cases={'repeat':'v19','middle':'v19'}
records=[]; files=set(); controls=[]
def read(key):
 p=Path('traces/'+key+'.json')
 return json.loads(p.read_text())
def string(s):
 return json.dumps(s,ensure_ascii=False,indent=1)+'\n'
for name,attempt in cases.items():
 for w,h in screens.items():
  if name=='middle' and w!=1440:continue
  n=7 if w==1440 and name in ['radius','prefer'] else attempt
  pref=('attempt'+str(n) if type(n)==int else n) if mode=='review' else 'replay'
  key=f'{pref}-{name}-{w}'
  trace=read(key);ev=trace['events']; issues=[a[1:] for a in ev if a[0]=='MISMATCH']
  states=[a for a in ev if a[0]=='state']
  row=dict(case=name,width=w,height=h,trace='traces/'+key+'.json',contexts=sum(a[0]=='context' for a in ev),snapshots=len(states),downloads=trace['downloads'],problems=issues)
  for a in ev:
   if a[0]=='context' and a[3]!=[w,h,1,'en-US',int(w<600)]:issues.append(['viewport',a[3]])
   if a[0]=='expected-native':
    f,attr,val=a[1:];actual=float(readback[f]['shapes']['sheet'][attr])
    if abs(actual-val)>.005001:issues.append(['geometry',f,attr,val,actual])
   if a[0]=='export':
    row['paletteFile']=a[1];files.add(a[1])
    if readback[a[1]]!={'name':'Cypress 41','colors':['#C57B4F','#3A8AA9']}:issues.append(['palette-export',a[1]])
   if a[0]=='scroll':row['swipe']=a[1:]
   if a[0]=='cursor':
    marker=next(x for x in a[4]['marks'] if x[1]=='text_cursor')
    row.setdefault('cursor',{})[a[1]]=dict(input=a[2],svg=a[3],cursorX=float(marker[3]))
   if a[0]=='expect':row.setdefault('drafts',[]).append(a[1:])
   if a[0]=='limit':
    _,field,val,added,shown,shape=a
    if added!=(0 if val in ['-1.25','3.3mm'] else 1):issues.append(['limit history',field,val,added])
  if 'driver' in trace:issues.append(['driver',trace['driver']])
  if trace['errors']:issues.append(['browser',trace['errors']])
  for d in trace['downloads']:
   f=d['f'];files.add(f)
   native=readback[f]
   if native.get('problem') or native.get('duplicates'):issues.append(['xml',f]);continue
   pre=next(a[2] for a in states if a[1]==d['label']+'.before')
   if d['suggested']!=pre['title']:issues.append(['filename',pre['title'],d['suggested']])
   if native['layers']!=pre['layers']:issues.append(['layers',native['layers'],pre['layers']])
   if any(abs(d-float(x))>.005001 for d,x in zip(native['size'],pre['size'])):issues.append(['size',native['size'],pre['size']])
   for id,el in native['shapes'].items():
    if el['tag']=='text' and id in pre['els'] and el['text']!=pre['els'][id]['str']:issues.append(['text output',id,el['text'],pre['els'][id]['str']])
    if any(float(el[a])<0 for a in ['rx','ry','height','width'] if a in el):issues.append(['negative size',id])
   if name=='pick' and d['label']=='mix':
    row['blueTextPixels']=native['blueTextPixels']
    if not row['blueTextPixels']:issues.append(['Rsvg text pixels',f])
    for id in ['letter','end','dot','sheet','kite','wing','eye']:
     if native['shapes'][id].get('fill','').upper()!='#3A8AA9':issues.append(['paint',id,f])
   if name=='middle':
    id,expected={'latin':('simple','Sw2oda'),'phonetic':('simple','S如2oda'),'multiline':('words','Iw2ceTea')}[d['label']]
    value=native['shapes'][id]['text']
    if value!=expected:issues.append(['middle',d['label'],value,expected])
   if name=='repeat':
    for stage,idx in [('undo',2),('redo',3)]:
     pos=row['cursor'][stage]['input'][1:]
     if pos!=[idx,idx]:issues.append([stage,pos,[idx,idx]])
    if native['shapes']['simple']['text']!='Soo2ooa':issues.append(['repeat',native['shapes']['simple']['text'],'Soo2ooa'])
  row['outcome']='FAIL' if issues else 'PASS'
  records.append(row)
for name in ['middle','repeat']+(['baseline'] if mode!='quick' else []):
 prefix=('original' if name=='baseline' else 'up') if mode=='review' else 'upReplay'
 key=prefix+'-'+name+'-1440'
 t=read(key)
 controls.append({'trace':'traces/'+key+'.json','case':name,'downloads':t['downloads'],'browser':t['errors'],'driver':t.get('driver')})
failures=[s for s in records if s['outcome']=='FAIL']
out={'final':'FAIL' if failures else 'PASS','frozen':'2026-12-14T02:18:26.771775+00:00','entry':'../../../reviewed-v20/site/index.html','series':len(records),'passed':len(records)-len(failures),'failed':len(failures),'cssViewport':screens,'locale':'en-US','dpr':1,'mode':mode,'nativeSVG':sum(k.endswith('.svg') for k in files),'nativeJSON':sum(k.endswith('.json') for k in files),'allReadbackSVG':sum(k.endswith('.svg') for k in readback),'tolerancePx':{'live':1e-5,'native':.005001},'original':controls,'cases':records}
print({k:v for k,v in out.items() if k not in ['original','cases']})
for r in failures:print(r['case'],r['width'],str(r['problems'])[:440])
Path('results.json' if mode=='review' else mode+'-results.json').write_text(string(out))
if mode!='review' and failures:sys.exit(1)

