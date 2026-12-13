"""首次判斷保存後，逐筆比較協調者的計算和提案。"""
from pathlib import Path
import json,datetime,statistics
r=Path(__file__).resolve().parent
a=r.parents[3]/'arena/mature-extension'
load=lambda p:json.loads(p.read_text())
ind=load(r/'independent.json')
res=load(a/'results.json')
prop=load(a/'proposed-decision.json')
protocol=load(a/'protocol.json')
task='editor-versions'
def check(label,lhs,rhs):
    if lhs!=rhs:differences.append({'項目':label,'獨立重算':lhs,'協調者':rhs})
differences=[]
check('首交數',len(ind['deliveries']),res['firstSubmissions'])
check('匿名組數',len(ind['groups']),res['anonymousGroups'])
for pair,parts in ind['candidatePairs'].items():
    for d,v in parts.items():
        prefix=pair+' '+d
        for i,g in enumerate(res['comparisons']):
            check(prefix+str(i+1),v['byRepetition'][i],{'win':'W','tie':'T','loss':'L'}[g['outcomes'][d][pair]])
        stats={'wins':v['W'],'ties':v['T'],'losses':v['L'],'denominator':3,'winRate':v['W']/3}
        check(prefix,stats,res['preference'][d][pair])
        check(prefix+' 分題',stats,res['preferenceByTask'][task][d][pair])
for c,summary in ind['summary'].items():
    data=res['functions'][task][c]
    runs=[d for d in ind['deliveries'] if d['condition']==c]
    check(c+' 首交順序',[d['id'] for d in runs],data['runs'])
    for own,other in [('passed','passed'),('failed','failed'),('blocked','unassessed'),('planned','total')]:check(c+' '+own,summary[own],data[other])
    check(c+' 工作秒數',ind['timing'][c]['median'],data['medianWorkingSeconds'])
    check(c+' 牆鐘秒數',statistics.median(d['displayedIntervalSeconds'] for d in runs),data['medianElapsedSeconds'])
    for i,v in enumerate(summary['passedByCheck'],1):
        check(c+' 核心項目 '+str(i),v,res['coreChecks'][task][i-1]['passes'][c])
for k,v in [('visual','visual'),('overall','overall'),('perCoreCheck','coreFunction'),('total','taskFunctionTotals')]:
    check(k,ind['fixedGates'][k],res['calculatedGates'][v]['passed'])
for k in ['actualTokens','actualCostUSD','efficiencyGate']:check(k,ind[k],res[k])
check('提案結論',ind['decision'],prop['decision'])
check('提案計算',res['calculatedGates'],prop['calculatedGates'])
gates=ind['fixedGates']
summary='Keep the formal release for this workflow. The candidate ranked first for ease of use in all three groups and beat Oil UI visually in all three, but reviewers preferred it over the release for continuing the work in only one group. Adoption required two wins. Each condition passed all 36 core checks, and the candidate showed no new major data loss. A separate drag-and-drop issue in one release submission temporarily inserted JSON into the draft after cancellation or rejection. One Undo restored the complete document. These three groups are reported separately from the previous nine. Token and cost data were unavailable, so the 20% efficiency target remains unmet.'
dec={'decision':ind['decision'],'independentReview':'completed','reviewedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'task':task,'firstSubmissions':12,'anonymousGroups':3,'reason':'候選對正式版的整體續用僅第二組獲勝，共 1/3，低於固定 2/3。另兩組都選擇正式版。','publicSummary':summary,'fixedGates':gates,'calculatedGates':{'visual':{'wins':ind['candidatePairs']['oil-ui']['visual']['W'],'minimumWins':protocol['adoption']['visual']['minimumWins'],'denominator':3,'passed':gates['visual']},'overall':{'wins':ind['candidatePairs']['release']['overall']['W'],'minimumWins':protocol['adoption']['overall']['minimumWins'],'denominator':3,'winsByTask':{task:ind['candidatePairs']['release']['overall']['W']},'minimumWinsPerTask':protocol['adoption']['overall']['minimumWinsPerTask'],'passed':gates['overall']},'coreFunction':{'passed':gates['perCoreCheck'],'regressions':[]},'taskFunctionTotals':{'passed':gates['total']},'majorDataLoss':{'passed':gates['noNewMajorDataLoss'],'newCandidateMajorDataLossObserved':False,'basis':'核對 60 次往返、同名版 ID、取消與拒收的原生下載、單步復原與重載，另重播 u10 接收實檔及拒收。'},'upstreamIntegration':{'passed':gates['completeUpstream'],'firsts':12}},'newMajorDataLoss':False,'candidatePairs':ind['candidatePairs'],'functionSummary':ind['summary'],'coreResults':len(ind['checks']),'passed':sum(r['status']=='passed' for r in ind['checks']),'nativeFiles':ind['native']['uniqueOriginalDownloads'],'crossContextReturns':ind['native']['fiveViewportHandoffs'],'separateScope':ind['scope'],'actualTokens':None,'actualCostUSD':None,'efficiencyGate':ind['efficiencyGate'],'extraFinding':ind['observations']['additionalRoute'],'sensitivity':ind['observations']['sensitivity'],'replay':ind['observations']['replay'],'coordinatorComparison':{'readAfter':['independent.json','first-verdict.md'],'sources':['results.json','proposed-decision.json'],'agreement':not differences,'differences':differences,'reviewAdded':'獨立審查完成候選重大資料損失及完整上游判定，另記錄正式版額外拖放缺陷。'},'evidence':['review.md','independent.json','first-verdict.md','STAGE1.md','native-public-1-2.json','native-third.json','public-paths.json','screens/']}
(r/'decision.json').write_text(json.dumps(dec,ensure_ascii=False,indent=2)+'\n')
print(dec['decision'],dec['coordinatorComparison'],dec['passed'],dec['fixedGates'])

