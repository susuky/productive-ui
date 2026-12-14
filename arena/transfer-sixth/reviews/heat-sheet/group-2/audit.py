"""Read actual files only. Run 'python3 audit.py' here, or 'python3 audit.py <new-run> <extra-run> <new-audit-dir>'."""
import csv, json, re, sys, datetime, copy, subprocess
from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
HERE=Path(__file__).resolve().parent
root=HERE.parent.parent
def read(f): return json.loads(f.read_text())
def save(f,d): 
    with f.open('x') as stream: json.dump(d,stream,ensure_ascii=False,indent=2)
def rows(f):
    with f.open(encoding='utf-8-sig',newline='') as stream: return list(csv.DictReader(stream, strict=True))
def ticks(value):
    if value in (None,''): return None
    m=re.fullmatch(r'(?:(\d+):)?(\d+)\.(\d{2})',value)
    if m is None: raise ValueError(value)
    return int(m[1] or 0)*6000+int(m[2])*100+int(m[3])
def number(v): return int(v) if v not in ('',None) else None
meet=read(root/'original/meet.json')
source=rows(root/'original/entries.csv')
judge=read(root/'judging/expected.json')['heat']
keys=['event_id','swimmer_id','name','team','status','note']
def basic(row):
    return {**{k:row[k] for k in keys},'ticks':ticks(row['seed_time'])}
def current(row):
    fields=basic(row)
    for k in ('heat','lane'):
        v=number(row[k])
        if fields['status']=='scratched' and v is None:
            v=number(row.get('previous_'+k,row.get('prior_'+k)))
        fields[k]=v
    return fields
def seed(records):
    for ev in meet['events']:
        ids=[i for i,r in records.items() if r['event_id']==ev['id'] and r['status']=='entered']
        ids.sort(key=lambda i:(records[i]['ticks'] is None,records[i]['ticks'],i))
        slots=meet['lanes']
        for n,i in enumerate(ids):
            records[i].update(heat=(len(ids)+slots-1)//slots-n//slots,lane=meet['lane_priority'][n%slots])
def index(records,parser):
    return {r['entry_id']:parser(r) for r in records}
orig=index(source,basic)
initial=copy.deepcopy(orig)
seed(initial)
correct=copy.deepcopy(initial)
correct['E50-S007']['ticks']=ticks('00:31.86')
reseed=copy.deepcopy(correct)
seed(reseed)
scratch=copy.deepcopy(correct)
scratch['E50-S001']['status']='scratched'
swap=copy.deepcopy(scratch)
for k in ('heat','lane'):
    one,two=swap['E50-S003'],swap['E50-S011']
    one[k],two[k]=two[k],one[k]
final=copy.deepcopy(swap)
final['E100-S001']['ticks']=ticks('01:12.31')
next_edit=copy.deepcopy(final)
next_edit['E50-S003']['ticks']=ticks('00:34.21')
swap_back=copy.deepcopy(scratch)
swap_back['E100-S001']['ticks']=ticks('01:12.31')
def diff(actual,expected):
    return {i:{'actual':actual.get(i),'expected':expected.get(i)} for i in sorted(set(actual)|set(expected)) if actual.get(i)!=expected.get(i)}
def ref(v):
    return {i:{'heat':r['heat'],'lane':r['lane'],'ticks':r['ticks'],'event':r['event_id'],**({'status':'scratched'} if r['status']=='scratched' else {})} for i,r in v.items()}
stages={'01-initial':initial,'03-correct':correct,'04-scratch':scratch,'05-swap':swap,'05-undo':scratch,'05-again':swap,'06-current':final,'07-reseed':reseed,'08-reopen':final,'09-handoff':final,'09-received':final,'10-changed':next_edit,'10-undone':final,'10-resaved':final,'11-current':final}
def compare(file,expected):
    if file.suffix=='.csv':
        entries=rows(file);raw=None
    else:
        package=read(file); entries=package['entries']
        raw=package.get('originalEntries',package.get('original_entries',[]))
    act=index(entries,current)
    errs={}
    counts=Counter(x['entry_id'] for x in entries)
    if counts!=Counter(expected.keys()): errs['entry_id counts']=dict(counts)
    if diff(act,expected):errs['current']=diff(act,expected)
    if raw is not None:
        if len(raw)!=len(orig):errs['original length']=len(raw)
        if diff(index(raw,basic),orig):errs['original']=diff(index(raw,basic),orig)
        md=diff(package['meet'],meet)
        if md:errs['metadata']=md
    if raw is None:
        original_seeds={r['entry_id']:ticks(r['original_seed_time']) for r in entries if 'original_seed_time' in r}
        originals=diff(original_seeds,{k:v['ticks'] for k,v in orig.items()})
        if originals:errs['original CSV times']=originals
    return {'file':str(file.relative_to(HERE)),'n':len(entries),'originalCount':len(raw) if raw is not None else None,'issues':errs,'rows':act}
def clean(s):return ' '.join(s.split())
class Blocks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.text=[]
    def handle_data(self,d): self.text.append(d)
def paper(folder):
    events=read(folder/'12-print-events.json')
    before=next(d for d in events if d['event']=='beforeprint')
    html=Blocks()
    html.feed(before['html'])
    words=clean(' '.join(html.text))
    tables=[n['rows'] for n in before['nodes'] if n['tag']=='TABLE']
    pdf=subprocess.check_output(['pdftotext','-layout',folder/'12-heats.pdf','-'],text=True)
    pages=[p for p in pdf.split('\f') if p.strip()]
    result={'events':[ev['event'] for ev in events],'nativeTables':len(tables),'pdfPages':len(pages),'issues':{},'records':{}}
    errs=result['issues']
    for evno,ev in enumerate(meet['events']):
        page=pages[evno]
        if ev['name'] not in clean(page) or ev['name'] not in words:errs[ev['id']]='event title'
        for h in (1,2):
            if not re.search(r'(?m)^\s*Heat '+str(h)+r'(?: of 2)?\s*$',page):errs[ev['id']+' / heat '+str(h)]='heat title'
    for i,r in final.items():
        ev=next(n for n,e in enumerate(meet['events']) if e['id']==r['event_id'])
        h,l=r['heat'],r['lane']
        table=tables[ev*2+h-1]
        printData=[clean(' '.join(x)) for x in table if x[0]==str(l)]
        page=pages[ev]
        actualHeat=re.split(r'(?m)^\s*Heat [12](?: of 2)?\s*$',page)[h]
        lines=[clean(z) for z in actualHeat.splitlines() if re.match(r'^\s*'+str(l)+r'\s+',z)]
        tokens=[r['name'],r['swimmer_id'],r['team'],'Unseeded' if r['ticks'] is None else '%02d:%02d.%02d'%(r['ticks']//6000,(r['ticks']//100)%60,r['ticks']%100)]
        if r['status']=='scratched':tokens.append('Scratch')
        def matches(line):return all(text in line for text in tokens)
        native=any(matches(line) for line in printData)
        paper=any(matches(line) for line in lines)
        details={}
        if r['status']=='scratched' and not (native and paper):
            locator=f'Heat {h}, lane {l}'
            details={'separate':next((clean(x) for x in page.splitlines() if x.startswith(locator)),None)}
            native=any('Vacant' in line and 'Scratch' in line for line in printData) and locator in words and all(t in words.split(locator)[-1][:90] for t in tokens[:-1])
            paper=any('Vacant' in line and 'Scratch' in line for line in lines) and 'Scratches' in page and all(t in (details['separate'] or '') for t in tokens[:-1])
        result['records'][i]={'native':native,'pdf':paper,'printed':lines,'fromButton':printData,**details}
        if not (paper and native):errs[i]=result['records'][i]
    return result
main=sys.argv[1] if len(sys.argv)>1 else None
extra=sys.argv[2] if len(sys.argv)>2 else 'extra'
output=HERE/(sys.argv[3] if len(sys.argv)>3 else 'audit')
output.mkdir()
when=datetime.datetime.now(datetime.timezone.utc).isoformat()
cross={'01-initial':diff(ref(initial),judge['original']),'07-reseed':diff(ref(reseed),judge['explicitReseedAfterCorrection']),'06-current':diff(ref(final),judge['continuedMeet']['assignments'])}
save(output/'calculation.json',{'at':when,'source':'../../original/entries.csv','rule':'minute * 6000 + second * 100 + hh, then fastest 6 in the last heat. Scratch retains prior lane.','referenceDifferences':cross,'expected':stages})
print('Reference differences',cross)
for a in ['Y02','Y19','Y32','Y07']:
    for w in [1440,390,320]:
        sub=a+'-'+str(w)
        folder=HERE/(main or ('attempt2' if sub=='Y02-1440' else 'attempt1'))/sub
        add=HERE/extra/sub
        ops=read(folder/'operations.json')
        data={'alias':a,'width':w,'input':str(folder.relative_to(HERE)),'additional':str(add.relative_to(HERE)),'observed':ops['values'],'files':{},'issues':{}}
        for name,expected in stages.items():
            result=compare(folder/(name+('.csv' if name=='11-current' else '.json')),expected)
            data['files'][name]=result
            if result['issues']:data['issues'][name]=result['issues']
        data['print']=paper(folder)
        if data['print']['issues']:data['issues']['print']=data['print']['issues']
        data['extra']={'values':read(add/'operations.json')['values'],'afterClose':compare(add/'after-close.json',initial),'immediateUndo':compare(add/'first-undo.json',final),'immediateRedo':compare(add/'first-redo.json',final)}
        actualUndo=data['extra']['immediateUndo']['rows']
        label=next((desc for desc,rows_ in [('撤銷 E100 更正',swap),('撤銷 E50 交換',swap_back),('回到起始名單',initial)] if not diff(actualUndo,rows_)),None)
        data['extra']['undoObservation']=label
        data['extra']['changedKeysAfterUndo']=sorted(diff(actualUndo,final))
        save(output/(sub+'.json'),data)
        print(sub,'actual downloads',len(ops['downloads']),'complete',bool(ops.get('completed')),'issue categories',list(data['issues']),'print',len(data['print']['records']),data['print']['events'],label,'redo differences',len(data['extra']['immediateRedo']['issues']))
        if data['issues']:print(str(data['issues'])[:850])

