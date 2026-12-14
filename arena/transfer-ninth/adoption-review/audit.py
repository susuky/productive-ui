"""以原判及固定規則獨立重建本輪運算。從 adoption-review 外的封存來源讀取，輸出留在此處。"""
from pathlib import Path
from itertools import combinations,product
from collections import Counter,defaultdict
from datetime import datetime,timezone
from statistics import median
import json,os,re
out=Path(__file__).resolve().parent
root=out.parent
os.chdir(root)
def read(p):
    return json.loads(Path(p).read_text())
def save(name,value):
    (out/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def time(v):
    return datetime.fromisoformat(v.strip().splitlines()[0].replace(',','.').replace('Z','+00:00'))
def utc(f):
    return datetime.fromtimestamp(Path(f).stat().st_mtime,timezone.utc).isoformat()
def status(x):
    return {'passed':'pass','failed':'fail'}.get(x,x)
pr=read('protocol.json')
rows=read('identity-reveal.json')
published=read('results.json')
arms=pr['conditions']
tasks=pr['tasks']
sizes=pr['viewports']
aliases={r['alias']:r for r in rows}
groups={(t,n):sorted([r for r in rows if (r['task'],r['repetition'])==(t,n)],key=lambda r:r['position']) for t,n in product(tasks,range(1,4))}
assert len(rows)==len(aliases)==len({r['id']for r in rows})==36
assert all([r['position']for r in g]==[1,2,3,4] and set(r['condition']for r in g)==set(arms) for g in groups.values())
different=defaultdict(list)
trace=[]
null_fields=['actualModel','actualReasoning','actualTokens','costUSD']
timeline=[]
def compare(area,key,a,b):
    if a!=b:different[area].append(dict(key=key,computed=a,reported=b))
def receipts(data,name):
    for k in null_fields:
        if data.get(k,'missing')!=None:different['receipt'].append([name,k,data.get(k,'missing')])
for r in rows:
    id=r['id'];al=r['alias'];first=Path('firsts')/id
    df=first/'delivery.json';d=read(df);capt=read(first/'capture.json')
    assert (first/'site/index.html').is_file() and capt['status']=='delivered'
    req=read(f'dispatch/{id}/dispatch-request.json')
    ack=read(f'dispatch/{id}/dispatch-acknowledgement.json')
    for name,o in (('delivery',d),('request',req),('ack',ack)):receipts(o,id+'/'+name)
    assert req['task_name']==f'ninth_build_{id}' and ack['task_name'].endswith('/'+req['task_name']) and f'/runs/{id}' in req['message']
    assert req['model']==ack['requestedModel']==pr['model'] and req['reasoning_effort']==ack['requestedReasoning']==pr['reasoning'] and req['fork_turns']==ack['fork_turns']=='none'
    start=d['startedAt'];end=d['endedAt']
    elapsed=(time(end)-time(start)).total_seconds();queue=d['observedQueueSeconds'];work=d['observedWorkingSeconds']
    delta=round(work+queue-elapsed,6)
    if delta:different['reportedWorkingMinusElapsedLessQueue'].append([id,delta])
    assert time(req['recordedAt'])<=time(start)<=time(end)<=time(capt['preservedAt'])
    timings={'id':id,'startedAt':start,'endedAt':end,'elapsedSeconds':elapsed,'workingSeconds':work,'observedQueueSeconds':queue,'actualTokens':None,'costUSD':None,'source':str(df)}
    compare('timing',id,timings,next(a for a in published['timing'] if a['id']==id))
    timeline.append({**r,**timings,'requestPrepared':req['recordedAt'],'dispatchAcknowledgement':ack['recordedAt'],'ackMinusFirstReadSec':round((time(ack['recordedAt'])-time(start)).total_seconds(),6),'deliveryFileUTC':utc(df),'preservedAt':capt['preservedAt'],'workingMinusElapsedLessQueue':delta,'over900Working':work>900,'over900Elapsed':elapsed>900,'interventions':d.get('interventions',[]),'interruptions':d.get('interruptions',[])})
timeline.sort(key=lambda v:time(v['startedAt']))
startorder=[v['id']for v in timeline]
ackorder=[v['id']for v in sorted(timeline,key=lambda v:time(v['dispatchAcknowledgement']))]
def precedence(key,sequence):
    val={}
    for a,b in combinations(arms,2):
        counts={}
        for t in tasks:
            counts[t]=sum(sequence.index(next(r['id'] for r in groups[t,i] if r['condition']==a))<sequence.index(next(r['id'] for r in groups[t,i] if r['condition']==b)) for i in range(1,4))
        val[a+' before '+b]={**counts,'all':sum(counts.values())}
    return val
waveorder=[r['id']for r in sorted(rows,key=lambda a:(a['wave'],a['id']))]
revieworder=[r['id']for g in groups.values()for r in g]
clocks={'ackOrder':ackorder,'readOrder':startorder,'waveOrder':waveorder,'readWaves':[next(r['wave']for r in rows if r['id']==i)for i in startorder],'dispatchVsFirstReadOrder':ackorder==startorder,'precedence':{name:precedence(name,seq)for name,seq in [('plannedBuild',waveorder),('ack',ackorder),('buildRead',startorder),('review',revieworder)]},'over900Seconds':{field:[r['id']for r in timeline if r[field]]for field in ['over900Working','over900Elapsed']},'observedQueueSeconds':{r['id']:r['observedQueueSeconds']for r in timeline if r['observedQueueSeconds']},'perConditionMedian':{a:{k:median([r[k]for r in timeline if r['condition']==a]) for k in ['workingSeconds','elapsedSeconds']}for a in arms},'builders':timeline}
save('timing.json',clocks)
ledger={};pairs={};candpairs={};allcores={};allobs={};firsts={};vcounts=Counter();nrefs=Counter();missing=set();losses=[]
normalized=lambda s:tuple(int(i) for i in s.split('x')) if isinstance(s,str) else tuple(s)
data_keys=defaultdict(Counter)
def observation(c,base,folder,viewport=None):
    v=dict(**base,status=status(c['status']),observation=c.get('observation',''),evidence=c.get('evidence',[]),source=str(folder/'results.json'))
    if viewport:v['viewport']=list(viewport)
    kind='size'if viewport else 'core'
    for k in set(c)-{'id','viewport','status','observation','evidence','designatedViewportObservations'}:
        data_keys[kind][k]+=1
        if k in ('firstAttempt','corrections','recovery','firstFailure'):trace.append({**base,'field':k,'viewport':viewport,'value':c[k]})
    if not v['evidence']:different['emptyReferences'].append((base['alias'],base['check'],viewport))
    for link in v['evidence']:
        nrefs[kind]+=1
        if not (folder/link).exists():missing.add(str(folder/link))
    return v
def firstAction(folder,alias):
    paths=[f for sub in ('core','functional') for f in (folder/sub).glob('**/'+alias+'/1440x900/**/*') if f.name in ('observed.json','actions.jsonl','actions.ndjson','activity.jsonl')]
    vals=[]
    for p in paths:
        raw=p.read_text()[:900]
        dt=re.search(r'2026-12-14T[0-9:.,]+(?:Z|\+00:00)',raw)
        if dt:vals.append((time(dt.group()),str(p)))
    assert vals,(folder,alias)
    return min(vals)
def identity(x):
    return tuple(x.get(k) for k in ('task','repetition','metric','leftAlias','rightAlias'))
def comparison(x):
    return tuple(x.get(k) for k in ('task','repetition','metric','candidate','comparison'))
def item(x):
    return x['alias'],x['check'],tuple(x.get('viewport',[]))

for (t,n),g in groups.items():
    group=f'{t}-{n}';folder=Path(f'reviews/{t}/group-{n}')
    req=read(f'review-dispatch/{group}.json')
    ack=read(next(Path('review-dispatch').glob(group+'-ack*.json')))
    seal=read(f'review-dispatch/{group}-seal.json')
    startAck=ack.get('recordedAt',ack.get('dispatchedAt'))
    order=[r['alias'] for r in g]
    visual=read(folder/'visual.json');judgment=read(folder/'results.json');rank=read(folder/'rankings.json')
    for u,f in [('request',req),('ack',ack),('judgment',judgment)]:receipts(f,group+'/'+u)
    assert req['model']==pr['model'] and req['reasoning_effort']==pr['reasoning'] and req['fork_turns']=='none'
    assert seal['visualSavedAt']==visual['savedAt'] and seal['resultsSavedAt']==judgment['savedAt'] and not seal['identityDisclosedToReviewer']
    assert len(judgment['products'])==4 and set(x['alias']for x in judgment['products'])==set(order)
    assert visual['actualOrder']==order
    firstRead=visual.get('startedAt',visual.get('firstReadAt'));finish=(folder/'FINAL').read_text().splitlines()[0]
    registration={r['alias']:firstAction(folder,r['alias']) for r in g}
    actualFunctionOrder=sorted(order,key=registration.get)
    compare('functionalOrder',group,actualFunctionOrder,order)
    lastDelivery=max(time(x['endedAt'])for x in timeline if x['alias']in order).isoformat()
    firstVisual={}; captures=[];allSteps=[]
    for r in g:
        al=r['alias']
        for w,h in sizes:
            d=folder/'visual'/al/f'{w}x{h}';session=read(d/'observed.json')
            if al not in firstVisual:firstVisual[al]=session['startedAt']
            assert [x['step']for x in session['steps']]==[1,2,3,4]
            expectSize=session.get('configuredViewport')
            if isinstance(expectSize,dict): assert expectSize['width']==w and expectSize['height']==h
            for x in session['steps']:
                vcounts[x['status']]+=1
                p=d/x['screenshot'];assert p.is_file(),p
                dt=x.get('at',x.get('recordedAt',x.get('capturedAt')))
                if dt:captures.append(time(dt))
                else:captures.append(time(utc(p)))
                vp=x.get('actualViewport',x.get('viewport',session.get('actualViewport')))
                if not vp:different['noViewport'].append(str(p))
                if x.get('waitMs')is None:different['noWait'].append(str(p))
                allSteps.append(x['status'])
    compare('visualOrder',group,sorted(order,key=firstVisual.get),order)
    firstFunc=min(v[0]for v in registration.values()).isoformat()
    ts=[lastDelivery,firstRead,max(captures).isoformat(),visual['savedAt'],firstFunc,judgment['savedAt'],rank['savedAt'],finish,seal['recordedAt']]
    if sorted(map(time,ts))!=list(map(time,ts)):different['reviewChronology'].append((group,ts))
    ledger[group]=dict(requestPrepared=req['recordedAt'],dispatchAcknowledgement=startAck,ackMinusFirstReadSec=round((time(startAck)-time(firstRead)).total_seconds(),6),
           lastGroupDelivery=lastDelivery,firstRead=firstRead,firstVisualSession=firstVisual,lastVisualCapture=max(captures).isoformat(),visualSaved=visual['savedAt'],visualTimeOnDisk=utc(folder/'visual.json'),privateReadIfRecorded=judgment.get('functionalStartedAt',judgment['environment'].get('judgingRead')),firstFunctional=firstFunc,firstFunctionalByAlias={k:[v[0].isoformat(),v[1]]for k,v in registration.items()},results=judgment['savedAt'],rankings=rank['savedAt'],final=finish,sealed=seal['recordedAt'],order=order,visualStatuses=dict(Counter(allSteps)),elapsedToFirstFunctionSec=round((time(firstFunc)-time(visual['savedAt'])).total_seconds(),3))
    for metric in ('visual','ease','overall'):
        tiers=visual['order'] if metric=='visual' else rank[metric+'Order']
        excluded=visual['unobservedPairs'] if metric=='visual' else rank['unobservedPairs'][metric]
        ex=[frozenset(x)for x in excluded]
        assert set(sum(tiers,[]))==set(order) and len(sum(tiers,[]))==4
        for x,y in combinations(g,2):
            l,r=sorted((x,y),key=lambda p:arms.index(p['condition']))
            a,b=l['alias'],r['alias']
            def verdict(a,b):
                if frozenset((a,b))in ex:return 'unobserved'
                for tier in tiers:
                    if a in tier:return 'ties' if b in tier else 'wins'
                    if b in tier:return 'losses'
                return 'unobserved'
            p=dict(task=t,repetition=n,metric=metric,leftCondition=l['condition'],rightCondition=r['condition'],leftAlias=a,rightAlias=b,resultForLeft=verdict(a,b),source=str(folder))
            pairs[identity(p)]=p
            if 'candidate'in (l['condition'],r['condition']):
                c,z=(l,r) if l['condition']=='candidate'else(r,l)
                p=dict(task=t,repetition=n,metric=metric,candidate=c['alias'],comparison=z['alias'],condition=z['condition'],result=verdict(c['alias'],z['alias']),source=str(folder))
                candpairs[comparison(p)]=p
    expected={x['id']for x in read('judging/'+t+'/checks.json')['checks']}
    counter=Counter();countries=Counter()
    for productRow in judgment['products']:
        al=productRow['alias'];r=aliases[al];cs=productRow['checks']
        if productRow['majorDataLoss']['observed']:losses.append([al,productRow['majorDataLoss']])
        assert len(cs)==12 and {x['id']for x in cs}==expected
        for c in cs:
            obs=c['designatedViewportObservations']
            assert len(obs)==3 and {normalized(v['viewport'])for v in obs}==set(map(tuple,sizes))
            obsStatus=[status(v['status'])for v in obs]
            computed='fail' if 'fail'in obsStatus else 'pass' if set(obsStatus)=={'pass'} else 'blocked'if 'blocked'in obsStatus else 'unobserved'
            compare('coreAggregation',(al,c['id']),computed,status(c['status']))
            common={k:r[k] for k in ('id','alias','task','condition','repetition')};common['check']=c['id']
            v=observation(c,common,folder)
            allcores[item(v)]=v
            counter[c['status']]+=1
            for obs1 in obs:
                v=observation(obs1,common,folder,normalized(obs1['viewport']))
                allobs[item(v)]=v
                countries[obs1['status']]+=1
    compare('sealCores',group,dict(counter),seal['coreStatuses'])
    compare('sealSizes',group,dict(countries),seal['designatedViewportStatuses'])
    ledger[group].update(cores=dict(counter),sizes=dict(countries))
save('chronology.json',ledger)

for field,table,idx in [('allConditionPairs',pairs,identity),('pairs',candpairs,comparison),('coreObservations',allcores,item),('designatedViewportObservations',allobs,item)]:
    frozen=published[field]
    compare(field,'total',len(table),len(frozen))
    lookup={idx(v):v for v in frozen}
    for k in table.keys()|lookup.keys():
        compare(field,k,table.get(k),lookup.get(k))
checksByTask={};pref={};pool={}
for t in tasks+['all']:
    pref[t]={}
    for metric in ('visual','ease','overall'):
        pref[t][metric]={}
        for a in arms:
            if a=='candidate':continue
            pop=[y for y in candpairs.values() if y['condition']==a and y['metric']==metric and t in ('all',y['task'])]
            distribution={x:sum(y['result']==x for y in pop) for x in ('wins','ties','losses','unobserved')}
            distribution['plannedPairs']=len(pop)
            bucket=published['preference'] if t=='all'else published['preferenceByTask'][t]
            compare('preference',(t,metric,a),distribution,bucket[metric][a])
            pref[t][metric][a]=distribution
    if t=='all':continue
    checksByTask[t]={}
    for a in arms:
        chosen=[y for y in allcores.values() if y['task']==t and y['condition']==a]
        statuses={'passed':'pass','failed':'fail','unobserved':'unobserved','blocked':'blocked'}
        calculated={k:sum(y['status']==v for y in chosen)for k,v in statuses.items()}
        calculated['perCheck']={cid:{k:sum(y['status']==v and y['check']==cid for y in chosen)for k,v in statuses.items()}for cid in sorted(set(y['check']for y in chosen))}
        inherited=published['functions'][t][a]
        for k,v in calculated.items():compare('functions',(t,a,k),v,inherited[k])
        checksByTask[t][a]=calculated
    pool[t]=[{'core':cid,**{a:checksByTask[t][a]['perCheck'][cid]['passed'] for a in arms}}for cid in checksByTask[t]['candidate']['perCheck']]
report={'differences':different,'totals':{'pairs':len(pairs),'candidatePairs':len(candpairs),'cores':len(allcores),'sizes':len(allobs),'visualSteps':dict(vcounts),'coreCounts':dict(Counter(p['status']for p in allcores.values())),'sizeCounts':dict(Counter(p['status']for p in allobs.values())),'evidenceReferences':dict(nrefs),'brokenLinks':sorted(missing),'supplementalFieldsOmittedFromAggregate':dict(data_keys)},'preferences':pref,'byCore':pool,'failedSizes':[v for v in allobs.values() if v['status']!='pass'],'majorLossFlags':losses,'firstAttemptFields':trace}
save('counts.json',report)
print(json.dumps({**report['totals'],'traceCount':len(trace),'differences':{k:len(v)for k,v in different.items()},'working':clocks['over900Seconds'],'elapsed':clocks['perConditionMedian'],'timing':[(k,v['ackMinusFirstReadSec'],v['elapsedToFirstFunctionSec'])for k,v in ledger.items()]},ensure_ascii=False)[:3500])

