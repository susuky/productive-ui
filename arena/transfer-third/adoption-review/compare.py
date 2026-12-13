"""Compare the independently counted outcomes with the public report after counting is complete."""
from pathlib import Path
import json,re,statistics
from datetime import datetime,timezone
o=Path(__file__).resolve().parent
load=lambda p:json.loads(Path(p).read_text())
save=lambda name,d:(o/name).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
stamp=lambda s:datetime.fromisoformat(s.replace('Z','+00:00'))
protocol=load('protocol.json')
summary=load('results.json'); recomputed=load(o/'recomputed.json')
assert recomputed.pop('matchesPublished') and recomputed==summary
ind=load(o/'independent-counts.json')
identity=load('identity-reveal.json')
rowByGroup={(v['task'],v['repetition']):v for v in summary['comparisons']}
timeline=[];checks=0;items=0;rankings=0
for v in ind['groups']:
    t=v['task'];rep=v['repetition']; key=(t,rep)
    actual=rowByGroup[key]
    for metric,pairs in actual['outcomes'].items():
        for other,value in pairs.items():
            assert v['pairs']['candidate/'+other][metric]=={'win':'W','loss':'L','tie':'T'}[value]
            rankings+=1
    for trial in identity:
        if (trial['task'],trial['repetition'])!=key:continue
        assert v['aliases'][trial['condition']]==trial['alias']
for name in protocol['tasks']+['pooled']:
    ref=summary['preference'] if name=='pooled' else summary['preferenceByTask'][name]
    for m,peers in ref.items():
        for peer,values in peers.items():
            pair=ind['pairs'][name]['candidate/'+peer][m]
            assert all(pair[x]==values[x] for x in pair) and sum(pair.values())==values['denominator']
            assert values['winRate']==values['wins']/values['denominator']
            items+=1
for t,tests in summary['coreChecks'].items():
    for test in tests:
        for cond,count in test['passes'].items():
            assert ind['checks'][t][cond]['byCheck']['passed'][test['number']-1]==count
            checks+=1
for m in ['visual','overall']:
    raw=ind[m];reported=summary['calculatedGates'][m]
    assert raw['passed']==reported['passed'] and raw['pooled']['wins']==reported['wins'] and reported['denominator']==9
assert all(not q['lowerChecks'] and q['candidate']>=q['release'] for q in ind['core'].values())
assert summary['calculatedGates']['coreFunction']['passed'] and summary['calculatedGates']['taskFunctionTotals']['passed']
assert summary['actualTokens'] is None and summary['actualCostUSD'] is None and summary['efficiencyGate']=='unmet'
for item in identity:
    run=item['id'];base=Path('firsts')/run
    d=load(base/'delivery.json')
    assert d['actualTokens'] is None and d['costUSD'] is None
    started=stamp(d['startedAt']);ended=stamp(d['endedAt'])
    elapsed=(ended-started).total_seconds()
    working=d['observedWorkingSeconds']
    excluded=0;proof=None
    if run=='r19':
        proof='output/queue.json'
        q=load(base/proof)
        excluded=(stamp(q['resumed']['created'])-stamp(q['firstFailure']['reported'])).total_seconds()
        assert excluded==q['excludedSeconds']
    if run=='r20':
        proof='output/evidence.md'
        source=(base/proof).read_text()
        observed=re.search(r'等待 ([0-9.]+) 和 ([0-9.]+) 秒',source)
        excluded=sum(float(x) for x in observed.groups())
        assert str(excluded)+' s' in d['interventions'][0]
    if 'observedQueueSeconds' in d:assert d['observedQueueSeconds']==excluded
    residual=round(working+excluded-elapsed,3)
    assert abs(residual)<1
    detail={'id':run,'alias':item['alias'],'condition':item['condition'],'task':item['task'],'startedAt':d['startedAt'],'endedAt':d['endedAt'],'elapsedSeconds':elapsed,'recordedExcludedSeconds':excluded,'source':proof,'observedWorkingSeconds':working,'workingPlusExcludedMinusWholeSecondInterval':residual,'interventions':d['interventions'],'overSoftTarget':working>protocol['workingBudget']['softTargetSeconds']}
    if residual:
        places={'r16':'output/start.utc','r18':'output/start.utc','r19':'output/start.utc','r20':'output/evidence.md','r27':'output/start.txt'}
        p=base/places[run]
        precise=re.search(r'2026-\d\d-\d\dT\d\d:\d\d:\d\d\.\d+Z',p.read_text())[0]
        delta=(datetime.fromtimestamp((base/'delivery.json').stat().st_mtime,tz=timezone.utc)-stamp(precise)).total_seconds()
        detail.update(preciseStart=precise,preciseStartSource=places[run],preservedClockMinusStart=round(delta,4),preservedClockMinusStartAndQueueAndReportedWork=round(delta-excluded-working,4))
    timeline.append(detail)
timing={}
for task in protocol['tasks']+['pooled']:
    timing[task]={}
    for condition in protocol['conditions']:
        work=[r for r in timeline if r['condition']==condition and (task=='pooled' or task==r['task'])]
        med={alias:statistics.median(r[field] for r in work) for alias,field in [('medianWorkingSeconds','observedWorkingSeconds'),('medianElapsedSeconds','elapsedSeconds')]}
        timing[task][condition]=med
        if task!='pooled':
            report=summary['functions'][task][condition]
            assert all(med[k]==report[k] for k in med)
            assert report['runs']==[r['id'] for r in work]
            totals=ind['checks'][task][condition]['totals']
            assert (report['passed'],report['failed'],report['unassessed'])==(totals['passed'],totals['failed'],totals['blocked'])
save('time-records.json',dict(runs=timeline,medians=timing,softTarget=protocol['workingBudget']['softTargetSeconds'],excludedSeconds=round(sum(r['recordedExcludedSeconds'] for r in timeline),3),scope='delivery.json runner time, separate from usage',actualTokens=None,costUSD=None))
comparison=dict(publicRecomputationMatches=True,independentPairOutcomesMatched=rankings,preferenceBreakdownsMatched=items,checkPassCountsMatched=checks,deliveryTimesChecked=len(timeline),interventionsFiled=[r['id'] for r in timeline if r['interventions']],exceededSoftTarget=[r['id'] for r in timeline if r['overSoftTarget']],elapsedOverTarget=[r['id'] for r in timeline if r['elapsedSeconds']>900],medians=timing['pooled'])
save('comparison.json',comparison)
print(json.dumps(comparison,ensure_ascii=False,indent=2))
print([(d['id'],d.get('preservedClockMinusStartAndQueueAndReportedWork')) for d in timeline if d.get('preciseStart')])
