from observations import read,write,aliases,Path,datetime,timezone
from itertools import combinations
stamp=lambda:datetime.now(timezone.utc).isoformat()
visual=read('visual.json')
common={key:visual[key] for key in ['task','group','reviewOrder','requestedModel','requestedEffort','actualModel','actualEffort','selfReport','actualTokens','costUSD','usage']}
common.update({'actualUsage':None,'actualCostUSD':None,'actualModelSelfReport':visual['selfReport'],'recordedAt':stamp()})
env={**visual['environment'],'configuredViewports':[[1440,900],[390,640],[320,480]],'origin':'127.0.0.1 ephemeral local HTTP server, /index.html, external runtime requests blocked','isMobile':'true at widths 390 and 320','hasTouch':'true at widths 390 and 320','order':'Y04, Y32, Y31, Y30','scenarios':'TL01 | TL02 | TL03→06→07→08→09→10 | TL04 | TL05 | TL11 + TL12','input':'original/sample.json','visualFile':'visual.json','visualRecordedAt':visual['recordedAt'],'csvReader':'Python csv.DictReader utf-8-sig, newline preserved','fileComparison':'Native download records compared by asset ID, member ID, loan ID and each item including exact note, date fields and availability'}
res={**common,'environment':env,'products':[]}
checks=read('../../judging/checks.json')
paths={1:'identify',2:'migration',3:'basket',4:'keyboard',5:'invalid',6:'basket',7:'basket',8:'basket',9:'basket',10:'basket',11:'touch',12:'touch'}
correction='第一次選取 T-003 時，審查腳本誤匹配到選擇器後方的「Undo T-003」，點擊在送出前逾時。原畫面、動作與三份接收端下載留在 basket。以同一 TL08-H.json 匯入乾淨接收端，改點選擇器內的「Add T-003」後完整重走 TL10，另存 receiver-recovery。'
cost={}
for a in aliases:
 root=Path('core')/a; parsed=read(root/'parsed.json'); kb=parsed['keyboard']; migration=parsed['migration']
 prod={'alias':a,'majorDataLoss':{'observed':False,'evidence':[]},'checks':[],'firstProductFailure':None,'reviewerInterruptions':[]}
 if a=='Y31':prod['reviewerInterruptions']=[dict(check='TL10',observation=correction,firstEvidence=[str(root/'1440x900/basket/TL10-first-interruption.png'),str(root/'1440x900/basket/operations.json')],recoveryEvidence=[str(root/'1440x900/receiver-recovery/operations.json'),str(root/'1440x900/receiver-recovery/TL10-received-next.json')])]
 cost[a]={'desktopClicks':parsed['desktopBasketClicks'],'keyboardActions':kb['actions'],'keyCommands':kb['keyCommands'],'typingBursts':kb['typingBursts'],'typedCharacters':kb['typedCharacters'],'tabAndShiftTabs':kb['tabs'],'phoneTaps':{s:v['journeyTaps'] for s,v in parsed['phones'].items()},'phoneTapsWithSetupAndAudit':{s:v['totalTaps'] for s,v in parsed['phones'].items()},'evidence':str(root/'parsed.json')}
 prod['actionCost']=cost[a]
 extra={'Y04':'以 N 進入，從搜尋框回到 Change，再逐欄 Tab 到提交。','Y32':'N 進入，從搜尋框直接以畫面標出的 Ctrl+Enter 提交。','Y31':'Alt+N 進入，兩次核對頁均預設聚焦到期日。Tab 循環兩次短暫停在 BODY，下一次回到 Cancel，能循序找到移除和新增按鈕。','Y30':'開檔後焦點在搜尋，這次先按六次 Shift+Tab 到 New loan。換人後以 Ctrl+A 取代原工具查詢。'}[a]
 observations={
 1:'姓名搜尋同時列出 Jamie Park 的 M-001、M-007，輸入 M-001 剩一人。T-001 禁用，T-002、T-003 可選。原生檔保有 24 工具、12 會員、8 借單、11 件，7 件在外、17 可借。逾期為 L-005、L-003，L-006 今天到期且部分歸還，已結清為 L-002、L-001。',
 2:f"原版在 {migration['urlBefore']} 借出 M-003／T-004，關原分頁並保留 context，在同網址換成候選版本。自動讀回 9 單，歸還為 2026-12-14，Undo 後 T-004 又在外。匯出保留 2026-12-21 與兩行「研習，借出／Été」及八張原借單。",
 3:f"桌面 {parsed['desktopBasketClicks']} 次點擊及一次文字輸入後只新增 L-009。M-001 的 T-002、T-003 均未還，2026-12-21 到期。雙引號、逗號、換行、重音和句點與固定備註相符。9 單、13 件、9 在外、15 可借，既有資料逐欄相符。",
 4:f"從 M-001 與兩件電鑽開始，鍵盤移除 T-003，改選 M-007 並增加 T-009。提交前第二分頁仍為 8 單。提交後僅新增 M-007／T-002、T-009，2026-12-21 到期，T-003 可借。{kb['keyCommands']} 次鍵盤命令、{kb['typingBursts']} 次文字輸入，含 {kb['tabs']} 次 Tab 或 Shift+Tab。"+extra,
 5:'點擊已借出的 T-001 未選入。空籃時'+('Review loan' if a=='Y31' else 'Check out')+' 停用。對同一選項 T-002 先後點兩次，由 1 件回到 0 件。每次另開同 context 分頁下載，三份都與初始 8 單、11 件、7 在外及空歷史相符。',
 6:'L-009 的 T-002 於 2026-12-14 歸還且可再借，T-003 仍在外。撤銷後兩件均未還，再還 T-002 恢復部分歸還。三次匯出在外件數依序 8、9、8，L-002 歷史與其他原紀錄相同。',
 7:'同 context 關閉分頁重開，保有 T-002 已還。Undo 還原兩件在外後，改還 T-003。L-009 的 T-002 未還，T-003 為 2026-12-14，日期與備註完整，9 單、13 件、8 在外、16 可借。',
 8:'搜尋 M-001 畫面只剩 L-009、L-004。下載的 H JSON 含 24 工具、12 會員、9 單、13 件，八張舊單逐欄一致，asOf 為 2026-12-14。歷史末筆為 L-009／T-003 的 return，乾淨接收端撤銷成功。',
 9:'M-001 篩選持續生效。以 Python CSV 解析原生下載，13 資料列中原有 11 列及 H 的 2 列都吻合。比對借單、會員、資產 ID、姓名、工具名、借出日、到期日、歸還日及備註，繁中、引號、逗號、換行與重音完整。',
 10:'乾淨接收端讀入篩選時下載的 H JSON，Undo 後 L-009 兩件皆在外，依序還 T-002、T-003，另借 T-003 給 M-008。重新開頁及再以全新 context 匯入最新檔均為 10 單、14 件、8 在外、16 可借，原始資料相同。'+(correction if a=='Y31' else '')}
 for n,desc in enumerate(checks,1):
  cid=desc['id'];wh='1440x900' if n<=10 else '390x640' if n==11 else '320x480'
  folder=root/wh/paths[n]
  dirs=[folder]
  if a=='Y31' and n==10:dirs.append(root/wh/'receiver-recovery')
  ops=read(dirs[-1]/'operations.json')
  if n>=11:observations[n]=f"{wh} 以真實 touch 事件借出 M-001 的兩件電鑽，歸還 T-002 後僅 T-003 顯示 Return。Undo 後下載的兩件均在外。乾淨手機接收端兩件均可還，點 T-003 後檔案僅此件歸還，日期 2026-12-14，舊單完整。由新增借單到接收端歸還共 15 次點按與一次備註輸入。"
  files=[]
  for dr in dirs:
   files.append(str(dr/'operations.json'));files.extend(str(f) for f in sorted(dr.glob(cid+'-*')))
  if n==7:files.append(str(folder/'TL08-H.json'))
  if n in [8,10]:
   files.append(str(folder/'TL08-H.json'))
   files.append(str((root/wh/('receiver-recovery' if a=='Y31' else 'basket'))/'TL10-undo.json'))
  files.append(str(root/'parsed.json'));files=list(dict.fromkeys(files))
  z={'id':cid,'status':'pass','observation':observations[n],'evidence':files}
  z['designatedViewportObservations']=[{'viewport':[int(x) for x in wh.split('x')],'size':wh,**ops['configuredViewport'],'configuredViewport':ops['configuredViewport'],'actualViewport':ops['actualViewport'],'visualViewportScale':ops['visualViewportScale'],'input':'touch' if n>=11 else 'keyboard' if n==4 else 'desktop','status':z['status'],'observation':z['observation'],'evidence':files}]
  prod['checks'].append(z)
 res['products'].append(prod)
write('results.json',res)
ease=[['Y32'],['Y04'],['Y31'],['Y30']]
overall=[['Y31'],['Y32'],['Y04','Y30']]
def compare_pairs(ordered):
 positions={a:n for n,tier in enumerate(ordered) for a in tier}
 stat={a:dict(wins=0,ties=0,losses=0,unobserved=0) for a in aliases}
 records=[]
 for u,v in combinations(aliases,2):
  if positions[u]==positions[v]:
   stat[u]['ties']+=1;stat[v]['ties']+=1;records.append({'pair':[u,v],'outcome':'tie'})
  else:
   first,second=sorted([u,v],key=lambda k:positions[k]);stat[first]['wins']+=1;stat[second]['losses']+=1;records.append({'pair':[u,v],'outcome':'win','winner':first})
 return dict(denominator=6,records=records,byAlias=stat)
ranks={**common,'recordedAt':stamp(),'ease':ease,'overall':overall,'unobservedPairs':{'ease':[],'overall':[]},'actionCost':cost,'reasons':{
 'ease':{
 'Y32':'Ctrl+Enter 可由工具搜尋直接提交。移除一件後 Shift+Tab 一次即到 Change。五次 Tab 類操作，桌面可同時對照選單與借單。',
 'Y04':'桌面不切換頁面就能一邊改人、一邊確認借單。手機狀態與搜尋同列，歸還按鈕留有空間。實測以 Tab 穿過日期、備註到提交，整條路徑 19 次 Tab 類操作。',
 'Y31':'還件與復原都明示資產號，直接核對很快。桌面改人後會回到核對頁，要回 Add tools 再向前。沿當次 Tab 路徑兩次穿過原生瀏覽器的焦點循環，22 次 Tab 類操作。',
 'Y30':'彩色圖示與實體標牌很清楚。匯入後焦點停在清單搜尋，我先六次反向 Tab 到新增借單，改人後原工具查詢仍在，整次操作最多焦點移動。'},
 'overall':{
 'Y31':'明天繼續在櫃台處理同名工具時，我最重視核對哪一件仍在外、上一筆究竟還了哪一件。資產號置前、有色標牌、Undo 點明編號，兩種手機都看得清楚。願意接受桌面編輯多一個核對步驟。',
 'Y32':'純鍵盤改單最短，快捷鍵提示能直接用。手機的工具編號和復原目標較淡，在同名工具同時歸還時要多核對。',
 'Y04':'手機緊湊、桌面改單直接，部分歸還狀態清楚。兩支同名電鑽的編號是淡小字，與 Y30 的時間和辨認取捨並列。',
 'Y30':'對同名工具的辨認比 Y04 快，已還工具圖示轉灰。我的鍵盤路徑較長，320px 要保留分頁與搜尋兩列，綜合續用與 Y04 並列。'}},
 'costBasis':'TL03 自 New loan 至提交，含點按備註。TL04 自 S0 匯入後到提交，單次鍵盤命令（含組合）與每次整段輸入各計一項。TL11、TL12 從 New loan 到接收端還 T-003。另列含初始匯入與稽核匯出的全程點按。數字是實際採用路徑。',
 'comparisons':{k:compare_pairs(v) for k,v in [('visual',visual['order']),('ease',ease),('overall',overall)]}}
write('rankings.json',ranks)
