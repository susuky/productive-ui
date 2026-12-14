from geometry import *
import copy,datetime
apps=['Y05','Y09','Y10','Y01']
widths=[1440,390,320]
def alter(base,index,pg=0,**changes):
 data=copy.deepcopy(base)
 data['pages'][pg]['stickers'][index].update(changes)
 return data
def audit(folder):
 w=int(folder.name)
 core=folder/'core';b=folder/'baseline';native=load(folder/'native.json')
 info={f'L{i:02}':{'comparisons':[],'differences':[]} for i in range(1,13)}
 def record(idx,source,actual,want):
  key=f'L{idx:02}'
  differences=diff(actual,want,source)
  info[key]['comparisons'].append({'source':source,'differences':differences})
  info[key]['differences'].extend(differences)
 def ui(idx,folder2,key,data,pg,i):
  f=folder2/(key+'.ui.json');d=load(f)
  page=data['pages'][pg];s=page['stickers'][i]
  fields={k:(float(v) if k not in ['text','date'] and v!='' else v) for k,v in d['fields'].items()}
  expectedFields={k:s[k] for k in ['x','y','width','height','rotation','text','date']}
  record(idx,str(f.relative_to(folder)),[d.get('page'),d['selected'],fields],[page['name'],i+1,expectedFields])
  return d
 def doc(idx,folder2,key,data,pg=0,i=0,verifySelection=True,view=True):
  f=folder2/(key+'.json');r=load(f)
  record(idx,str(f.relative_to(folder)),canonical(r),data)
  if verifySelection:
   page=data['pages'][pg];sticker=page['stickers'][i]
   record(idx,str(f.relative_to(folder))+'/cursor',selection(r),[page['id'],sticker['id']])
  if view:return ui(idx,folder2,key,data,pg,i)
 def art(idx,kind):
  record(idx,'native.json/'+kind,native[kind]['differences'],[])
 def warn(idx,key,d,g):
  rows=g['night-front']['rows'];ids=list(rows);focus=ids[d['selected']-1];expect=rows[focus]
  title=d['warning']['text'];reported=[]
  if 'Overlaps' in title:
   reported=[ids[int(num)-1] for num in re.findall(r'#(\d+)',title)]
  count=re.search(r'(\d+)\s+flagged',d['status']['text'])
  record(idx,key+'/warning',[reported,'Outside' in title,int(count[1]) if count else 0],[expect['overlap'],expect['outside'],sum(bool(x['overlap']) or x['outside'] for x in rows.values())])
  info[f'L{idx:02}']['comparisons'][-1]['warning']=title
 revised=alter(sample,4,1,text='Volunteer, 北側')
 doc(1,b,'L01-original',sample,verifySelection=False)
 doc(1,b,'L01-saved',revised,1,4,False)
 doc(1,b,'L01-reopened',revised,1,4)
 doc(1,b,'L01-quarter',alter(revised,4,1,rotation=90),1,4)
 doc(1,b,'L01-restored',revised,1,4)
 doc(1,core,'L01-clean',sample)
 for key in ['baseline-front','baseline-spare','baseline-print']:art(1,key)
 doc(2,core,'L02-loaded',raw);doc(2,core,'L02-back',raw,1)
 moved=alter(raw,1,x=90)
 rotated=alter(moved,3,rotation=35);wide=alter(rotated,3,width=44.5)
 sequence={'L02-loaded':'original','L04-x90':'afterMove','L05-r35':None,'L05-width':None,'L05-shape':'afterShape','L05-y85':'afterY85','L05-y-undo':'afterShape','L05-x72':'afterX72','L05-x-undo':'afterShape'}
 geo=geometry_report(core,sequence)
 for name,values in geo.items():
  idx=3 if name=='L02-loaded' else int(name[1:3])
  record(idx,name+'/geometry',values['differences'],[])
 for i in range(7):
  key='L03-'+str(i+1);d=ui(3,core,key,raw,0,i)
  warn(3,key,d,geo['L02-loaded']['geometry'])
 for idx,key,data,i in [(4,'L04-x90',moved,1),(5,'L05-r35',rotated,3),(5,'L05-width',wide,3),(5,'L05-shape',target,3),(5,'L05-y85',alter(target,3,y=85),3),(5,'L05-y-undo',target,3),(5,'L05-x72',alter(target,3,x=72),3),(5,'L05-x-undo',target,3)]:
  d=doc(idx,core,key,data,0,i);warn(idx,key,d,geo[key]['geometry'])
  if idx==5:
   r=d['art'][i]
   transform=[float(x) for x in re.findall(r'[-+]?\d+(?:\.\d+)?',r['transform'])]
   s=data['pages'][0]['stickers'][i]
   record(idx,key+'/rendered rotation center',[r['id'],transform],['angle-b',[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2]])
 doc(6,core,'L06-before',target,0,1)
 dragged=canonical(load(core/'L06-drag.json'))['pages'][0]['stickers'][1]
 record(6,'drag ticket-b displaced',(dragged['x'],dragged['y'])!=(90,18),True)
 doc(6,core,'L06-drag',alter(target,1,x=dragged['x'],y=dragged['y']),0,1)
 doc(6,core,'L06-drag-undo',target,0,1)
 doc(6,core,'L06-text',alter(target,1,text='Entry B'),0,1)
 doc(6,core,'L06-text-undo',target,0,1)
 ui(7,core,'L07-other',target,0,0);ui(7,core,'L07-return',target,0,1)
 if w==1440:
  d=ui(7,core,'L07-tab',target,0,1)
  record(7,'Tab X to Y',d['focus'],'y')
  record(7,'keyboard Undo via Enter',['Shift+Tab to','undo'] in load(core/'interaction.json')['events'],True)
 for key,data in [('y21',alter(target,1,y=21)),('undo',target),('y22',alter(target,1,y=22)),('again',target)]:
  doc(7,core,'L07-'+key,data,0,1)
 for pg,i in [(0,3),(1,0)]:
  page=['Front','Back'][pg];rx=folder/('receiver-'+page)
  for event in ['saved','reopened']:doc(8,core,'L08-'+page+'-'+event,target,pg,i)
  doc(9,core,'L09-'+page,target,pg,i,view=False)
  doc(9,rx,'L09-received',target,pg,i)
  key='L10-x64.25' if pg==0 else 'extra-x20.25'
  doc(10,rx,key,alter(target,i,pg,x=64.25 if pg==0 else 20.25),pg,i)
  doc(10,rx,'L10-undo' if pg==0 else 'extra-undo',target,pg,i)
  for key in ['L10-saved','L10-reopened']:doc(10,rx,key,target,pg,i)
  for key in ['svg-','received-']:art(11,key+page)
  for key in ['print-','pdfSource-','pdf-']:art(12,key+page)
  pf=folder/('print-'+page)
  for mode in ['Print','PDF']:ui(12,pf/mode,'L12-entry',target,pg,i)
  event=load(pf/'Print'/'L12-print.event.json')
  record(12,'Print-first '+page,[event['event'],event['priorOutput']],['beforeprint',''])
 for k,v in info.items():
  v['differences']=[list(x) for x in v['differences']]
  v['status']='fail' if v['differences'] else 'pass'
 dump(folder/'audit.json',info)
 return info
if __name__=='__main__':
 for a in apps:
  for w in widths:
   folder=ROOT/'run'/a/str(w)
   result=audit(folder)
   print(a,w,'compared',sum(len(v['comparisons']) for v in result.values()),'differences',[(k,v['differences'][:2]) for k,v in result.items() if v['differences']])

