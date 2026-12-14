"""Read exported workspaces and SQL using Python sqlite3, independently from Sqlime."""
from pathlib import Path
import sqlite3, json, base64, datetime
root=Path(__file__).resolve().parent
load=lambda f:json.loads(f.read_text(encoding='utf-8'))
q=load(root.parent/'judging/queries.json')
exp=load(root.parent/'judging/expected-H.json')
source=sqlite3.connect((root.parent/'fixtures/workshop.sqlite').as_uri()+'?mode=ro',uri=True)
expected=sqlite3.connect(':memory:')
source.backup(expected)
expected.executescript(q['C']['currentSQL'])
expected.row_factory=sqlite3.Row
def data(db,sql):
    return [dict(r) for r in db.execute(sql)]
def read(f):
    w=load(f)
    db=sqlite3.connect(':memory:')
    db.deserialize(base64.b64decode(w['database']['base64']))
    db.row_factory=sqlite3.Row
    return w,db
def inspect_json(f,phase):
    rel=str(f.relative_to(root))
    w,db=read(f)
    stage=f.parent.name
    rows={t:data(db,'SELECT * FROM '+t) for t in exp[phase]}
    expect=exp[phase]
    diff={t:[r for r in z if r not in expect[t]] for t,z in rows.items() if z!=expect[t]}
    results={'file':rel,'database':w['database']['name'],'format':w['format'],'version':w['version'],'expectedState':phase,
        'rows':{k:len(z) for k,z in rows.items()},'allRowsIncludingViewAndNulls':rows==expect,'differentRows':diff,
        'nullNotes':sum(r['note'] is None for r in rows['bookings']),'booking105':next(r for r in rows['bookings'] if r['booking_id']==105),'totalPaid':sum(r['paid_twd'] for r in rows['bookings']),
        'current':next((r['name'] for r in w['queries'] if r['id']==w['currentQueryId']),None),
        'drafts':[{k:r[k] for k in ('name','note','sql')} for r in w['queries']]}
    if phase=='H':
        targets=[{'name':o['name'],'note':o['note'],'sql':o['currentSQL']} for o in q.values()]
        if stage=='11-after': targets.append({'name':'Notes — 回訪 105','note':'','sql':'SELECT note FROM bookings WHERE booking_id = 105;'})
        if stage.startswith('12-'): targets[1]['sql']=targets[1]['sql'].replace('ORDER BY booking_id;', 'ORDER BY booking_id DESC;')
        results['draftsExact']=results['drafts']==targets
        results['currentExact']=results['current']==q['B' if stage.startswith('12-') else 'A']['name']
        results['rosterView']=data(db,"SELECT type,name,sql FROM sqlite_master WHERE name='confirmed_roster'")
    elif stage in ('02-save','03-drafts','04-restored'):
        targets=[{'name':q['A']['name'],'note':q['A']['note'],'sql':q['A']['originalSQL' if stage=='02-save' else 'currentSQL']}]
        if stage!='02-save':targets.append({'name':q['B']['originalName' if stage=='03-drafts' else 'name'],'note':q['B']['note'],'sql':q['B']['currentSQL']})
        results['draftsExact']=results['drafts']==targets
        results['currentExact']=results['current']==q['B' if stage=='04-restored' else 'A']['name']
    db.close()
    return results
def inspect_sql(f):
    sql=f.read_text(encoding='utf-8-sig')
    r=data(expected,sql)
    return {'file':str(f.relative_to(root)),'text':sql,'exact':sql.rstrip('\n')==q['A']['currentSQL'],'executedOn':'workshop.sqlite read-only source copied to :memory: and updated via query C','rows':r,'rowsExact':r==exp['resultsAfter']['A']}
for d in sorted((root/'core').glob('*-*')):
    if not (d/'12-reexport').is_dir():continue
    parsed={}
    for f in sorted(d.glob('*/*')):
        if not f.is_file():continue
        k=f.parent.name
        parsed[k]=inspect_json(f, 'original' if k[:2]<'06' else 'H') if f.suffix=='.json' else inspect_sql(f)
    print(d.name,len(parsed),[(k,key) for k,res in parsed.items() for key,v in res.items() if v is False])
    output={'parsedUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sqlite':sqlite3.sqlite_version,'checks':parsed}
    (d/'parsed.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
expected.close()
source.close()
