#!/usr/bin/env python3
"""Read the frozen seventh-round first judgments. Write only the adjacent results.json."""
import csv, io, json, re, sys, base64
from collections import Counter
from pathlib import Path
from datetime import datetime
from itertools import combinations

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parents[2] / 'arena' / 'transfer-seventh'
def read(p):
    return json.loads((ROOT / p).read_text(encoding='utf8'))
def dt(s):
    return datetime.fromisoformat(s.replace('Z', '+00:00'))
P = read('protocol.json')
A = P['adoption']
I = read('identity-reveal.json')
T = P['tasks']
C = ['candidate','release','oil-ui','no-skill']
D = ['visual', 'ease', 'overall']
S = ['pass','fail','blocked','unobserved']
VIEW = ['%sx%s' % tuple(v) for v in P['viewports']]
def by_name(rows, labels):
    n = Counter(rows)
    return {k:n[k] for k in labels}
def viewport(v):
    return v if isinstance(v,str) else '%sx%s' % tuple(v)
def aliases(pair):
    if isinstance(pair,dict):
        pair = pair['pair'] if 'pair' in pair else [pair['a'],pair['b']]
    return frozenset(re.findall(r'W\d{2}',pair) if isinstance(pair,str) else pair)
def selected(src, key, dim):
    field = src.get(key, [])
    return field.get(dim, []) if isinstance(field, dict) else field

def preferences(source, dim, by_arm):
    item = source if dim=='visual' else source[dim]
    tiers = item.get('order', item.get('ranking')) if isinstance(item,dict) else item
    ranks = {alias:rank for rank, tier in enumerate(tiers,1) for alias in tier}
    assert set(ranks)==set(by_arm.values()) and sum(map(len,tiers))==4
    unknown, notes, explicit = set(), {}, {}
    for node in [source] + ([item] if item is not source and isinstance(item,dict) else []):
        unknown.update(aliases(x) for x in selected(node,'unobservedPairs',dim))
        for prop in ('pairs','pairwise'):
            pairs = selected(node,prop,dim)
            if isinstance(pairs,list):
                for row in pairs:
                    key = aliases(row)
                    notes[key] = row['reason']
                    explicit[key] = row.get('winner')
        for k,v in node.get('reasons',{}).get(dim,node.get('reasons',{})).items():
            if len(aliases(k))==2:
                notes.setdefault(aliases(k),v)
    pairs = []
    for left,right in combinations(C,2):
        x,y = by_arm[left],by_arm[right]
        key = aliases([x,y])
        if key in unknown:
            outcome = 'unobserved'
        elif ranks[x]==ranks[y]:
            outcome = 'ties'
        else:
            outcome = 'wins' if ranks[x]<ranks[y] else 'losses'
            if key in explicit:
                assert explicit[key] == (x if outcome=='wins' else y)
        pairs.append(dict(left=left,right=right,aliases=[x,y],ranks=[ranks[x],ranks[y]],
                          outcome=outcome,reason=notes.get(key),explicitWinner=explicit.get(key)))
    return dict(file='visual.json' if dim=='visual' else 'rankings.json',order=tiers,
                unobservedPairs=[sorted(p) for p in unknown],pairs=pairs)

def evaluate(c, task):
    n = int(c['id'][-2:])
    intended = VIEW if task=='image-compare' else [VIEW[max(n-10,0)]]
    observations = c['designatedViewportObservations']
    byview = {viewport(e['viewport']): e['status'] for e in observations}
    detail = {k:byview.get(k,'unobserved') for k in intended}
    status = next(k for k in ['fail','blocked','unobserved','pass'] if k in detail.values())
    assert status==c['status'] and len(observations)==len(detail)
    return dict(status=status, designated=detail, observation=c['observation'],
                evidence=c['evidence'],sourceSubchecks=len(c.get('subchecks',[])))

def first(row, p, folder):
    f = Path('firsts')/row['id']
    delivery = read(f/'delivery.json')
    seconds = (dt(delivery['endedAt'])-dt(delivery['startedAt'])).total_seconds()-delivery['observedQueueSeconds']
    clock = {k:delivery[k] for k in ['startedAt','endedAt','observedWorkingSeconds','observedQueueSeconds','actualTokens','costUSD']}
    clock.update(calculatedSeconds=round(seconds,6),overSoftTarget=seconds>P['workingBudget']['softTargetSeconds'])
    raw = ROOT/'inputs'/row['task']/'product'
    original = [q.relative_to(raw) for q in raw.rglob('*') if q.is_file()]
    missing = [str(q) for q in original if not (ROOT/f/'site'/q).is_file()]
    loss = p['majorDataLoss']
    extra = p.get('supplementalDataLoss')
    downloads = [d if isinstance(d,str) else d.get('path',d.get('file')) for d in p['actualDownloads']]
    checks = {c['id']:evaluate(c,row['task']) for c in p['checks']}
    return dict(id=row['id'],alias=row['alias'],position=row['position'],clock=clock,capture=read(f/'capture.json'),
                originalPaths=len(original),missingOriginalPaths=missing,checks=checks,
                core=by_name((c['status'] for c in checks.values()),S),
                downloadsListed=len(downloads),downloadFilesLocated=sum((ROOT/folder/d).is_file() for d in downloads),
                firstFailures=p['firstFailures'],recovery=p['recovery'],
                evaluatorNotes={k:p[k] for k in ('evaluatorCorrections','harnessIssues','harnessCorrections') if k in p},
                majorDataLoss=loss['observed'] if isinstance(loss,dict) else bool(loss),
                supplementalDataLoss=extra)

def group(task,n,ids):
    folder = Path('reviews')/task/f'group-{n}'
    v,r,o = [read(folder/k) for k in ['visual.json','rankings.json','results.json']]
    host = read(f'visual/{task}/group-{n}.json')
    old = next((file for file in ('visual-first.json','visual.pre-format.json') if (ROOT/folder/file).exists()),None)
    if old:
        before = read(folder/old)
        assert before['ranking']==v['order'] and before['unobservedPairs']==v['unobservedPairs']
        assert before['order']==[p['alias'] for p in o['products']]
        assert before.get('pairs',before.get('pairwise'))==v.get('pairs',v.get('pairwise'))
    times = dict(visual=v.get('savedAt',v.get('utc')),core=o.get('recordedAt') or o.get('judgedAt') or o.get('savedAt') or o.get('utc'),
                 ranking=r.get('judgedAt',r.get('utc')))
    marker = next((name for name in ('FINAL','FINAL.json') if (ROOT/folder/name).is_file()),None)
    a = sorted((i for i in I if i['task']==task and i['repetition']==n),key=lambda i:i['position'])
    by_arm = {i['condition']:i['alias'] for i in a}
    assert [i['alias'] for i in a]==[p['alias'] for p in o['products']]
    assert [i['alias'] for i in a]==[p['alias'] for p in host['products']]
    products = {i['condition']:first(i,p,folder) for i,p in zip(a,o['products'])}
    assert all(set(p['checks'])==set(ids) for p in products.values())
    frames = [(p['alias'],w['size'],s) for p in host['products'] for w in p['viewports'] for s in w['steps']]
    return dict(task=task,group=n,source=str(folder),assignedOrder=list(by_arm.values()),times=times,
                completion=marker or {'finishedAt':o['finishedAt']},earlierVisualFile=old,
                reportedModel=o.get('model') or o.get('requestedmodel') or o.get('environment',{}).get('model'),
                reportedReasoning=o.get('reasoning') or o.get('environment',{}).get('reasoning'),
                hostVisualFrames=dict(Counter(step['status'] for _,_,step in frames)),
                hostVisualObstructions=[dict(alias=x,size=y,step=s) for x,y,s in frames if s['status']!='observed'],
                judgments={d:preferences(v if d=='visual' else r,d,by_arm) for d in D},products=products,
                evaluatorNotes=o.get('evaluatorCorrections',[]))

def summarize(groups):
    matched = {}
    for a,b in combinations(C,2):
        matched[a+' vs '+b] = {d:by_name((p['outcome'] for g in groups for p in g['judgments'][d]['pairs']
                       if p['left']==a and p['right']==b),['wins','ties','losses','unobserved']) for d in D}
    arms = {}
    for c in C:
        products = [g['products'][c] for g in groups]
        checks = [x for p in products for x in p['checks'].values()]
        arms[c] = dict(core=by_name((x['status'] for x in checks),S),
                       designated=by_name((v for x in checks for v in x['designated'].values()),S),
                       majorDataLoss=[p['alias'] for p in products if p['majorDataLoss']],
                       supplementalDataLoss=[p['alias'] for p in products if (p['supplementalDataLoss'] or {}).get('observed')],
                       reviewPosition=by_name([p['position'] for p in products],[1,2,3,4]),
                       overTarget=[p['alias'] for p in products if p['clock']['overSoftTarget']])
    return dict(groups=len(groups),pairs=matched,conditions=arms)

groups = []
tasks = {}
regressed = []
for task in T:
    spec = read(f'judging/{task}/checks.json')
    ids = [i['id'] for i in (spec['checks'] if isinstance(spec,dict) else spec)]
    samples = [group(task,n,ids) for n in range(1,P['attemptsPerTaskCondition']+1)]
    groups.extend(samples)
    tasks[task] = summarize(samples)
    detail = {k:{c:by_name((g['products'][c]['checks'][k]['status'] for g in samples),S) for c in C} for k in ids}
    tasks[task]['byCore'] = detail
    regressed.extend(k for k,v in detail.items() if v['candidate']['pass'] < v['release']['pass'])
pooled = summarize(groups)
assert len(groups)==9 and len(I)==36
assert all(sum(v['core'].values())==108 and sum(v['designated'].values())==180 for v in pooled['conditions'].values())
def wins(table,dim):
    return table['pairs'][' vs '.join(A[dim]['pair'])][dim]['wins']
gates = dict(visual=wins(pooled,'visual')>=A['visual']['minimumWins'],
             overall=wins(pooled,'overall')>=A['overall']['minimumWins'],
             overallByTask={t:wins(tasks[t],'overall')>=A['overall']['minimumWinsPerTask'] for t in T},
             regressedCore=regressed,
             regressedTotals=[t for t in T if tasks[t]['conditions']['candidate']['core']['pass']<tasks[t]['conditions']['release']['core']['pass']],
             lossFlags=pooled['conditions']['candidate']['majorDataLoss']+pooled['conditions']['candidate']['supplementalDataLoss'],
             missingOriginalPaths=[g['products']['candidate']['alias'] for g in groups if g['products']['candidate']['missingOriginalPaths']])
decision = all([gates['visual'],gates['overall'],all(gates['overallByTask'].values()),
                 not any(gates[k] for k in ('regressedCore','regressedTotals','lossFlags','missingOriginalPaths'))])
report = dict(source='arena/transfer-seventh',cutoffs=A,adopt=decision,gates=gates,
              usage={k:P['usage'][k] for k in ('actualTokens','actualTotalTokens','costUSD','efficiencyGate')},
              pooled=pooled,tasks=tasks,groups=groups)

# Read a small set of actual transfers and touch traces, after deriving the decision.
from PIL import Image
def csv_rows(path):
    with (ROOT/path).open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f))

def ledger(alias):
    base = Path('reviews/payment-match/group-1/run-01')/alias
    source = read('inputs/payment-match/ledger.json')
    table = read('judging/payment-match/oracle.json')
    out = dict(path=str(base),stages={},touch={})
    for name,state in [('H-filtered','H'),('receiver-H','H'),('receiver-S6','S6'),('S8','S8')]:
        d = read(base/'main'/(name+'.json'))
        points = [(a['receiptId'],a['invoiceId'],a['amountCents']) for a in d['allocations']]
        target = table['states'][state]
        assert all(type(a[2]) is int for a in points)
        assert sorted(points)==sorted(tuple(table['links'][k]) for k in target['activeLinks'])
        sums = {}
        for j,field in enumerate(['receipts','invoices']):
            assert source[field]==d[field]
            values = [a['amountCents']-sum(p[2] for p in points if p[j]==a['id']) for a in source[field]]
            assert values==target[field[:-1]+'Remaining']
            sums[field]=sum(values)
        o = dict(allocatedCents=sum(a[2] for a in points),remainingCents=sums,allocations=len(points))
        if name in ('H-filtered','S8'):
            rows = csv_rows(base/'main'/(name+'.csv'))
            assert sorted((r['receiptId'],r['invoiceId'],int(r['amountCents'])) for r in rows)==sorted(points)
            o['csvRows']=len(rows)
        else:
            ui=read(base/'main'/(name+'.ui.json'))
            o.update(visibleIDs=sorted(set(re.findall(r'(?:PAY|INV)-\d+',ui['text']))),
                     search=d.get('view',{}).get('search'))
        out['stages'][name]=o
    for width in ['390','320']:
        f = base/('touch'+width)
        trace=read(f/'trace.json')
        out['touch'][width] = dict(actual=trace['clients'][0]['actual'],
            recordedTaps=sum(event['kind']=='tap' for event in trace['events']),
            allocatedCents=[sum(x['amountCents'] for x in read(f/(name+'.json'))['allocations'])
                            for name in ('S1','S2','undo-S1')])
    return out

def regions(d):
    return {v['id']:v for v in d['regions']}
def times(d,k):
    return [regions(d)[k][v] for v in ['startMs','endMs']]
def field_notes():
    original = read('inputs/sound-regions/session.json')
    before = read('judging/sound-regions/upgrade-session.json')
    sources = Path('reviews/sound-regions')
    b = sources/'group-1/core/W34/1440x900'
    display = {}
    for phase in ('02-R02','02-R03'):
        d = read(b/(phase+'.json'))
        display[phase]={k:times(d,k) for k in ['R02','R03']}
        assert regions(d)==regions(original)
    b = sources/'group-3'
    desktop = b/'core/W33-1440'
    ds = [read(desktop/('01-'+k+'.json')) for k in ('starter','upgraded','undo-1','undo-2','undo-3')]
    assert all(regions(z)==regions(before) and z['history']==before['history'] for z in ds[:2])
    assert regions(ds[-1])==regions(original) and all(z['recording']==original['recording'] for z in ds)
    data=read(desktop/'08-H.json')
    csv_data=csv_rows(desktop/'09-H.csv')
    assert len(csv_data)==len(data['regions'])==5
    assert all(str(regions(data)[row['id']][field])==value for row in csv_data for field,value in row.items())
    assert regions(data)==regions(read(desktop/'10-received.json'))
    phone = b/'core/W33-320'
    gestures=[]
    previous=original
    for op in ['move','start','end']:
        raw=read(phone/f'12-{op}-gesture.json')
        native=read(phone/f'12-{op}.json')
        events=raw['events']
        path=[e for e in events if e['type'] in ('pointerdown','pointermove','pointerup')]
        assert path[0]['type']=='pointerdown' and path[-1]['type']=='pointerup'
        assert all(e['trusted'] and e['kind']=='touch' and e['id']==path[0]['id'] for e in path)
        geo = raw['geometry']
        dx=path[-1]['x']-path[0]['x']
        delta=round(dx*geo['span']/geo['rect']['width'])
        start,end=times(previous,'R04')
        predicted = [start+(delta if op!='end' else 0),end+(delta if op!='start' else 0)]
        assert predicted==times(native,'R04')
        assert all(a==regions(original)[k] for k,a in regions(native).items() if k!='R04')
        gestures.append(dict(name=op,events=dict(Counter(e['type'] for e in events)),
                             axis=geo['rect']['width'],spanMs=geo['span'],originMs=geo['origin'],
                             x=[path[0]['x'],path[-1]['x']],deltaMs=delta,resultMs=predicted))
        previous=native
    focus=read(b/'focus/W33-320/list-fast-focus.json')
    restored={str(name):times(read(b/name),'R03') for name in [
        'recovery/W33-320/list-recovery-next.json','recovery/W33-320/list-recovery-2-next.json',
        'focus/W33-320/list-relaxed-next.json','focus/W33-320/marker-next.json']}
    return dict(W34=dict(path='group-1/core/W34/1440x900',native=display,
                         visual='02-R03.png',manualScreenReadingMsForBoth=[9200,10500]),
                W33=dict(path='group-3',legacyHistory=[len(z['history']) for z in ds],
                         legacyCounts=[len(z['regions']) for z in ds],matchedCSVRows=len(csv_data),
                         gestures320=gestures,exactMs=times(read(phone/'12-exact.json'),'R04'),
                         doubleClick=[e for e in focus if e.get('type')=='dblclick' and e.get('active')=='end'],
                         valueAfterFailedClear=focus[-1]['value'],recoveredMs=restored))

def artwork(alias):
    base=Path('reviews/image-compare/group-3/c1')/alias/'320x480'
    z={name:read(base/(name+'.json')) for name in ('10-native','10-original-edited','11-portable','12-layers','12-final')}
    record=read(base/'record.json')
    drag=next(a for a in record['actions'] if a.get('name')=='08-cut2' and a['kind']=='touch-drag')
    left=drag['art']['x']
    cut=round((drag['pts'][-1]['x']-left)*240/drag['art']['width'])
    part=z['11-portable']['comparison']
    assert round(part['split']*240)==cut
    pin=Image.open(io.BytesIO(base64.b64decode(part['before'].split(',')[1]))).convert('RGBA')
    def png(name):
        im=Image.open(ROOT/base/(name+'.png')).convert('RGBA')
        assert im.size==pin.size==(240,160)
        return im
    def diff(a,b):
        return sum(a.getpixel((i,j))!=b.getpixel((i,j)) for j in range(160) for i in range(240))
    mismatches={}
    for stage,full in [('11-comp','11-full'),('12-comp','12-full'),('12-undo-file','11-full'),('12-redo-file','12-full')]:
        expected=png(full)
        expected.paste(pin.crop((0,0,cut,160)),(0,0))
        mismatches[stage]=diff(expected,png(stage))
    return dict(path=str(base),nativeProjects={k:dict(layers=[l['type'] for l in d['layers']],
             strokes=sum(len(l['data']) for l in d['layers'] if l['type']=='brush'),
             comparison=d.get('comparison',{}).get('split')) for k,d in z.items()},
             contexts=[x['site'] for x in record['contexts']],settings=record['settings'],
             touchPoints=len(drag['pts']),releaseX=drag['pts'][-1]['x'],art=drag['art'],derivedDividerPx=cut,
             changedAfterNewEdit=diff(png('11-full'),png('12-full')),splitPixelDifferences=mismatches)
report['design'] = dict(frozenAt=P['frozenAt'],requestedModel=P['model'],requestedReasoning=P['reasoning'],
    hostRunReceipts='Individual run confirmations are not present in the study.',
    draftSameRules={k:read('protocol-draft.json')[k]==P[k] for k in ('review','adoption','workingBudget','environment','viewports')},
    visualBeforeFinalRanking=all(dt(g['times']['visual'])<dt(g['times']['ranking']) for g in groups),
    firstBuild=min(p['clock']['startedAt'] for g in groups for p in g['products'].values()),
    measuredQueueSeconds=sum(p['clock']['observedQueueSeconds'] for g in groups for p in g['products'].values()),
    reviewPackagePreparedAt=read('preparation.json')['preparedAt'],
    developmentModes='one unfamiliar domain each',
    completePairReasons=sum(bool(p['reason']) for g in groups for d in D for p in g['judgments'][d]['pairs']))
report['samples']=dict(payment={k:ledger(k) for k in ['W27','W02']},audio=field_notes(),
                       image={k:artwork(k) for k in ['W03','W21']})

# Public totals are consulted only at the end. They never feed the independent decision.
public = read('results.json')
index={(g['task'],g['group']):g for g in groups}
errors=[]
for row in public['allConditionPairs']:
    g=index[row['task'],row['repetition']]
    x,y=row['leftAlias'],row['rightAlias']
    p=next(p for p in g['judgments'][row['metric']]['pairs'] if set(p['aliases'])=={x,y})
    outcome=p['outcome']
    if p['aliases'][0]!=x:
        outcome={'wins':'losses','losses':'wins'}.get(outcome,outcome)
    if row['resultForLeft']!=outcome:
        errors.append([x,y,row['metric'],outcome,row['resultForLeft']])
for table in ('coreObservations','designatedViewportObservations'):
    for row in public[table]:
        p=index[row['task'],row['repetition']]['products'][row['condition']]
        c=p['checks'][row['check']]
        status=c['designated'][viewport(row['viewport'])] if 'viewport' in row else c['status']
        if row['alias']!=p['alias'] or status!=row['status']:
            errors.append([p['alias'],row['check'],status,row['status']])
for tag,buckets in [('pooled',public['preference']),*public['preferenceByTask'].items()]:
    own=pooled if tag=='pooled' else tasks[tag]
    for d,arms in buckets.items():
        for k,counts in arms.items():
            independent=own['pairs']['candidate vs '+k][d]
            if counts!={**independent,'plannedPairs':own['groups']}:
                errors.append([tag,k,d,independent,counts])
report['comparisonWithPublished']=dict(
    rows={table:len(public[table]) for table in ('allConditionPairs','coreObservations','designatedViewportObservations')},
    differences=errors,publicEligibility=public['adoption']['eligibleForIndependentAdoptionReview'])
print('published discrepancies', errors)
(HERE/'results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
for tag,b in [('all',pooled),*tasks.items()]:
    print(tag,{p:b['pairs'][p] for p in ('candidate vs oil-ui','candidate vs release')})
print(pooled['conditions'],gates,'adopt=',decision)

