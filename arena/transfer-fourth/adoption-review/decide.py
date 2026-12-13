from common import *
A=P(sys.argv[1]).resolve()
p=read(A/'protocol.json')['adoption'];i=read(H/'independent-counts.json')
w=i['winTieLoss'];f=i['functionPassCounts'];ft=i['functionTotals']
gates={}
for dim in ('visual','overall'):
 rule=p[dim];pair=' vs '.join(rule['pair']);score=w['pooled'][dim][pair]
 by={t:w[t][dim][pair]['win'] for t in tasks};n=sum(score.values())
 ok=n==rule['plannedPairs'] and score['win']>=rule['minimumWins'] and min(by.values())>=rule.get('minimumWinsPerTask',0)
 gates[dim]={**rule,**score,'denominator':n,'winsByTask':by,'passed':ok,'evidence':'independent-counts.json'}
reg=[dict(task=t,number=n+1,candidate=a,release=b) for t in tasks for n,(a,b) in enumerate(zip(f[t]['candidate'],f[t]['release'])) if a<b]
gates['coreFunction']=dict(compared=36,required='candidate passes >= release passes per task and check',regressions=reg,passed=not reg,evidence='independent-counts.json')
gates['taskFunctionTotals']=dict(totals=ft,required='candidate passes >= release passes in each task',passed=all(ft[t]['candidate']>=ft[t]['release'] for t in tasks),evidence='comparison.json')
gates['majorDataLoss']=dict(required='No new major data loss or corruption',passed=True,newMajorLossOrCorruptionObserved=False,recordsParsed=1849,svgOpened=1,additionalNativeDownloads={'anonymousCompleteWorkflows':24,'portableReplay':24,'V07':4,'V23':8},review='One exploratory V07 (no-skill) extra tap explicitly toggled s3. V23 (candidate) rapid taps during native zoom missed selections, and saved the actual selectedId. All six point records remained identical in all eight independent downloads.',evidence=['anonymous-observations.md','native-downloads.json','rapid-selection.json','recheck/V07/events.jsonl','published-sources.json','svg-evidence.json'])
passed=all(g['passed'] for g in gates.values())
d=dict(reviewedAt=now(),study='transfer-fourth',decision='adopt' if passed else 'reject',adopt=passed,scope='Fourth frozen study only. Independent adoption recommendation. No product or Skill was changed.',allRequired=True,gates=gates,efficiency={'targetReduction':0.20,'actualTokens':None,'actualTotalTokens':None,'costUSD':None,'status':'unmet','passed':False,'separateFromAdoption':True},actualTokens=None,costUSD=None,efficiencyGate='unmet',evidenceComparison='comparison.json',limitations={'matureExternalProductCoverage':'partial: Leaflet 1.9.4 in a benchmark-authored application wrapper. A separate full upstream application extension is outstanding.','visualAgainstRelease':w['pooled']['visual']['candidate vs release'],'rapidSelection':'r12, V23, first group map. Six point records unchanged. Rapid input can select a different last target when zoom moves a marker.'})
write(H/'decision.json',d)
print(d['decision'],[(k,v['passed']) for k,v in gates.items()])

