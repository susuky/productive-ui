"""Read original operation traces for intermediate UI states not present in the final export."""
import sys,re,json
from pathlib import Path
from collections import Counter
from decimal import Decimal
o=Path(__file__).resolve().parent
def read(p):return json.loads(p.read_text())
def save(where,data):where.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
phones=['390x844','320x568','390x640','320x480']
def kitchen(p,a,g):
 labels={}
 materials={x['itemId']+'|'+x['unit']:x['name']+x['variant'] for f in [*Path('inputs/kitchen-batch/samples').glob('*.json'),Path('judging/kitchen-batch/lime-egg.json')] for x in read(f)['ingredients']}
 expected=read(Path('judging/kitchen-batch/kitchen-expectations.json'))
 paths=['initialTotals','eggRiceThree','initialTotals','withoutSoup','initialTotals']+['receiving']*4
 if g<3:
    desktop=['active','three','one','removed','undo'] if g==1 else ['base','egg3','egg1','removed','undone']
    files=[('flow/'+a+'-1440x900-' if g==1 else 'desktop/'+a+'-')+k+'.txt' for k in desktop]+[('phone/' if g==1 else 'mobile/')+a+'-'+k+'-shopping.txt' for k in phones]
 else:
    prefix=('operations/run2/' if a=='V10' else 'operations/run1/')+a+'-'
    files=[prefix+'1440x900-'+k+'.txt' for k in ['initialTotals','eggRiceThree','backToOne','withoutSoup','undo']]+[prefix+k+'-receiving.txt' for k in phones]
 for f,label in zip(files,paths):
    want=Counter(materials[k]+format(Decimal(q),'f')+k.split('|')[1] for k,q in expected[label].items())
    actual=Counter(re.sub(r'\s+|採買總量','',s) for s in re.findall('checkbox "([^"]+)"',(p/f).read_text()))
    labels[f]=True if actual==want else {'missing':list((want-actual).elements()),'other':list((actual-want).elements())}
 return labels
def rooms(p,a,g):
 tests={}
 for floor in ('2F','3F'):
    need=['2F 203','2F 交誼廳'] if floor=='2F' else ['3F 301','3F 306','3F 交誼廳']
    note='西窗卡住' if floor=='2F' else '茶水櫃少一個杯子 請晚班補上'
    name=floor+' 交誼廳'
    if g==1:
        prefix=p/'acceptance'/(a+'-1440x900')
        roles=lambda kind:read(Path(str(prefix)+'-'+kind+'-'+floor+'.json'))['roles']
        result=re.findall(r'button "選取 ([23]F (?:\d{3}|交誼廳))',roles('filter'))
        target='heading "'+name+'"' in roles('lounge') and note in roles('lounge')
    elif g==2:
        t=read(p/'evidence'/a/'record.json')['views']['filtered'+floor[0]]
        result=t['choices'];target=t['header']==name and t['note'].replace('\n',' ')==note
    else:
        folder=p/'workflow'/a/'desktop'
        result=read(folder/('04-'+floor+'.json'))['rooms']
        t=read(folder/('05-lounge-'+floor+'.json'))
        target=name==' '.join(' '.join(t['target']).split()) and t['value'].replace('\n',' ')==note
    tests[floor+'Filtered']=True if result==need else result
    tests[floor+'Lounge']=target
 return tests
def notes(p,a,g):
 tests={}
 if g==3:
    desktop=(p/'desktop'/(a+'-1440x900.log')).read_text()
    def block(log,step):
        return re.split(r'\n[A-Za-z0-9-]+ - (?:banner|main):',log.split('\n'+step+' - ',1)[-1],1)[0]
    tests['twoSearchMatches']=desktop.count('hits 2')>=2
    for step,n in zip(['seven','undo','redo','route'],'7477'):
        s=next(row for row in desktop.splitlines() if row.startswith(step+' ') and 'Tree' in row)
        tests[step]=re.findall(r'copies\s*:\s*([0-9.]+)',s)[:7]==['3','1','6','5',n,'2','1.25']
    for step,note in [('jump-west','西區留兩本'),('jump-east','東區只展示'),('before-transfer','西區留三本')]:
        tests[step]=note in block(desktop,step)
    folder='tap2' if a=='V19' else 'receive'
    for dim in phones:
        log=(p/folder/(a+'-'+dim+'.log')).read_text()
        for step,note in [('received-first','西區留三本'),('jump-east','東區只展示'),('jump-west','西區留三本'),('updated','西區已取一本')]:
            tests[dim+'-'+step]=note in block(log,step)
        tests[dim+'TreeEdit']=bool(re.search(r'\neight .*copies\s*:\s*8',log))
    return tests
 def trace(path):
    entries=read(path)
    if g==1:return {x['name']:x['data'] for x in entries if isinstance(x['data'],dict)}
    return {x['stage']:x for x in entries if 'stage' in x}
 def rows(step):
    if g==1:return re.findall(r'copies\s*:\s*([\d.]+)',step['body'])[:7]
    return [v.split(':')[1] for v in step['rows']]
 data=trace(p/a/'1440x900-desktop.json' if g==1 else p/'trace'/(a+'-1440x900-origin.json'))
 for step,n in zip((['edit7','undo4','redo7'] if g==1 else ['edited','undo','redo']),('7','4','7')):
    tests[step]=rows(data[step])==['3','1','6','5',n,'2','1.25']
 for step,note in zip((['mark-west','mark-east','jump-west','jump-east','restored-east','last-west'] if g==1 else ['west-added','both-added','nav-west','nav-east','east-readded','pre-export']),('西區留兩本','東區只展示','西區留兩本','東區只展示','東區只展示','西區留三本')):
    tests[step]=data[step]['note']==note
 for dim in phones:
    file=p/a/(dim+'-phone.json') if g==1 else p/'trace'/(a+'-'+dim+'-phone'+('-retry' if a=='V14' else '')+'.json')
    data=trace(file)
    for step,note in zip((['received-first','phone-east','phone-west','phone-edit'] if g==1 else ['received-first','east','west','note-updated']),('西區留三本','東區只展示','西區留三本','西區已取一本')):
        tests[dim+'-'+step]=data[step]['note']==note
    if g==1:
        for step,n in zip(['received-native','east-native','west-native','updated-native'],'7178'):
            q=data[step]
            tests[dim+'-'+step]=q['rows']==1 and re.search(r'copies\s*:\s*'+n,q['exact'][0])!=None
    else:
        for step,n in zip(['received-first','east','west','note-updated','undo','redo'],'717878'):
            tests[dim+'-'+step+'Tree']=n in rows(data[step])
 return tests
for p in map(Path,sys.argv[1:]):
    name=p.parent.name+p.name[-1]
    fn={'room-ledger':rooms,'kitchen-batch':kitchen,'json-notes':notes}[p.parent.name]
    report={a:fn(p,a,int(name[-1])) for a in read(p/'functions.json')['products']}
    save(o/(name+'-steps.json'),report)
    errors=[(a,k,v) for a,r in report.items() for k,v in r.items() if v is not True]
    print(name,sum(map(len,report.values())),len(errors),str(errors[:3])[:480])
