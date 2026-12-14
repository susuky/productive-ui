import json,sys,base64,sqlite3
from pathlib import Path
def load(f):
    return json.loads(Path(f).read_text(encoding="utf8"))
def conn():
    db=sqlite3.connect(':memory:')
    db.row_factory=sqlite3.Row
    return db
def rows(db,q):
    return [dict(r) for r in db.execute(q)]
def snap(db):
    return {table:rows(db,'SELECT * FROM '+table) for table in ['people','workshops','bookings','confirmed_roster']}
def diff(a,b):
    return {key: {'actual':value,'expected':b[key]} for key,value in a.items() if value!=b[key]}
def small(q):
    return {k:q[k] for k in ['name','note','sql']}
q=load('../../judging/queries.json')
reference=load('../../judging/expected-H.json')
db=conn()
src=sqlite3.connect('file:../../fixtures/workshop.sqlite?mode=ro',uri=True)
src.backup(db);src.close()
original=snap(db)
origA=rows(db,q['A']['originalSQL'])
db.executescript(q['C']['currentSQL']);db.commit()
H=snap(db)
post={c:rows(db,q[c]['currentSQL']) for c in ['A','B']}
post['C']=rows(db,'SELECT booking_id, status, paid_twd, note FROM bookings WHERE booking_id=105')
def output(obj):
    print(json.dumps(obj,ensure_ascii=False,indent=2))
if len(sys.argv)==1:
    output({'original':original,'H':H,'resultsOriginalA':origA,'resultsAfter':post,'matchesProvided':original==reference['original'] and H==reference['H'] and origA==reference['resultsOriginalA'] and post==reference['resultsAfter'],'sqlite3':sqlite3.sqlite_version})
    sys.exit()
filename,stage=sys.argv[1:3]
if stage=='sql':
    query=Path(filename).read_text(encoding='utf-8-sig').removesuffix('\n')
    try:
        actual=rows(db,query)
    except sqlite3.Error as exc:
        actual={'error':str(exc)}
    output({'filename':filename,'sql':query,'sqlMatches':q['A']['currentSQL']==query,'result':actual,'rowsMatch':post['A']==actual})
    sys.exit()
ws=load(filename)
db2=conn()
db2.deserialize(base64.b64decode(ws['database']['base64']))
actual=snap(db2)
wanted=original if stage in ['orig','first','pair','undo','sw05','pre'] else H
drafts=[small(d) for d in ws['queries']]
if 'current' in ws:
    selected=drafts[ws['current']]['name']
else:
    id=ws.get('currentId',ws.get('currentQueryId'))
    selected=next((d['name'] for d in ws['queries'] if d['id']==id),None)
expect=[dict(name=a['name'],note=a['note'],sql=a['currentSQL']) for a in q.values()]
if stage=='first':
    expect=expect[:1]
    expect[0]['sql']=q['A']['originalSQL']
if stage in ['pair','undo']:
    expect=expect[:2]
    if stage=='pair':
        expect[1]['name']=q['B']['originalName']
if stage=='sw05':
    expect[2]['sql']='SELECT * FROM absent_review_probe;\nSELECT COUNT(*) AS workshop_count FROM workshops;'
if stage=='keyboard':
    expect.append({'sql':'SELECT note FROM bookings WHERE booking_id = 105;','name':'Notes — 回訪 (105)','note':''})
if stage=='touch':
    expect[1]['sql']=expect[1]['sql'].replace('ORDER BY booking_id;', 'ORDER BY booking_id DESC;')
sel=expect[1 if stage=='touch' else 0]['name']
diffs=diff(actual,wanted)
ob={'filename':filename,'stage':stage,'queries':drafts,'current':selected,'currentMatches':selected==sel,'draftsMatch':sorted(drafts,key=lambda d:d['name'])==sorted(expect,key=lambda d:d['name']),'databaseName':ws['database']['name'],'databaseMatches':not diffs,'counts':{t:len(a) for t,a in actual.items()},'totalPaid':sum(r['paid_twd'] for r in actual['bookings']),'booking105':next(r for r in actual['bookings'] if r['booking_id']==105),'schema':rows(db2,"SELECT name,type FROM sqlite_master WHERE type IN ('table','view') ORDER BY name")}
if diffs:
    ob['differences']=diffs
output(ob)

