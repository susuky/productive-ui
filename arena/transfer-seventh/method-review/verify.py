"""Run in method-review after the two independent UI replays."""
from recompute import *
from copy import deepcopy
def get(path):return json.loads(Path(path).read_text())
def dump(path,x):Path(path).write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
def eq(a,b):
    if a!=b: raise AssertionError((a,b))
proto=get('../protocol-draft.json')
p=read('root-checks/payment-match/oracle.json')
q=read('root-checks/sound-regions/oracle.json')
def status(m,v):return dict(untouched=sum(v[k]==m[k] for k in m),partial=sum(0<v[k]<m[k] for k in m),full=sum(v[k]==0 for k in m))
sequence=[pair(902,2402,12345),pair(902,2403,5155),pair(903,2402,5155),pair(903,2403,14845),pair(905,2403,6000),pair(904,2404,33875),pair(906,2405,4321),'Undo',pair(906,2405,12500),'Undo',pair(901,2401,45000),pair(906,2405,12500)]
history='S1 S2 S3 S4 S5 S6 M S6 H S6 S7 S8'.split()
S0=dict(receipts=rs,invoices=is_,allocated=0,unapplied=sum(rs.values()),due=sum(is_.values()),rows=[])
calc={'S0':S0,**dict(zip(history,ledger(sequence))),'K':ledger([pair(904,2404,6666)])[0]}
eq(sum(rs.values()),p['receiptTotal']);eq(sum(is_.values()),p['invoiceTotal'])
eq(list(rs),p['receiptOrder']);eq(list(is_),p['invoiceOrder'])
eq(p['historyPath'],'S0 S1 S2 S3 S4 S5 S6 M M S6 H H S6 S7 S8'.split())
eq(p['phonePath'],['S0','S1','S2','S1']);eq(p['keyboardPath'],['S0','K','S0'])
def compare(key,v):
    t=p['states'][key]
    eq([tuple(p['links'][n]) for n in t['activeLinks']],v['rows']);eq(t['allocated'],v['allocated'])
    eq(t['receiptRemaining'],list(v['receipts'].values()));eq(t['invoiceRemaining'],list(v['invoices'].values()))
    eq(t['available'],v['unapplied']);eq(t['owed'],v['due'])
    eq(t['receiptCount'],status(rs,v['receipts']));eq(t['invoiceCount'],status(is_,v['invoices']))
for k,v in calc.items():compare(k,v)
for k,v in zip(history,ledger(sequence)):compare(k,v)
for k,v in zip(['S1','S2','S1'],ledger(sequence[:2]+['Undo'])):compare(k,v)
compare('S0',ledger([pair(904,2404,6666),'Undo'])[-1])
eq(p['rejectedAtS1'],[list(pair(902,2403,5156))])
eq(p['rejectedAtS2'],[list(pair(903,2402,5156))]+[list(pair(903,2403,n)) for n in [0,-100,None]])
for k in ('S1','S2'):
    for x in p['rejectedAt'+k]:
        r=ledger(sequence[:int(k[-1])]+[tuple(x)])[-1];eq(r['state'],'rejected');compare(k,r)
assert calc['S1']['receipts']['PAY-902']==5155<5156<calc['S1']['invoices']['INV-2403']
assert calc['S2']['invoices']['INV-2402']==5155<5156<calc['S2']['receipts']['PAY-903']
dump('payment-match/recalculated.json',calc)
def times(a):return {r['id']:[r['startMs'],r['endMs'],r['endMs']-r['startMs']] for r in a['regions']}
eq(times(s),q['sample']);eq(q['durationMs'],frames*1000//rate)
eq([round(v/32768,6) for v in peak],wf['peaks'])
eq(q['expectedMetadata'],{k:s[k] for k in s if k not in ('regions','history')})
eq(q['previewR03'],times(s)['R03']);eq(q['seekR02Ms'],times(s)['R02'][0])
def timed(a,b):return [a,b,b-a]
x,y,_=times(s)['R04']
for key,ds,de in [('idealBody',-7000,-7000),('idealStart',-1500,0),('idealEnd',0,1200)]:
    x+=ds;y+=de;eq(q['gesture'][key],timed(x,y))
eq(q['exactR04'],timed(5073,10041));eq(q['addedRail'],timed(11231,12367))
assert all(not 0<=a<b<=20000 for a,b in q['invalidR04'])
H=deepcopy(s);H['regions'][0].update(startMs=1237,endMs=3429,note='Opening take.')
after=deepcopy(H);H['regions'][2].update(note='East, "double"\nÉva & Zoë — take 2.')
cont=deepcopy(after);cont['regions'][1].update(startMs=4153,endMs=6254)
eq(times(H),q['rangesAtH']);eq(times(cont),q['rangesAfterContinuation'])
for key,v in [('H',H),('afterUndo',after),('continued',cont)]:eq(v['regions'],q[key])
U=read('root-baseline/1440x900/upgrade-session.json');eq(times(U),q['U'])
def undo(t):
    item=deepcopy(t);e=item['history'].pop();rows=item['regions']
    if e['type']=='add':rows.remove(e['after'])
    elif e['type']=='delete':rows.insert(e['index'],e['before'])
    elif e['type']=='edit':rows[rows.index(e['after'])]=e['before']
    else:raise AssertionError(e)
    return item
def rolled(v):
    while v['history']:v=undo(v)
    return v
def pixels(f):
    i=Image.open(f);eq(i.format,'PNG');eq(i.size,(W,H0))
    return list(i.convert('RGBA').get_flattened_data())
def dif(a,b):return sum(x!=y for x,y in zip(a,b))
W,H0=im.size
orig=pixels(base/'mature/fixtures/harbor.png')
summary={}
for w,h in proto['viewports']:
    a=Path('sound-regions')/str(w);b=Path('image-compare')/str(w);doc={}
    for d in [a,b]:
        report=get(d/'audit.json');eq(report['outcome'],'pass');eq(report['errors'],[])
        eq([u['view']['inner'] for u in report['documents']],[[w,h]]*3)
        assert all(u['view']['scale']==1 and u['view']['secure'] and bool(u['view']['touch'])==(w<500) for u in report['documents'])
        doc[d.parts[0]]={'file':str(d/'audit.json'),'inputs':{e:sum(o['inputs'][e] for o in report['documents']) for e in report['documents'][0]['inputs']}}
        if d==a:
            observed=next(x for x in report['actions'] if x['label']=='native playback');doc[d.parts[0]]['native']=observed
    for f in (base/'root-baseline'/f'{w}x{h}').glob('*-session.json'):
        eq(rolled(get(f)),s)
    eq(get(a/'upgraded.json'),U)
    before=U
    for idx in (1,2,3):
        before=undo(before);eq(get(a/f'undo{idx}.json'),before)
    eq(before,s)
    eq(get(a/'invalid.json'),get(a/'precise.json'));eq(times(get(a/'precise.json'))['R04'],q['exactR04'])
    eq(get(a/'H.json'),get(a/'imported.json'));eq(undo(get(a/'imported.json')),get(a/'after-undo.json'))
    for name,v in [('H',H),('after-undo',after),('continued',cont)]:
        t=get(a/(name+'.json'));eq(rolled(t),s)
        for k in v:
            if k!='history':eq(t[k],v[k])
    png={n:pixels(b/(n+'.png')) for n in ('sender','received','hidden','continued')}
    eq(png['received'],png['sender']);eq(png['hidden'],orig)
    paint=doc['image-compare']
    paint['pixelDifferences']={'reopenedVsSender':dif(png['received'],png['sender']),'hiddenVsOriginal':dif(png['hidden'],orig),'twoStrokesVsOriginal':dif(png['sender'],orig),'continuedVsReopened':dif(png['continued'],png['received'])}
    assert paint['pixelDifferences']['twoStrokesVsOriginal']>0 and paint['pixelDifferences']['continuedVsReopened']>0
    for n,num in [('sender',2),('continued',3)]:
        proj=get(b/(n+'.json'));eq([proj['info']['width'],proj['info']['height']],[240,160])
        eq([z['type'] for z in proj['layers']],['image']+['brush']*(num-1));assert all(z['visible'] for z in proj['layers'])
        paint[n+'StrokesPerBrush']=[len(z['data']) for z in proj['layers'] if z['type']=='brush']
    if w<500:
        paths=[];p0=None
        for event in report['events']:
            if event['event']=='touchstart':
                assert p0 is None;p0=[event]
            elif event['event']=='touchmove':
                assert p0 is not None;p0.append(event)
            elif event['event']=='touchend':
                assert p0 is not None;p0.append(event)
                assert all(x['trusted'] and x['finger']==p0[0]['finger'] for x in p0)
                if len(p0)>2:paths.append(len(p0)-2)
                p0=None
        eq(p0,None);eq(len(paths),3);assert all(i>1 for i in paths);paint['trustedMovesPerStroke']=paths
    priorDir=base/'mature/evidence'/str(w)
    saved,changed=pixels(priorDir/'native.png'),pixels(priorDir/'continued-export.png')
    assert dif(saved,orig)>0 and dif(changed,saved)>0
    eq([a['type'] for a in get(priorDir/'native.json')['layers']],['image','brush'])
    baselineReport=get(priorDir/'actions.json');eq(baselineReport['outcome'],'pass');eq(baselineReport['errors'],[])
    summary[f'{w}x{h}']=doc
keyboard=get('sound-regions/1440/keyboard.json');eq(keyboard['outcome'],'pass');eq(keyboard['pointers'],0)
checks=[read('root-checks/payment-match/checks.json'),read('root-checks/sound-regions/checks.json'),read('mature/checks.json')['checks']]
for t,pre in zip(checks,['PM','SR','M']):eq([n['id'] for n in t],[f'{pre}{i:02d}' for i in range(1,13)])
eq(len(proto['tasks'])*len(proto['conditions'])*proto['attemptsPerTaskCondition'],36)
eq(sum(len(c) for c in checks)*4*3,432)
report={'scope':'Original inputs, pre-build methodology and native upstream replays only','upstreamReplays':summary,'originalKeyboard':keyboard,'oracleChecks':{'paymentStates':len(calc),'paymentRejections':len(p['rejectedAtS1'])+len(p['rejectedAtS2']),'amountsCents':{'received':sum(rs.values()),'invoiced':sum(is_.values()),'unallocatedAtS8':calc['S8']['unapplied']},'nativeUpgradeHistory':['edit R03','add R06','delete R04'],'waveformPeaksMatched':len(peak),'pngPixelsPerFile':len(orig),'integerTimesMatched':True},'design':{'firstSubmissions':36,'taskRepGroups':9,'coreDecisions':432,'sizeSpecificObservations':(12+12+36)*4*3,'blindVisualStatesPerSizePerProduct':5},'actualTokens':None,'costUSD':None,'efficiencyGoal':'unmet','upstreamOutcome':'pass'}
dump('recomputed-results.json',report)
print('all independent comparisons passed')
