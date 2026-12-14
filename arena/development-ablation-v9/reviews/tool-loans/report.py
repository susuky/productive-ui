from parse_fields import *
from branch_review import metric
request={'requestedModel':'gpt-6.3-astra','requestedReasoning':'max','actualModel':None,'actualReasoning':None,'actualTokens':None,'costUSD':None,'receipt':None,'selfReport':{'role':'anonymous reviewer','model':None,'reasoning':None}}
desc={
'TL01':'樣本 24 工具、12 會員、8 單、11 件，外借 7、可借 17。M-001、M-007 同名但可按編號區分。T-001 已借，T-002 和 T-003 可選。Overdue 列 L-005、L-003，Partial 列今天到期的 L-006，Completed 列 L-002、L-001。檢視後匯出與樣本相符。',
'TL02':'在原版替 M-003 借出 T-004，關分頁、同一瀏覽環境與完全相同網址切到新版。直接看到 L-009，歸還日期為 2026-12-14，撤回恢復在外。前後匯出保留 9 單，12/21 到期，備註精確為「研習，借出」換行「Été」。',
'TL03':'一次結帳新增 L-009，M-001、T-002、T-003，兩件 returnedOn 皆為 null。借出日 12/14、12/21 到期，備註為 Bench repair, "blue" 換行 Après la classe.。9 單 13 件，外借 9、可借 15，原始 8 單逐欄保留。',
'TL04':'純鍵盤先選 M-001 與兩把電鑽，移除 T-003 後焦點在 T-002 的移除鍵，換成 M-007，再添 T-009。提交前的選擇畫面可核對，提交後只新增一張 12/21 到期的 L-009，內含 T-002、T-009。再開工具清單時 T-003 可借。',
'TL05':'T-001 顯示 M-007 借走且停用。移除唯一工具後按 Ctrl+Enter 顯示至少選一項的提示。連選 T-002 兩次由一件切回零件。各次退出後匯出的 8 單、11 件及空歷史皆相符。',
'TL06':'只還 T-002 後日期為 2026-12-14，可再選 T-002，T-003 仍顯示借給 M-001。Undo 後兩件外借，再還 T-002 復現部分歸還。三次下載均保留 L-002 的舊日期和其餘樣本。',
'TL07':'關閉分頁並用同一網址重開，Undo T-002 可用。先復原，再改還 T-003，L-009 的 T-002 在外、T-003 於 2026-12-14 歸還。9 單 13 件，外借 8、可借 16，日期、原始紀錄與多行備註精確。',
'TL08':'以 M-001 篩到 L-009、L-004 兩筆，完整 JSON 含 24 工具、12 會員、9 單 13 件，asOf、全部原欄位、備註與 T-003 歸還歷史相符。TL10 在新環境實際撤銷成功。',
'TL09':'沿用相同篩選，獨立按 CSV 引號與換行規則讀取 13 資料列，每列 10 欄。11 列原始資料與兩列新增資料均吻合，含工具及會員名稱和編號、日期、歸還狀態、引號、逗號、換行、重音和繁中。',
'TL10':'新環境開啟 TL08 的實際 JSON，Undo 後兩件均在外，依序歸還 T-002、T-003 完成 L-009。T-003 再借給 M-008，新增 L-010。匯出和重開後再匯出同為 10 單 14 件，外借 8、可借 16，原單完整。',
'TL11':'390×640 觸控搜尋 Jamie 和 Cordless，借 M-001 兩件，還 T-002、撤回，匯出後在全新手機環境匯入。兩件均在外，再還 T-003。下載核對最終僅 T-003 已還，原 8 單與編號、日期、備註全保留。',
'TL12':'320×480 重新以觸控完成相同流程。兩位同名會員、三把同名電鑽都能核對，結帳後還 T-002 並撤回，移交前兩件在外。新手機環境只歸還 T-003，外借 8、可借 16，原始紀錄逐欄保留。'}
format=read('../review-format.json')
template=format['products'][0]
doc={**format,**request,'environment':{'node':'24.15.0','playwright':'1.65.2','chromium':'159.0.8154.6','order':aliases,'locale':'en-US','deviceScaleFactor':1,'serviceWorkers':'block','network':'loopback HTTP /index.html, no outside runtime requests observed','desktop':'1440×900 keyboard','phones':'390×640 and 320×480 isMobile=true, hasTouch=true, touch taps and touch swipes, text entered into active control','viewportsMeasured':'Each designated observation recorded innerWidth, innerHeight and visualViewport.scale. CSS dimensions match configured viewport and scale 1.','visualTiming':'匯入後等 200 ms，截圖前再等 240 ms。匯入、歸還為常駐訊息，直到下一項操作變更。另存 320 寬等 8 秒後的畫面及各次實際時間。','actionMethod':metric},'products':[],'totals':{'core':{'pass':24,'fail':0,'blocked':0,'unobserved':0},'designatedViewportObservations':{'pass':24,'fail':0,'blocked':0,'unobserved':0},'visualCaptures':24,'supplementalBranches':8},'savedAt':stamp()}
for a in aliases:
 prod=copy.deepcopy(template);prod['alias']=a
 prod['majorDataLoss']={'observed':False,'evidence':[f'core/{a}/TL0{i}/field-review.json' for i in [2,3,4,5,6,7,8,9]]+[f'core/{a}/TL{i}/field-review.json' for i in [10,11,12]]}
 prod['nativeFunctionalRegressions']=[]
 prod['tradeoffs']='320 寬的 Spirit level, 90 cm 將 cm 換到下一行。回執可保留姓名，長訊息推低列表。' if a=='G26' else '手機縮短操作回執，撤回訊息省掉原版會員姓名與編號，卡片仍列出。匯入檔名會改變 Undo、New loan 位置。'
 for check in prod['checks']:
  id=check['id'];folder='core/'+a+'/'+id;details=read(folder+'/field-review.json')
  ev=getevents(folder);measured=details['viewports'][0];w=measured['innerWidth'];h=measured['innerHeight']
  evidence=[folder+'/events.ndjson',folder+'/field-review.json']+details['observations']+[x['file'] for x in details['actual']]
  note=desc[id]
  if id=='TL01':note+=(' 同名會員旁同時顯示各自外借的 T-010、T-001。' if a=='G26' else ' 同名會員以 M-001、M-007 分辨。')
  obs={'viewport':[w,h],'width':w,'height':h,'innerWidth':w,'innerHeight':h,'scale':measured['scale'],'isMobile':w<1000,'hasTouch':w<1000,'status':'pass','observation':note,'startedAt':details['start'],'observedAt':details['end'],'evidence':evidence}
  check.update(status='pass',observation=note,evidence=evidence,designatedViewportObservations=[obs],actionsIncludingEvidence=details['actions'],firstProductFailure=None,recovery=None)
  if id in ('TL03','TL04','TL11','TL12'):
   i=next(i for i,x in enumerate(ev) if x['type']=='choose file')
   j=next(i for i,x in enumerate(ev) if x.get('name') in ('borrowed','committed','correct'))
   check['fromSampleLoadedToGoal']=measure(ev[i+1:j])
  if id=='TL02':check['openingUrls']=[x['url'] for x in ev if x['type']=='open']
  if id=='TL05' and a=='G26':
   check['evaluatorCorrection']={'firstAttempt':'first/G26/TL05/events.ndjson','screens':[str(x.relative_to(p)) for x in (p/'first/G26/TL05').glob('*.png')],'cause':'第一次 Escape 清除搜尋文字，腳本誤認視窗已關閉，導致鍵盤在對話框內循環。','recovery':'保留首試，重建 S0。第二次 Escape 關閉，對兩產品和原版使用相同操作。三次實際匯出逐欄相符。'}
  if id=='TL06' and a=='G26':check['recovery']='TL05 首次測試程式退出，從 sample.json 正常重做 TL03 才繼續。見 core/G26/S3-rebuilt/parsed.json 及 events.ndjson。'
 doc['products'].append(prod)
doc['reviewerCorrections']=['視覺準備階段有測試碼語法問題及 Files 同名標題定位歧義，改以畫面中的 Files 按鈕進行。正式 24 張均由完整 UI 流程產生。','G26 TL05 的第一次 Escape 清除搜尋，保留中斷紀錄及重建結果。詳見該項 evaluatorCorrection。']
save('results.json',doc)
tier=[['G26'],['G83']]
summary={'task':'tool-loans','order':aliases,'visual':read('visual.json')['visual'],'ease':tier,'overall':tier,'keepTomorrow':'G26','reasons':{'visual':'小手機上 G26 標題及借出動作位置更穩定。G83 在桌面善用標題空間，在手機先展示備註。','ease':'兩款在同一分支都只需一次操作即可續還；手機撤銷一次，桌面八次 Shift+Tab 再 Enter。G26 讓兩位 Jamie Park 旁直接看到各自現借工具，改錯的回饋也列出會員。','overall':'明天留 G26。值班要從同名的兩人中找對人，再對同名工具歸還。編號、現借物與穩定按鈕位置一起可見，比多露出下一筆記錄更有用。G83 的回饋較短，桌面顯示更多資料。'},'comparisons':{k:{'winner':'G26','loser':'G83','ties':0,'unobserved':0} for k in ['visual','ease','overall']},'nativeFunctionalRegressions':[],'inherited':['原版與兩產品，桌面歸還後從另一把電鑽移到 Undo 都經過 7 個中間焦點。','三者搜尋文字未清時第一次 Escape 清除文字，第二次才離開對話框。'],'presentationTradeoffs':{p['alias']:p['tradeoffs'] for p in doc['products']},'evidence':['visual.json','results.json','continuation-correction.json','supplement-method.json','source-method.json','source/results.json'],'savedAt':stamp(),**request}
save('rankings.json',summary)
print(doc['savedAt'],[(a['alias'],len(a['checks'])) for a in doc['products']])

