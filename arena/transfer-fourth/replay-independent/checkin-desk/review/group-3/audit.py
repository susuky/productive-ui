"""獨立讀取原版範例與所有瀏覽器下載。只輸出對照紀錄。"""
import json,csv,collections
from pathlib import Path
from copy import deepcopy
from datetime import datetime,timezone

ROOT=Path(__file__).resolve().parents[2]
def read(f):
    return json.loads(Path(f).read_text(encoding='utf-8-sig'))
def save(path,data):
    Path(path).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def utc():
    return datetime.now(timezone.utc).isoformat().replace('+00:00','Z')
source=read(ROOT/'original/samples/evening.json')
checks=read(ROOT/'checks.json')['checks']
aliases=[item['alias'] for group in read(ROOT/'comparison.json')['groups'] if group['group']==3 for item in group['entries']]
screens=['x'.join(map(str,s)) for s in read(ROOT/'review.json')['viewports']]
desk,*phones=screens
fields='id name organization session ticket checkedIn notes'.split()
att={a['id']:a for a in source['attendees']}
def rec(obj,i):
    return next(x for x in obj['attendees'] if x['id']==i)
def mutate(base,i,checked,notes,query=''):
    data=deepcopy(base)
    p=rec(data,i)
    data['undo']={'id':i,'previous':{k:p[k] for k in ('checkedIn','notes')}}
    p.update(checkedIn=checked,notes=notes)
    data['selectedId']=i
    data['filters']['query']=query
    return data
def undo(base):
    data=deepcopy(base)
    rec(data,data['undo']['id']).update(data['undo']['previous'])
    data['undo']=None
    return data
def scope(base,session='下午',status='all',query='',selected=None):
    data=deepcopy(base)
    data['filters']={'session':session,'status':status,'query':query}
    if selected:data['selectedId']=selected
    return data
two='已到場，2 人\n請備字幕'
three='已到場，3 人\n已備字幕'
active=mutate(source,'p011',True,two)
jordan=mutate(active,'p009',True,'已領證件','C109')
undone=undo(jordan)
handoff=scope(undone,selected='p011')
revised=mutate(handoff,'p011',True,three)
nextstep=mutate(revised,'p014',True,'補發票卡','C114')
returned=undo(nextstep)
states={
 '01-existing':source,'02-work':source,'03-undo':undo(source),'03-reset':source,
 '04-both':scope(source,session='all',query='Jordan'),
 '05-selected':scope(source,session='all',query='李佳怡',selected='p011'),
 '06-active':active,'06-undo':undo(active),'06-again':active,
 '07-saved':jordan,'07-undo':undone,'08-complete':scope(undone,status='done'),
 '09-handoff':handoff,'09-original':handoff,'09-original-next':jordan,'09-original-undo':undone,
 '10-revised':revised,'11-saved':nextstep,'11-return':returned,'12-received':returned,'12-next':nextstep,
 'first-save':active,'handoff':handoff,'return':returned,'back':returned,'next':nextstep,
}
lists={'04-five':(source,['p009','p010','p011','p013','p014']),'08-present':(handoff,['p008','p011','p012']),
  '09-original-list':(handoff,[f'p{i:03}' for i in range(8,15)]),'12-visible':(returned,['p014'])}
lists['present']=lists['08-present'];lists['visible']=lists['12-visible']
def diff(got,want,prefix=''):
    if type(got)!=type(want):return [{'field':prefix,'expected':want,'actual':got}]
    if type(want)==dict:
        d=[]
        for k in sorted(set(got)|set(want)):
            if k not in got or k not in want:d.append({'field':prefix+'.'+k,'missing':k not in got,'unexpected':k not in want})
            else:d+=diff(got[k],want[k],prefix+'.'+k)
        return d
    if type(want)==list:
        d=[]
        if len(got)!=len(want):d.append({'field':prefix+'.length','expected':len(want),'actual':len(got)})
        for index,(x,y) in enumerate(zip(got,want)):d+=diff(x,y,prefix+f'[{index}]')
        return d
    if got!=want:return [{'field':prefix,'expected':want,'actual':got}]
    return []
def csvtext(v):
    if type(v)==bool:return str(v).lower()
    return str(v)
def analyze(f):
    tag=f.name.split('--')[0]
    if f.suffix=='.csv':
        obj,ids=lists[tag]
        expected=[fields]+[[csvtext(rec(obj,i)[k]) for k in fields] for i in ids]
        with f.open('r',encoding='utf-8-sig',newline='') as stream:
            actual=list(csv.reader(stream,strict=True))
        d=diff(actual,expected,'csv')
        return {'type':'csv','header':actual[0] if actual else [],'rows':actual[1:],'ids':[r[0] for r in actual[1:] if r],'differences':d}
    goal=states[tag]
    if tag=='handoff' and f.parent.name in phones:goal=scope(undone)
    w=read(f)
    d=diff(w,goal,'work')
    guests=w['attendees']
    changed=[r['id'] for r in guests if r!=att.get(r['id'])]
    return {'type':'json','format':w['format'],'event':w['event'],'attendeeCount':len(guests),
      'orderedIds':[r['id'] for r in guests],'changedVsInput':changed,'filters':w['filters'],'selectedId':w['selectedId'],'undo':w['undo'],
      'changedFields':{r['id']:{'checkedIn':r['checkedIn'],'notes':r['notes']} for r in guests if r['id'] in changed},
      'differences':d}
def audit():
    results={}
    for f in sorted(Path('.').rglob('*--*')):
        if f.parts[0].startswith('replay-') or not f.is_file() or f.suffix not in {'.csv','.json'}:continue
        try:results[str(f)]=analyze(f)
        except Exception as err:results[str(f)]={'differences':[{'error':str(err)}]}
    errs={k:v['differences'] for k,v in results.items() if v['differences']}
    counts=collections.Counter(v.get('type') for v in results.values())
    save('native-comparisons.json',{'at':utc(),'counts':dict(counts),'files':results,'differentFiles':list(errs)})
    print('native',counts,'different',len(errs))
    for k,v in list(errs.items())[:12]:print(k,v[:2])
    return results
if __name__=='__main__':audit()
