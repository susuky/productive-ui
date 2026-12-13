"""Independent matched comparisons. Execute against protocol, raw ballots and statuses only."""
from pathlib import Path
from collections import Counter
import json,sys,itertools
from datetime import datetime,timezone
here=Path(__file__).resolve().parent
read=lambda p:json.loads(Path(p).read_text())
protocol=read('protocol.json')
gates=protocol['adoption']
tasks=protocol['tasks']
conditions=protocol['conditions']
metrics=['visual','ease','overall']
def pairing(order,a,b):
    i,j=[next(n for n,x in enumerate(order) if v in x) for v in [a,b]]
    return 'W' if i<j else 'T' if i==j else 'L'
def ballots(p):
    first=read(p/'first-judgments.json')['groups'][0]
    visual=read(p/'visual-first.json')['visualOrder']
    assert first['visualOrder']==visual
    orders={m:first[m+'Order'] for m in metrics}
    statuses={k:[v['status'] for v in r['checks']] for k,r in read(p/'functions.json')['products'].items()}
    contests={a+'/'+b:{m:pairing(order,a,b) for m,order in orders.items()} for a,b in itertools.combinations(sorted(statuses),2)}
    return dict(task=p.parent.name,repetition=int(p.name[-1]),orders=orders,statuses=statuses,pairs=contests)
def persist(file,data):
    (here/file).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
if sys.argv[1]=='anonymous':
    selected=[ballots(Path(path)) for path in sys.argv[2:]]
    persist('anonymous-'+str(len(selected))+'.json',selected)
    print('Panels',len(selected),'products',sum(len(r['statuses']) for r in selected),'tests',Counter(v for r in selected for x in r['statuses'].values() for v in x))
    for r in selected:
        print(r['task'],r['repetition'],{k:sum(x[k]=='T' for x in r['pairs'].values()) for k in metrics})
    sys.exit()
assert sys.argv[1]=='unseal'
anonymous=read(here/'anonymous-9.json')
mapping=read('identity-reveal.json')
assert len(mapping)==protocol['plannedSubmissions']==36
byAlias={row['alias']:row for row in mapping}
assert len(byAlias)==len(mapping)
sequence=[];allchecks={k:{} for k in tasks}
for g in anonymous:
    t,n=g['task'],g['repetition']
    entries={row['condition']:row['alias'] for row in mapping if row['task']==t and row['repetition']==n}
    assert set(entries)==set(conditions) and set(entries.values())==set(g['statuses'])
    pairs={a+'/'+b:{m:pairing(order,entries[a],entries[b]) for m,order in g['orders'].items()} for a,b in itertools.permutations(conditions,2)}
    for condition,alias in entries.items():
        allchecks[t].setdefault(condition,[]).append(g['statuses'][alias])
    sequence.append(dict(task=t,repetition=n,aliases=entries,pairs=pairs))
def wtl(scope,key,m):
    actual=[g['pairs'][key][m] for g in sequence if scope=='pooled' or g['task']==scope]
    return {state:actual.count(code) for state,code in zip(['wins','ties','losses'],'WTL')}
pairCounts={t:{key:{m:wtl(t,key,m) for m in metrics} for key in sequence[0]['pairs']} for t in tasks+['pooled']}
counts={}
for task in tasks:
    counts[task]={}
    for c in conditions:
        rows=allchecks[task][c]
        assert len(rows)==3 and all(len(x)==12 for x in rows)
        columns=list(zip(*rows))
        byTest={k:[x.count(k) for x in columns] for k in ('passed','failed','blocked')}
        counts[task][c]=dict(totals={k:sum(row) for k,row in byTest.items()},byCheck=byTest)
failures=[]
for g in anonymous:
    for alias,statuses in g['statuses'].items():
        for i,s in enumerate(statuses,1):
            if s!='passed':failures.append(dict(task=g['task'],repetition=g['repetition'],condition=byAlias[alias]['condition'],alias=alias,number=i,status=s))
def result(gate):
    pair='/'.join(gates[gate]['pair'])
    byTask={t:pairCounts[t][pair][gate] for t in tasks}
    pooled=pairCounts['pooled'][pair][gate]
    ok=pooled['wins']>=gates[gate]['minimumWins'] and all(vals['wins']>=gates[gate].get('minimumWinsPerTask',0) for vals in byTask.values())
    return dict(pair=pair,passThreshold=gates[gate]['minimumWins'],byTask=byTask,pooled=pooled,passed=ok)
core={}
for t,data in counts.items():
    c=data['candidate'];r=data['release']
    lower=[i for i,(a,b) in enumerate(zip(c['byCheck']['passed'],r['byCheck']['passed']),1) if a<b]
    core[t]=dict(candidate=c['totals']['passed'],release=r['totals']['passed'],lowerChecks=lower)
report=dict(countedAt=datetime.now(timezone.utc).isoformat(),visual=result('visual'),overall=result('overall'),core=core,nonPasses=failures,checks=counts,pairs=pairCounts,groups=sequence)
persist('independent-counts.json',report)
print(json.dumps({k:report[k] for k in ('visual','overall','core','nonPasses')},ensure_ascii=False,indent=2))
