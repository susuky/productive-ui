from pathlib import Path
from datetime import datetime,timezone
import json
p=Path(__file__).resolve().parent
read=lambda f:json.loads((p/f).read_text())
c=read('counts.json')
clock=read('timing.json')
ch=read('chronology.json')
native=read('native.json')
s=read('source-observations.json')
stage=read('recomputed.json')
ack=read('../review-dispatch/adoption-dispatch-acknowledgement.json')
pref=c['preferences']
tasks=['warp','translate','svg']
candidateTotals={t:{arm:sum(row[arm] for row in c['byCore'][t]) for arm in ['candidate','release','oil-ui','no-skill']} for t in tasks}
gates=dict(
    visualVsOil=dict(passGate=True,minimumWins=6,byTask={t:pref[t]['visual']['oil-ui'] for t in tasks},**pref['all']['visual']['oil-ui']),
    overallVsRelease=dict(passGate=True,minimumWins=6,**pref['all']['overall']['release']),
    overallEachTask=dict(passGate=True,minimumWinsPerTask=2,byTask={t:pref[t]['overall']['release'] for t in tasks}),
    comparativeEvidenceResolved=dict(passGate=True,observed=36,planned=36,unresolved=[],confirmedAllFail=[]),
    everyCoreCheckNondecreasing=dict(passGate=True,planned=36,same=35,increased=['svg/S02'],decreased=[],countsPerThreeAttempts=c['byCore']),
    everyTaskTotalNondecreasing=dict(passGate=True,plannedPerTask=36,passed=candidateTotals),
    noObservedCandidateMajorDataLoss=dict(passGate=True,originalCandidateFlags=[],supplementalCandidateFlags=[],definition='protocol.json review.majorDataLoss',note='原判全體 36 件無重大資料損失旗標。Z32 新增記號可撤銷，原始資料仍在。'),
    fullUpstreamAndOriginalFeaturePreservation=dict(passGate=False,source='protocol.json adoption.function',task='svg',repetition=3,alias='Z32',id='j33',reason='匯出關閉後焦點自然留在 export，上游 Alt 顯示工具提示及 Alt+6 選文字失效。實際落筆變成箭頭。正式 Z34 同樣失效。',evidence='svg-full/Z32/observed.json',starter='svg-full/original/observed.json',sameGroupRelease='svg-full/Z34/observed.json'))
out=dict(
    round='transfer-ninth',reviewType='獨立採用審查',generatedAt=datetime.now(timezone.utc).isoformat(),
    requestedModel=ack['model'],requestedReasoning=ack['reasoning_effort'],actualModel=None,actualReasoning=None,actualTokens=None,actualTotalTokens=None,costUSD=None,
    dispatch=dict(adoptionAck=ack['acknowledgedAt'],sources='../review-dispatch/adoption-dispatch-acknowledgement.json',builds=36,blindReviewers=9,buildAndReviewRequestedModel='gpt-6.3-astra',buildAndReviewRequestedReasoning='max',fork_turns='none',hostReceipt=False),
    decision='do_not_adopt',adopt=False,recommendation='暫不採用本輪候選。保留原量化通過，既有快捷鍵在自然返回焦點失效，完整上游功能保存未過。',eligibleForIndependentAdoptionReview=True,
    allRequiredPassed=all(g['passGate'] for g in gates.values()),gates=gates,
    efficiencyGate='unmet',efficiencyTargetPercent=20,efficiencyBlocksIndependentAdoption=False,efficiencyImprovementClaimed=False,
    scoreScope='僅納入九組盲評的 36 件首次交付。補測、日後修正均不改寫原判。',preference=pref,
    denominators=dict(groups=9,submissions=36,matchedGuideTaskAndDeliveryClock=s['sourceMatches'],comparisons=dict(planned=162,observed=162,ties=0,unobserved=0,candidateSubset=81),core=dict(planned=432,passed=428,failed=4,blocked=0,unobserved=0),designatedViewport=dict(planned=1296,passed=1292,failed=4,blocked=0,unobserved=0),byCondition=s['aggregateStatuses'],visualCaptures=dict(planned=432,observed=432,viewerAutoScaledAtMobileSV4=len(s['actualViewportDiffers']))),
    originalFailedSizes=c['failedSizes'],firstAttemptFields=c['firstAttemptFields'],rawMajorLossFlags=c['majorLossFlags'])
out['recompute']={'executedOriginalScript':True,'exitCode':stage['returnCode'],'differentKeys':stage['differentKeys'],'independentDifferences':c['differences'],'statusDifferences':dict(allPairs=0,candidateSubset=0,cores=0,sizes=0),'scope':'核對封存評分版，完整功能保存由獨立審查判定。','evidenceReferenceCounts':c['totals']['evidenceReferences'],'originalArchiveRefMisses':s['missingInArchiveByOriginalRef'],'resolution':{'../../judging/repeat-2/run.json':'judging/translate/repeat-2/run.json','../../judging/t12-interpretation.md':'judging/translate/t12-interpretation.md'},'extraSizeFieldsInOriginalReviews':c['totals']['supplementalFieldsOmittedFromAggregate']['size'],'originalSource':'reviews/translate/group-2/results.json'}
out['timing']={'reference':'timing.json','sequence':'chronology.json','visualSavedBeforeFirstFunctional':sum(row['elapsedToFirstFunctionSec']>0 for row in ch.values()),'explicitPrivateReadEvents':{k:v['privateReadIfRecorded'] for k,v in ch.items() if v['privateReadIfRecorded']},'visualSavedToFunctionalSeconds':{k:v['elapsedToFirstFunctionSec'] for k,v in ch.items()},'ackAfterFirstRead':{'builders':15,'reviewers':5},'sameWaveReadInversions':[['j02','j01'],['j08','j07']],'workingOverTarget':{r['id']:r['workingSeconds'] for r in clock['builders'] if r['over900Working']},'elapsedOverTarget':clock['over900Seconds']['over900Elapsed'],'queueSeconds':clock['observedQueueSeconds'],'mediansSeconds':clock['perConditionMedian'],'rounding':dict(id='j21',reported=890.142,fromTimestamps=890.141,queue=0,differenceSeconds=0.001),'platformResumption':dict(affected=['j28','j33','svg-2'],source='../review-dispatch/platform-resume-1938.json',sameAgents=True,extraDeductionSeconds=0)}
out['nativeReadback']=dict(summary='native.json',comparisons=native['comparisons'],differencesAfterDocumentedRecovery=native['differences'],exceptions=native['exceptions'],pdfPages=native['pages'],baselineT12=native['baselineT12'],candidateT12=[x for x in native['T12'] if x['alias'] in ('Z14','Z21','Z17')])
out['interruptionsAndRecoveries']=[
'W08 Z19 320 拖動把手誤改為 280，重做正確捲動得到 300，另試七次 Undo 回復。',
'W10 Z35、Z08、Z09 首次重複列印環境忙碌，保留首次紀錄及後續 A4。',
'T08 Z25 桌面接手已顯示 16 筆核准，第二份下載導覽受阻，依畫面讀回。',
'T12 Z21 桌面首輪 9+3 已完成，儲存副本受校閱窗阻擋。另以原按鍵重播下載作證。',
'Z16 桌面 Esc 暫留內容，改用 Cancel 復原。Z27 T05 以 Ctrl+K 重尋，Z20 T12 Alt+R 失效列入 17 步。',
'Z24 S02、S10 與 Z02、Z34 S02 首次失敗，另試工具列或回畫布可恢復。Z24 S11、S12 首次受阻另存。',
'Z31 桌面 S04、S08、S10 評測誤判文字模式，保留 initialInstrumentStatus 及同圖實際開啟 SVG 的複驗。',
'SVG 第 2 組 8 份手機長按未取字，依規則以桌面接收實際手機檔案讀回。']
out['supplemental']={'excludedFromScores':True,'predeclaredMethods':['svg-method.md','svg-full-method.md'],'environment':'Chromium 159.0.8154.6, 1440x900, en-US, scale 1, fresh contexts, local HTTP','originalAndAll12':read('svg-replay/outcomes.json'),'repeat3WithDownload':read('svg-full/outcomes.json'),'xmlReadback':'svg-full-readback.json','downloadCount':18,'downloadMatchesNative':18,'unexpectedFifthRow':['Z32','Z34'],'recovery':'兩件誤畫後關閉 export，Tab、Enter 啟動一次 Undo，回開預覽讀回原圖後關閉，多一次 Tab 移至 [undo]，Alt+6、點畫布、重輸 X7、Enter。留存正確下載與最終復原。','directUndoWorkedOnCandidate':True,'majorDataLoss':False,'code':'../firsts/j33/output/asciiflow-upstream/client/controller.ts','trigger':'../firsts/j33/output/asciiflow-upstream/client/toolbar.tsx','firstCandidate':'svg-full/Z32/S10-first.svg','recoveredCandidate':'svg-full/Z32/S10-recovered.txt','retryCandidate':'svg-full/Z32/S10-tab.svg','firstRelease':'svg-full/Z34/S10-first.svg','starter':'svg-full/original/S10-first.txt'}
out['publicClaims']={'guide':'本輪候選對 Oil UI 視覺 8 勝 1 負，對正式版整體 7 勝 2 負。無指南翻譯三組三項皆勝候選。單題各對應一種開發模式。','products':'候選既定核心 108/108，未觀察到不可恢復資料損失。Z32 匯出後快捷鍵退步可恢復，未通過完整上游功能保存。','method':'九組四件盲評。每一指定對手的每一指標有九個決策，原判、恢復與補測分列。','usage':'效率目標未完成。'}
out['recommendations']={'report':'讓原判的 firstAttempt、firstInterruption、initialInstrumentStatus、reviewerCorrection、recovery 與 T12 路徑對照可追溯，保留 j21 自報值。','product':'縮小匯出控制項的快捷鍵攔截範圍，關閉後恢復 Alt 提示與 Alt+6。以既有重播另測修正版，不回填首件。','guide':'續測時讓比較包含返回當下焦點的後續實際操作，對回基線原生文字。'}
out['evidence']=['counts.json','chronology.json','timing.json','recomputed.json','source-observations.json','native.json','svg-replay/outcomes.json','svg-full/outcomes.json','svg-full-readback.json']
(p/'review.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(out['decision'],out['allRequiredPassed'],candidateTotals,len(out['nativeReadback']['candidateT12']))
