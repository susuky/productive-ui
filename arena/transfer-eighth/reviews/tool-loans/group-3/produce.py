import json
from datetime import datetime,timezone
from pathlib import Path
O=Path(__file__).resolve().parent
def read(p):return json.loads((O/p).read_text())
def save(name,v):
 with (O/name).open('x',encoding='utf-8') as f:json.dump(v,f,ensure_ascii=False,indent=2);f.write('\n')
v=read('visual.json')
meta={k:v[k] for k in ['task','group','reviewOrder','requested','model','effort','tokens','cost','selfReport','usage','environment']}
meta['environment']['browser']='Chromium 159.0.8154.6'
meta['environment']['keyboardAndTouch']='Desktop uses native keyboard for the loan, revision, correction and next member. File, filter and inspection controls also use clicks. Mobile controls use tap with native text fields and file picker.'
meta['environment']['network']='One local HTTP server at a time. Original and upgraded served successively to the same context and /index.html URL. Server origins are in per-check logs. All other runtime requests blocked.'
meta.update({'actualTokens':None,'costUSD':None})
results={**meta,'visualSavedAt':v['savedAt'],'products':[]}
correction={'firstIssue':'Y12 TL01、TL05 先讓含有查詢文字的搜尋欄接收 Escape。它清空查詢並保留視窗，遮住 Files，下一次點選因此逾時。','measurement':'TL05 初次查詢所有按鈕誤取清單底層 T-001 的 Return，findings 首欄顯示 unavailableDisabled=false。原始 unavailable 狀態的對話框 controls 已記載 T-001 disabled=true。','recovery':'在新 S0 重複相同動作，比對限於當前借出對話框的 T-001；改按可見 Cancel 結束查閱，逐次匯出 JSON。','impact':'初次中斷屬於檢視操作，候選產品保留紀錄。已保留首輪畫面與恢復檔，功能依兩次實際證據判定。','first':'core/Y12/1440x900/observations.json','replay':'core/Y12/1440x900-recovery/observations.json'}
cost={}
for a in v['reviewOrder']:
 r=read('core/'+a+'/parsed.json')
 intervals=r['attempts']
 keyboard=intervals['TL04'][-1]['keyboard']
 cost[a]={'keyboard':keyboard,'touch390':intervals['TL11'][-1]['taps'],'touch320':intervals['TL12'][-1]['taps']}
 migration='升級首次匯出和舊版內容完全相同。歸還後 Undo 保留全部舊欄位。'
 if a=='Y28':migration+='另外新增 redo，內容為 L-009 的 T-004 歸還。'
 obs=[
 '查 Jamie Park 出現 M-001 與 M-007，查 M-001 只剩該人。T-001 停用，T-002、T-003 可選。狀態列找到逾期 L-003、L-005，今日到期且部分歸還的 L-006，以及結案 L-001、L-002。匯出保留 24 件、12 人、8 單，7 件借出、17 件可用。',
 '舊版新借 M-003／T-004，12 月 21 日到期。依題末句點輸入「研習，借出」換行「Été.」。同一 context 關頁、同網址切換目錄再開，直接有 9 單。T-004 歸還日期為 2026-12-14，Undo 回到借出。'+migration,
 '一次提交新增 L-009，M-001 只借 T-002、T-003，兩件 returnedOn 皆 null。到期日 2026-12-21，備註兩行為 Bench repair, "blue" 及「Après la classe.」。8 筆舊單逐欄相符。共 9 單、13 項、9 件借出、15 件可用。',
 f'由 New loan 前至提交使用 {keyboard["operations"]} 個鍵盤動作，含 {keyboard["tabs"]} 次正反向 Tab。先移除 T-003，改選 M-007，加 T-009。草稿截圖與原生匯出顯示 T-002、T-009 到期日 2026-12-21，T-003 可借，歷史只有一次 checkout。',
 'T-001 在對話框中停用，查詢後按 Enter 未加入。空籃按鈕停用，Ctrl+Enter 未送出。第一次點 T-002 加入，再點取消選取。三份原生匯出都仍是 8 單、11 項，history 空白。',
 '只還 T-002，日期為 2026-12-14，T-002 可再借，T-003 仍借出。Undo 後兩件都借出，再還 T-002 恢復首次部分歸還狀態。三份檔案中 L-002 兩件舊歸還日期均未變。',
 '關閉分頁後重開仍為 T-002 已還。Undo 恢復兩件借出，改還 T-003，日期為 2026-12-14。H 共 9 單、13 項、8 件借出、16 件可用，原單、到期日和完整兩行備註均相符。',
 '以 M-001 搜尋，眼前只有 L-009、L-004。原生 JSON 含 12 人、24 件、9 單共 13 項，asOf 為 2026-12-14，T-002 在外、T-003 已還。歷史最後一筆是 L-009／T-003 歸還，在乾淨接收端實際復原成功。',
 '保持 M-001 篩選。Python csv.DictReader 獨立解析 13 筆，按借單、會員、資產、借出日、到期日、歸還日、備註逐項比對。原 11 筆及 H 的 2 筆一致，逗號、引號、換行、繁中與重音字完整。',
 '乾淨 context 匯入實際 H，Undo 後兩件都在外。逐件歸還 T-002、T-003 使 L-009 完成，再單借 T-003 給 M-008，新增 L-010。匯出、重開、再匯出相符，共 10 單、14 項、8 件在外、16 件可用。'
 ]
 for width,height in [(390,640),(320,480)]:
  obs.append(f'{width}×{height} 觸控操作。M-001 一次借兩件，T-002 單獨歸還後 Undo。實際傳送與新 context 收取的 JSON 皆為兩件在外；接收端點還 T-003 後只剩 T-002 在外，原始 8 單逐欄相同。借出 8 次點按，首次歸還、Undo、接收後歸還各 1 次。'.replace('；','。'))
 product={'alias':a,'majorDataLoss':{'observed':False,'evidence':[]},'checks':[]}
 for n,t in enumerate(obs,1):
  k=f'TL{n:02d}'
  attempts=intervals[k]
  z=attempts[-1]
  vp=z['viewport']
  wh=[1440,900] if n<11 else [390,640] if n==11 else [320,480]
  files=[]
  for event in attempts:
   files.extend([event['evidence'],*event['screens'],*[o['file'] for o in event['files'].values()]])
  files+=['core/'+a+'/parsed.json']
  if n==8:files+=['core/'+a+'/1440x900/10-undo-northbank.json']
  if len(attempts)>1:
   t+=' 初次 Escape 清除搜尋，改用 Cancel 後完成匯出。'
   files+=['evaluator-correction.json']
  fact={'status':'pass','observation':t,'evidence':files}
  sight={'viewport':wh,'width':wh[0],'height':wh[1],'configuredViewport':{'width':wh[0],'height':wh[1]},**vp,**fact}
  check={'id':k,**fact,'designatedViewportObservations':[sight]}
  if len(attempts)>1:check['firstObservationAndRecovery']=correction
  product['checks'].append(check)
 results['products'].append(product)
results['savedAt']=datetime.now(timezone.utc).isoformat()
save('evaluator-correction.json',correction)
save('results.json',results)
rank={**meta,'ease':[['Y28'],['Y12'],['Y09'],['Y29']],'overall':[['Y28'],['Y12'],['Y09'],['Y29']],'unobservedPairs':{'ease':[],'overall':[]},'costConvention':'TL04 的操作由樣本開啟後至提交為止。一次鍵盤組合或輸入整個 ID 各計一個動作。手機從 New loan 至接收端歸還，包含兩次點入日期和備註，排除測試取證用的額外匯出與系統檔案選擇。','actualActions':cost,'reasons':{
 'Y28':{'ease':'選工具後能直接輸入下一個 ID，手機複核在同一列放姓名、會員編號與更換入口。歸還和 Undo 後焦點留在該借單的實體工具，讀出名稱還包括借單 ID。','overall':'兩把同型工具的 ID 在挑選、複核、退還三處醒目，交班後重新辨認舊單最快。'},
 'Y12':{'ease':'Undo 上直接顯示上次動到的編號，部分歸還列標出還有幾件。更換查詢時在本次鍵盤路線多用了兩次 Ctrl+A。','overall':'接手時能快速核對上一個動作。手機工作台一列就能看狀態與搜尋，重開後仍看到待復原的編號。'},
 'Y09':{'ease':'改單的 23 個鍵盤動作最少，移除鍵有文字。歸還後焦點固定在 Undo，連續歸還別件須再次定位。','overall':'偏重前臺改單時好用。兩支相同電鑽並列時編號對比偏低，交班時要仔細重讀。'},
 'Y29':{'ease':'有鍵盤提示，選取後清空查詢。在 TL07 改還 T-003 後，焦點落到另一張單的 T-016，下一次操作前要重新核對。','overall':'處理同一張單時，焦點跳至別位會員的歸還控制，且桌面可見過淡的 Return 懸停字色。這些摩擦比少一次鍵盤動作更常影響核對。'}
},'savedAt':datetime.now(timezone.utc).isoformat()}
save('rankings.json',rank)
print(results['savedAt'],rank['savedAt'])
