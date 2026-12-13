"""以各組首判和原始資料重算採用門檻。"""
from third import R,A,B,P,protocol,checks,ids,revealed,js,text,save,stamp,truths,datetime,statistics,vps
from collections import Counter
import decimal
now=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
p=protocol
condition=p['conditions']
identity={t['alias']:t for t in ids}
meta=[];groups=[];functions=[];native_files=set()
stages={**js(R/'native-public-1-2.json')['匿名'],**js(R/'native-third.json')}
stage1=js(R/'native-early.json')['匿名']
paths=js(R/'public-paths.json')
for card in ids:
    i=card['id']
    delivery=js(A/'firsts'/i/'delivery.json');capture=js(A/'firsts'/i/'capture.json')
    start,end=delivery['startedAt'],delivery['endedAt']
    queuekey='observedQueueSeconds' if 'observedQueueSeconds' in delivery else 'queueSeconds'
    work=delivery['observedWorkingSeconds']
    interval=int((stamp(end)-stamp(start)).total_seconds())
    meta.append({**card,'startedAt':start,'endedAt':end,'displayedIntervalSeconds':interval,'observedWorkingSeconds':work,'queueField':queuekey,'observedQueueSeconds':delivery[queuekey],'interventions':delivery['interventions'],'actualTokens':delivery['actualTokens'],'costUSD':delivery['costUSD'],'softTargetExceeded':work>p['workingBudget']['softTargetSeconds'],'preservedAt':capture['preservedAt'],'chronological':stamp(p['frozenAt'])<=stamp(start)<stamp(end)<=stamp(capture['preservedAt']),'timeConsistentAtDisplayedPrecision':abs(work-interval)<1,'status':capture['status']})
def projection(x):
    t=stages[x];s=t['製作與復原'];h=t['跨環境'];transfer=h['actual']
    source=paths[identity[x]['id']]
    diff=all(v for k,v in s.items() if k.startswith('比較不改寫') or k.startswith('雙向差異'))
    undo=all(v for k,v in s.items() if k.startswith('復原匯出')) and s['原生復原次數']
    return [truths(t['原稿功能']) and not source['原稿腳本未載入'] and bool(source['入口程式行號']['編輯器']),s['單版本'] and s['編輯後'],s['重名可分'] and s['送出'],diff,s['相符'] and s['送出'],s['restore-A'] and s['undo-A'] and undo,s['restore-B'] and s['undo-B'] and undo,s['載入'] and s.get('分開寫入',True),s['送出'] and s['重名可分'] and s['編輯後'],all(transfer[k] for k in ['先有獨立資料','取消','無效檔']),all(all(one[k] for k in ['先有獨立資料','完整取代','重載原稿保留新版本','第一畫面']) for one in h.values()),set(t['五尺寸操作'])==set(vps) and truths(t['五尺寸操作'])]
labels=['上游與原功能','第一份不可變快照','重名、順序、ID 與選取','雙向行差及原稿不變','相符與空白','還原 A 與一次 Undo','還原 B 與一次 Undo','Browser Save 與重載','UTF-8 JSON 原生匯出','取消與拒收','接收真檔及固定檔','五尺寸實際接續與來回']
for n in range(1,4):
    d=B/f'group-{n}'
    first=js(d/'visual-first.json');judgments=js(d/'first-judgments.json');jud=judgments['groups'][0]
    fun=js(d/'functions.json');ft=next(fun[k] for k in ['evaluatedAt','judgedAt','checkedAt'] if k in fun)
    cards=sorted([t for t in ids if t['repetition']==n],key=lambda c:c['position'])
    lastDelivery=max(z['preservedAt'] for z in meta if z['repetition']==n)
    names=[c['alias'] for c in cards]
    visualOrder=[*dict.fromkeys(f.split('/')[1] for f in first['evidence'])]
    orders={'visual':first['visualOrder'],'ease':jud['easeOrder'],'overall':jud['overallOrder']}
    groups.append({'group':n,'lastFirstPreservedAt':lastDelivery,'visualAt':first['judgedAt'],'judgedAt':judgments['judgedAt'],'functionsAt':ft,'identityPublishedAt':revealed,'orderedTimes':stamp(lastDelivery)<stamp(first['judgedAt'])<stamp(judgments['judgedAt'])<stamp(ft)<stamp(revealed),'visualUnchanged':first['visualOrder']==jud['visualOrder'] and first['visualReason']==jud['visualReason'],'reviewOrder':names,'visualEvidenceOrdered':names==visualOrder,'conditionsOnceEach':sorted(c['condition'] for c in cards)==sorted(condition),'completeOrders':all(sorted(y for t in seq for y in t)==sorted(names) for seq in orders.values()),'visualEvidence':len(first['evidence']),'originalScreens':all((d/item).is_file() for item in first['evidence']),'aliasOrder':orders,'conditionOrder':{k:[[identity[x]['condition'] for x in tier] for tier in order] for k,order in orders.items()}})
    for alias in names:
        c=identity[alias]
        records=fun['products'][alias]['checks']
        independent=projection(alias)
        stage=stages[alias]
        native_files.update(stage['原生內容依據'])
        for i,record in enumerate(records):
            refs=record['evidence']
            functions.append({'group':n,'id':c['id'],'condition':c['condition'],'alias':alias,'number':record['number'],'label':labels[i],'status':record['status'],'source':f'group-{n}/functions.json#/products/{alias}/checks/{i}','checkUnchanged':{key:record[key] for key in ['number','check']}==checks[i],'nativeReview':independent[i],'matchesNative':(record['status']=='passed')==independent[i],'evidence':refs,'hasDescription':bool(record['actual'].strip()),'evidenceAccessible':bool(refs) and all((d/item).is_file() for item in refs)})
pair={}
for rival in [c for c in condition if c!='candidate']:
    pair[rival]={}
    for measure in ['visual','ease','overall']:
        outcomes=[]
        for g in groups:
            r={key:i for i,tier in enumerate(g['conditionOrder'][measure]) for key in tier}
            outcomes.append('W' if r['candidate']<r[rival] else 'L' if r['candidate']>r[rival] else 'T')
        pair[rival][measure]={**{letter:outcomes.count(letter) for letter in 'WTL'},'byRepetition':outcomes}
score={};timing={}
for c in condition:
    f=[r for r in functions if r['condition']==c]
    score[c]={'passedByCheck':[sum(row['status']=='passed' for row in f if row['number']==i) for i in range(1,13)],'passed':sum(row['status']=='passed' for row in f),'failed':sum(row['status']=='failed' for row in f),'blocked':sum(row['status']=='blocked' for row in f),'planned':len(f)}
    times=[r['observedWorkingSeconds'] for r in meta if r['condition']==c]
    timing[c]={'seconds':times,'median':statistics.median(times),'sum':float(sum(decimal.Decimal(str(t)) for t in times))}
candidate=score['candidate'];release=score['release']
required=p['adoption']
gates={'visual':pair['oil-ui']['visual']['W']>=required['visual']['minimumWins'],'overall':pair['release']['overall']['W']>=required['overall']['minimumWins'],'overallPerTask':pair['release']['overall']['W']>=required['overall']['minimumWinsPerTask'],'perCoreCheck':all(c>=r for c,r in zip(candidate['passedByCheck'],release['passedByCheck'])),'total':candidate['passed']>=release['passed'],'completeUpstream':[s['nativeReview'] for s in functions if s['number']==1].count(True)==12,'noNewMajorDataLoss':all(r['nativeReview'] for r in functions if r['condition']=='candidate' and r['number']>=2) and truths(js(R/'candidate-1/steps.json')[-1]['detail'])}
conclusion='adopt' if all(gates.values()) else 'do-not-adopt'
native={'uniqueOriginalDownloads':len(native_files),'extensions':dict(Counter(f.split('.')[-1] for f in native_files)),'earlyReadAgreesWithPublicRecords':all(stages[k]==val for k,val in stage1.items()),'source':'public-paths.json','stage1':'native-public-1-2.json','stage2':'native-third.json','firsts':{x:{'id':identity[x]['id'],'checkResults':projection(x),'references':v['原生內容依據']} for x,v in stages.items()},'fiveViewportHandoffs':sum(truths(view) for y in stages.values() for view in y['五尺寸操作'].values())}
observations={'sourceAndBehaviour':'所有首交都沿用上游 CodeMirror 及同一份編輯內容。原版窄畫面下載選單在編輯模式會被擋住，十二份首交在五尺寸皆完成下載。','additionalRoute':'正式版 u05/X12 拖放到編輯區時，取消及拒收皆留下原始 JSON，現有版本及 ID 不變，一次 Ctrl+Z 後原生匯出逐項相同。原判第 10 項的選檔路徑有通過證據。','sensitivity':{'ifDropIncluded':'若第 10 項同時要求拖放也不改稿，正式版 2/3、合計 35/36，候選版在該項有 3/3 的原判。整體續用仍只贏 1/3，採用結論相同。','countedInOriginal':False},'replay':['drop-1/actions.json','drop-2/actions.json','drop-3/actions.json','candidate-1/steps.json'],'controls':'第一組桌面部分工具透過定位器聚焦再按 Enter。第二組 X12 用滑鼠取代會插入縮排的連續 Tab。第三組用實際可見中心點及觸控，桌面檔與固定檔各自獨立接收。','display':'三組初始、接收第一畫面、第一份同名稿比較，桌面及最短手機共 72 幅來源畫面，依開啟次序並排在 screens/。'}
result={'completedAt':now(),'source':'arena/mature-extension','protocolFrozenAt':p['frozenAt'],'model':p['model'],'reasoning':p['reasoning'],'scope':'同一完整外部產品上的新工作流程。單獨計算三組，原第四輪九組不合併。','deliveries':meta,'timing':timing,'groups':groups,'candidatePairs':pair,'checks':functions,'summary':score,'native':native,'observations':observations,'fixedGates':gates,'decision':conclusion,'efficiencyGate':'unmet','actualTokens':None,'actualCostUSD':None}
for key in ['groups','deliveries','checks']:
    print(key,len(result[key]),[(i,k) for i,z in enumerate(result[key]) for k,v in z.items() if v is False and k!='softTargetExceeded'][:14])
print(pair,score,timing,conclusion,gates)
print({k:v for k,v in native.items() if k!='firsts'})
save('independent.json',result)

