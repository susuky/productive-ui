#!/usr/bin/env python3
"""Synthetic checks for the frozen statistical rules; no product observations."""
from pathlib import Path
from datetime import datetime, timezone
import copy, json, shutil, subprocess, sys, tempfile

HERE=Path(__file__).resolve().parent
BASE=HERE.parent
SCRIPT=BASE/'recompute.py'
PROTOCOL=json.loads((BASE/'protocol.json').read_text())
CONDITIONS=PROTOCOL['conditions']
TASKS=PROTOCOL['tasks']
SIZES=PROTOCOL['viewports']
PREFIX={'warp':'W','translate':'T','svg':'S'}
def save(p,v):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def fixture():
    mapping=[]; docs={}
    for task in TASKS:
        for rep in range(1,4):
            aliases={c:f'unit-{task}-{rep}-{c}' for c in CONDITIONS}
            for c in CONDITIONS:
                rid=aliases[c]
                mapping.append({'id':rid,'alias':rid,'task':task,'repetition':rep,'condition':c,'position':CONDITIONS.index(c)+1})
                docs[f'firsts/{rid}/delivery.json']={'startedAt':None,'endedAt':None,'observedWorkingSeconds':None,'observedQueueSeconds':None,'actualTokens':None,'costUSD':None}
            folder=f'reviews/{task}/group-{rep}'
            order=[[aliases[c]] for c in ['candidate','release','oil-ui','no-skill']]
            docs[folder+'/visual.json']={'order':order,'unobservedPairs':[]}
            docs[folder+'/rankings.json']={'easeOrder':order,'overallOrder':order,'unobservedPairs':{}}
            products=[]
            for c in CONDITIONS:
                checks=[{'id':f'{PREFIX[task]}{i:02}','status':'pass','observation':'Synthetic fixture only','evidence':[],'designatedViewportObservations':[{'viewport':size,'status':'pass','observation':'Synthetic fixture only','evidence':[]} for size in SIZES]} for i in range(1,13)]
                products.append({'alias':aliases[c],'majorDataLoss':{'observed':False,'evidence':[]},'checks':checks})
            docs[folder+'/results.json']={'task':task,'group':rep,'products':products}
    docs['protocol.json']=PROTOCOL
    docs['identity-reveal.json']=mapping
    return docs
def product(d,condition,task='warp',rep=1):
    return next(p for p in d[f'reviews/{task}/group-{rep}/results.json']['products'] if p['alias']==f'unit-{task}-{rep}-{condition}')
def core(d,condition='candidate',rep=1,index=0):
    return product(d,condition,rep=rep)['checks'][index]
def change_status(check,header,statuses):
    check['status']=header
    for row,status in zip(check['designatedViewportObservations'],statuses):
        row['status']=status
def empty_mutation(d): pass
def invalid_header(d,header,statuses):
    change_status(core(d),header,statuses)
def missing_viewport(d):
    core(d)['designatedViewportObservations'].pop()
def unknown_pair(d):
    d['reviews/warp/group-1/visual.json']['unobservedPairs']=[['unit-warp-1-candidate','unit-warp-1-oil-ui']]
def ties(d):
    for task in TASKS:
        for rep in range(1,4):
            d[f'reviews/{task}/group-{rep}/visual.json']['order']=[[f'unit-{task}-{rep}-candidate',f'unit-{task}-{rep}-oil-ui'],[f'unit-{task}-{rep}-release'],[f'unit-{task}-{rep}-no-skill']]
def unresolved(d):
    for rep in range(1,4):change_status(core(d,rep=rep,index=11),'blocked',['blocked']*3)
def confirmed_fail(d):
    for rep in range(1,4):
        for c in ['candidate','release']:change_status(core(d,c,rep=rep,index=11),'fail',['fail']*3)
def regression(d):change_status(core(d),'fail',['pass','fail','pass'])
def loss(d):product(d,'candidate')['majorDataLoss']={'observed':True,'evidence':['Synthetic loss fixture']}
def base_check(s):
    assert s['observedCoreRecords']==432
    assert s['observedDesignatedViewportRecords']==1296
    assert len(s['allConditionPairs'])==162
    assert all(p['plannedPairs']==9 for m in s['preference'].values() for p in m.values())
    assert all(t['actualTokens'] is None and t['costUSD'] is None for t in s['timing'])
def accepted(s):assert s['adoption']['eligibleForIndependentAdoptionReview']
def unknown_check(s):
    p=s['preference']['visual']['oil-ui'];assert (p['wins'],p['unobserved'],p['plannedPairs'])==(8,1,9)
def ties_check(s):
    p=s['preference']['visual']['oil-ui'];assert (p['wins'],p['ties'],p['plannedPairs'])==(0,9,9)
    assert not s['adoption']['checks']['visualVsOil']
def unresolved_check(s):
    assert any(x['task']=='warp' and x['check']=='W12' and x['condition']=='candidate' for x in s['adoption']['unresolvedComparativeEvidence'])
    assert not s['adoption']['eligibleForIndependentAdoptionReview']
def confirmed_check(s):
    a=s['adoption'];assert a['confirmedAllFailComparisons']==[{'task':'warp','check':'W12','observedAttempts':{'release':3,'candidate':3}}]
    assert not a['unresolvedComparativeEvidence']
    assert s['rawCoreStatusCounts']['fail']==6
def regression_check(s):
    assert {'task':'warp','check':'W01','candidate':2,'release':3} in s['adoption']['regressions']
    assert not s['adoption']['eligibleForIndependentAdoptionReview']
def loss_check(s):assert not s['adoption']['checks']['noObservedCandidateMajorDataLoss']
cases=[
    ('complete_three_viewports',empty_mutation,True,accepted),
    ('unobserved_pair_precedes_tiers',unknown_pair,True,unknown_check),
    ('ties_keep_nine_pair_denominator',ties,True,ties_check),
    ('core_fail_with_all_pass',lambda d:invalid_header(d,'fail',['pass']*3),False,None),
    ('core_fail_with_only_blocked',lambda d:invalid_header(d,'fail',['pass','blocked','pass']),False,None),
    ('core_pass_with_blocked',lambda d:invalid_header(d,'pass',['pass','blocked','pass']),False,None),
    ('core_pass_with_failure',lambda d:invalid_header(d,'pass',['pass','fail','pass']),False,None),
    ('core_blocked_with_all_pass',lambda d:invalid_header(d,'blocked',['pass']*3),False,None),
    ('missing_viewport',missing_viewport,False,None),
    ('no_observed_candidate_result',unresolved,True,unresolved_check),
    ('confirmed_both_all_fail',confirmed_fail,True,confirmed_check),
    ('one_viewport_regression',regression,True,regression_check),
    ('candidate_major_loss',loss,True,loss_check),
]
rows=[]
with tempfile.TemporaryDirectory(prefix='synthetic-recompute-',dir=HERE) as tmp:
    work=Path(tmp)
    for name,mutate,should_succeed,check in cases:
        docs=fixture();mutate(docs)
        for p,v in docs.items():save(work/p,v)
        shutil.copy2(SCRIPT,work/'recompute.py')
        cp=subprocess.run([sys.executable,str(work/'recompute.py')],capture_output=True,text=True)
        row={'case':name,'expected':'accept fixture' if should_succeed else 'reject contradictory fixture','exitCode':cp.returncode,'stderr':cp.stderr,'syntheticOnly':True}
        try:
            assert (cp.returncode==0)==should_succeed
            if should_succeed:
                s=json.loads((work/'results.json').read_text());base_check(s);check(s)
            row['passed']=True
        except Exception as e:
            row['passed']=False;row['assertion']=str(e)
        rows.append(row)
    docs=fixture();invalid_header(docs,'fail',['pass','blocked','pass'])
    for p,v in docs.items():save(work/p,v)
    shutil.copy2(HERE/'recompute-before-core-consistency.py',work/'recompute.py')
    cp=subprocess.run([sys.executable,str(work/'recompute.py')],capture_output=True,text=True)
    before={'case':'before_patch_reproducer','syntheticOnly':True,'exitCode':cp.returncode,'acceptedContradiction':cp.returncode==0}
report={'at':datetime.now(timezone.utc).isoformat(),'kind':'synthetic-statistical-rule-checks','notProductEvidence':True,'beforePatch':before,'cases':rows,'passed':all(r['passed'] for r in rows)}
save(HERE/'aggregate-fixture-results.json',report)
print(json.dumps({'passed':report['passed'],'cases':len(rows),'beforePatch':before,'failures':[r for r in rows if not r['passed']]},ensure_ascii=False,indent=2))
sys.exit(0 if report['passed'] else 1)
