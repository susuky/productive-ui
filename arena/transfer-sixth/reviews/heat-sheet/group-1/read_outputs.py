"""Offline reader for actual downloads, captured print events and Poppler PDF text."""
from pathlib import Path
import json, csv, re, copy, os, subprocess, collections
HERE=Path(__file__).resolve().parent
BASE=HERE.parent.parent
OUT=Path(os.environ.get('EVIDENCE',HERE)).resolve()
def read(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def save(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def relative(p):return str(p.relative_to(OUT))
def csv_rows(f):
    with f.open(encoding='utf-8-sig',newline='') as stream:return list(csv.DictReader(stream))
aliases=['Y27','Y26','Y16','Y06']
sizes=['1440x900','390x640','320x480']
def ticks(v):
    if v in ('',None):return None
    m=re.fullmatch(r'(?:(\d+):)?(\d{1,2})(?:\.(\d{1,2}))?',str(v).strip())
    if not m:raise ValueError(v)
    mi,s,ds=m.groups()
    return (int(mi or 0)*60+int(s))*100+int((ds or '').ljust(2,'0'))
source=csv_rows(BASE/'inputs/heat-sheet/entries.csv')
meet=read(BASE/'original/meet.json')
ref=read(BASE/'judging/expected.json')['heat']
def standard(row,pos=True):
    item={key:row.get(key) for key in ('entry_id','swimmer_id','event_id','name','team','status','note')}
    item['ticks']=ticks(row['seed_time'])
    if pos:
        for f in ('heat','lane'):
            value=row.get(f)
            if value in (None,'') and item['status']=='scratched':
                value=row.get('scratch_'+f) or row.get('previous_'+f)
            item[f]=int(value) if value not in ('',None) else None
    return item
def seed(rows):
    result=copy.deepcopy(rows)
    for ev in meet['events']:
        items=[x for x in result.values() if x['event_id']==ev['id'] and x['status']=='entered']
        items.sort(key=lambda x:(x['ticks'] is None,x['ticks'] or 0,x['entry_id']))
        for j,x in enumerate(items):
            x['heat']=(len(items)+5)//6-j//6
            x['lane']=meet['lane_priority'][j%6]
    return result
def changed(data,ident,**kw):
    z=copy.deepcopy(data);z[ident].update(kw);return z
orig={r['entry_id']:standard(r,False) for r in source}
initial=seed(orig)
after3=changed(initial,'E50-S007',ticks=3186)
after4=changed(after3,'E50-S001',status='scratched')
after5=copy.deepcopy(after4)
for field in ('heat','lane'):
    after5['E50-S003'][field],after5['E50-S011'][field]=after5['E50-S011'][field],after5['E50-S003'][field]
main=changed(after5,'E100-S001',ticks=7231)
reseed=seed(after3)
next_edit=changed(main,'E50-S003',ticks=3421)
def compare_reference(snapshot,expected):
    return [eid for eid,row in snapshot.items() if any(row[k]!=expected[eid][k] for k in ('heat','lane','ticks')) or row['event_id']!=expected[eid]['event'] or row['status']!=expected[eid].get('status','entered')]
agreement=dict(initial=compare_reference(initial,ref['original']),reseed=compare_reference(reseed,ref['explicitReseedAfterCorrection']),main=compare_reference(main,ref['continuedMeet']['assignments']))
def read_rows(src,expected,pos=True):
    rows=[standard(row,pos) for row in src]
    by_id={r['entry_id']:r for r in rows}
    differences=[]
    for eid in sorted(by_id.keys()|expected.keys()):
        if eid not in by_id or eid not in expected:differences.append(dict(id=eid,kind='unexpected or missing'));continue
        mismatch={field:dict(expected=value,actual=by_id[eid].get(field)) for field,value in expected[eid].items() if by_id[eid].get(field)!=value}
        if mismatch:differences.append(dict(id=eid,fields=mismatch))
    if len(rows)!=len(by_id):differences.append(dict(kind='duplicate',rows=len(rows),ids=len(by_id)))
    return dict(count=len(rows),unique=len(by_id),differences=differences,actual=by_id)
def native(file,expected):
    doc=read(file)
    cur=read_rows(doc['entries'],expected)
    original=read_rows(doc['originalEntries'],orig,False)
    meet_issues=[k for k in ('name','date','lanes','lane_priority','events') if doc['meet'].get(k)!=meet[k]]
    s001=next(r for r in doc['entries'] if r['entry_id']=='E50-S001')
    return dict(path=relative(file),format=doc.get('format'),meetDifferences=meet_issues,current=cur,original=original,rawE50_S001=s001,rawDrafts=doc.get('drafts'),undoCount=len(doc['undo']) if 'undo' in doc else None,ok=not(meet_issues or cur['differences'] or original['differences']))
def compact(s):return ' '.join(s.split())
def paper(folder):
    pdf=folder/'H12-meet.pdf'
    raw=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],text=True)
    pages=[p for p in raw.split('\f') if p.strip()]
    events=read(folder/'H12-print-events.json')
    live=next(e for e in events if e['type']=='beforeprint')
    found={}; problems=[]
    if len(pages)!=2:problems.append('pages')
    if len(live['tables'])!=4:problems.append('tables')
    for evindex,ev in enumerate(meet['events']):
        page=pages[evindex]
        if ev['name'] not in page:problems.append('event '+ev['id'])
        byheat=re.split(r'(?m)^\s*Heat [12]\s*$',page)
        for ident,row in main.items():
            if row['event_id']!=ev['id']:continue
            hh=row['heat'];ll=str(row['lane']);sid=row['swimmer_id']
            block=byheat[hh]
            lines=[compact(s) for s in block.splitlines() if s.strip() and sid in s]
            match=[s for s in lines if s.startswith(ll+' ') and row['name'] in s]
            joined=' '.join(lines)
            live_rows=live['tables'][2*evindex+hh-1]
            from_button=[r for r in live_rows if r[0]==ll and sid in ' '.join(r) and row['name'] in ' '.join(r)]
            value=re.findall(r'\b\d+:\d{2}\.\d{2}\b',joined)
            time=next((ticks(x) for x in value),None)
            if not match or row['team'] not in joined or not from_button or time!=row['ticks'] or ('scratch' in joined.lower())!=(row['status']=='scratched'):problems.append(ident)
            if not value and not re.search(r'No time|Unseeded',joined):problems.append(ident+' blank')
            found[ident]=dict(heat=hh,lane=int(ll),pdfLines=lines,ticks=time,buttonRows=from_button)
    return dict(pdf=relative(pdf),buttonEvents=[e['type'] for e in events],pages=len(pages),readableEntries=len(found),rows=found,differences=problems,ok=not problems)
def analyse(a,v):
    folder=OUT/'functional'/a/v
    extra=OUT/'additional'/a/v
    stages={'H02-original':initial,'H03-corrected':after3,'H04-scratched':after4,'H05-swapped':after5,'H05-undo':after4,'H05-repeated':after5,'H06-main':main,'H07-reseeded':reseed,'H08-reopened':main,'H09-handoff':main,'H09-received':main,'H10-edited':next_edit,'H10-undo':main,'H10-reopened':main}
    snapshots={name:native(folder/(name+'.json'),expected) for name,expected in stages.items()}
    csvfile=folder/'H11-meet.csv'
    rows=csv_rows(csvfile)
    csv_result=read_rows(rows,main)
    csv_result.update(path=relative(csvfile),columns=list(rows[0]),ok=not csv_result['differences'])
    extra_items={}
    for name,expected in (('reopened-csv',main),('csv-edit',next_edit),('csv-undo',main)):
        file=extra/(name+'.json')
        if file.exists():extra_items[name]=native(file,expected)
    extra_log=read(extra/'actions.json')
    draft={e['tag']:e['value'] for e in extra_log if e['type']=='draft-read'}
    draft['exported']=native(extra/'draft-export.json',initial)
    log=read(folder/'actions.json')
    actual=paper(folder)
    input_reads=[e['value'] for e in log if e['type']=='time-read']
    starts=[e for e in log if e['type']=='open']
    errors=[e for e in log+extra_log if 'blocked' in e['type'] or 'error' in e['type'].lower()]
    event_order={e: re.findall(r'(?m)^Heat ([12])\s*$',read(folder/('H01-'+e+'.json'))['text']) for e in ('E50','E100')}
    summary=dict(alias=a,size=v,viewport=starts[0]['viewport'],starts=starts,perStage=snapshots,H11=csv_result,H12=actual,inputReads=input_reads,eventOrder=event_order,errors=errors,supplementalDraft=draft,supplementalCSV=extra_items,referenceDiff=agreement)
    save(folder/'comparison-data.json',summary)
    invalid=[k for k,d in snapshots.items() if not d['ok']]
    print(a,v,'core',invalid,'csv',csv_result['differences'],'pdf',actual['differences'],'reads',input_reads,'order',event_order,'unsubmitted',draft['local-draft'],draft['received-draft'],'csv-reopened',[(k,d['current']['differences'],d['original']['differences']) for k,d in extra_items.items() if not d['ok']],'errors',len(errors))
    return summary
if __name__=='__main__':
    print('Independent calculation vs judging / expected.json',agreement)
    for a in aliases:
        for v in sizes:analyse(a,v)

