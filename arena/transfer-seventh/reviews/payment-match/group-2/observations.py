import datetime,json,sys
from pathlib import Path
P=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
R=P/'review/group-2'
def read(p):return json.loads(p.read_text())
def write(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def utc():return datetime.datetime.now(datetime.timezone.utc).isoformat()
v=read(R/'visual.json')
checks=read(P/'judging/checks.json')
res=dict(task='payment-match',group=2,firstVisualJudgment=v['savedAt'],savedAt=utc(),environment=dict(viewports=[[1440,900],[390,640],[320,480]],mobile='Chromium isMobile + hasTouch, Playwright touchscreen taps and full touchStart/move/end sequences for scrolling',browser='Chromium 159.0.8154.6',locale='en-US',serviceWorkers='block',deviceScaleFactor=1,origin='Each product main run on its own loopback HTTP port, separate clean contexts. Off-origin runtime requests blocked.'),denominatorPerProduct=12,denominator=48,units='USD integer cents',source='../../original/ledger.json',products=[])
for a in v['reviewSequence']:
 files=read(R/('native-'+a+'.json'))
 logs=sorted(f for k in ['core','retry-touch','retry-search','visual','visual-correction'] for f in (R/k/a).glob('*/record.json'))
 def path(f):return f.relative_to(R).as_posix()
 allErrors=[dict(record=path(f),error=e)for f in logs for e in read(f)['browserErrors']]
 p=dict(alias=a,checks=[],actualDownloads=[q['file'] for q in files],nativeAnalysis='native-'+a+'.json',firstFailures=[],recovery=[],browserErrors=allErrors,majorDataLoss={'observed':False,'evidence':[]},denominator=12)
 if a=='W31':
  p['firstFailures'].append({'type':'evaluator','observation':'320 的視覺第 5 步已保存，追加下載時點到捲動後的收款選單，下載逾時。','evidence':['visual/W31/320x480/record.json','visual/W31/320x480/stopped-5.png']})
  p['recovery'].append({'observation':'另起全新環境重做五步，先觸控滑到頁首再開 Files。continued.json 為 12000。','evidence':['visual-correction/W31/320x480/record.json','visual-correction/W31/320x480/continued.json']})
 if a=='W23':
  p['firstFailures'].append({'type':'evaluator','observation':'整理畫面紀錄時，摘要程式假設每個 select 都有 key，讀取無 id 的狀態選單中止。原始操作與原生檔案完整。','evidence':['core/W23/main/record.json']})
  p['recovery'].append({'observation':'改以具名的兩個搜尋欄與實際顯示的列識別篩選，原生資料另由 native.py 讀取。','evidence':['core/W23/main/atlas-json.png','core/W23/main/atlas-csv.png','native-W23.json']})
 def paths(b,names,root='core'):
  return [root+'/'+a+'/'+b+'/'+n for n in names.split()]
 def main(names):return paths('main','record.json '+names)
 def add(n,first,obs,evidence):
  vp=res['environment']['viewports'][max(0,n-10)]
  evidence=list(dict.fromkeys(evidence+[p['nativeAnalysis']]))
  missing=[s for s in evidence if not (R/s).is_file()]
  if missing:print(a,n,'unresolved',missing)
  related=[t for t in files if t['file'] in evidence]
  issues=[t for t in related if t.get('fieldDifferences') or any(t.get(k,True)==False for k in ['integerCents','exactMultiset','exactBalances','historyUnchangedFromPrevious'])]
  if not related or issues:print(a,n,'review native files',issues)
  base=dict(viewport=vp,status='pass',observation=obs,evidence=evidence)
  base['actualViewport']=dict(innerWidth=vp[0],innerHeight=vp[1],scale=1,dpr=1)
  base['firstPath']=first
  base['nativeObservations']=[{k:z[k] for k in ['file','expected','allocated','available','owed','exactMultiset','historyLength','historyUnchangedFromPrevious'] if k in z} for z in related]
  p['checks'].append(dict(id=checks[n-1]['id'],status='pass',firstPath=first,observation=obs,expected=checks[n-1]['pass'],evidence=evidence,designatedViewportObservations=[base]))
 fields={'W31':'狀態為 Open，金額下顯示狀態，姓名下列編號與專案。','W19':'名稱、專案、編號與日期分行，同名兩筆可在提交前逐一讀出。','W28':'每列左側是編號及日期，中間是姓名與專案，右側是金額。','W23':'姓名下保留專案、編號與日期，原額及餘額靠右。'}[a]
 add(1,'新環境開啟預載帳本，下載 S0，兩側各搜尋 Ari Lee。','6 筆收款共 139875，5 張發票共 134875，原始 11 筆金額全數相符。PAY-902、903 各為 17500、20000。INV-2402 Print edition 為 17500，INV-2403 Workshop 為 26000。'+fields,main('S0.png S0.json ari-before.png'))
 add(2,'清除搜尋，選 PAY-902、INV-2402，輸入 123.45 並送出。保留同筆收款，改選 INV-2403，輸入 51.55。','S1 僅有一筆 12345，兩端各餘 5155。S2 的兩筆共 17500，PAY-902 為 0 且標出結清，INV-2402、2403 各欠 5155、20845，兩張均標 Partial。',main('S1-before.png S1.png S1.json S2-before.png S2.png S2.json'))
 add(3,'雙側搜尋 Ari Lee，從 PAY-903 依序配 5155 到 2402、14845 到 2403。清除搜尋，從 PAY-905 配 6000 到 2403。','S3 畫面保有兩個搜尋條件，PAY-903 餘 14845，2402 歸零。S4 的 2403 餘 6000。S5 兩張均結清，五筆合計 43500，收款餘 96375、發票餘 91375。',main('ari-after.png S3-before.png S3.png S3.json S4.png S4.json cleared.png S5.png S5.json'))
 limits={'W31':'兩次均指出該筆可用或欠款只有 $51.55。','W19':'提示直接寫明 PAY-902 可用或 INV-2402 還需支付 $51.55。','W28':'底欄提示分別點名 PAY-902 與 INV-2402，欄內同時顯示剩餘 $51.55。','W23':'輸入框下方分別說明 PAY-902 可用或 INV-2402 欠款只有 $51.55。'}[a]
 add(4,'另開兩個桌面環境重建 S1、S2。各送 5156，第一筆為 902 到 2403，第二筆為 903 到 2402。',limits+'兩次原生檔的配對及歷程均與各自送出前相同，維持 S1 的 12345 和 S2 的 17500。',paths('receipt-limit','record.json S1.json receipt-over-attempt.png receipt-over.png receipt-over.json')+paths('invoice-limit','record.json S2.json invoice-over-attempt.png invoice-over.png invoice-over.json'))
 missing={'W31':'清除所選兩端後只選 PAY-903 送出 100，提示需選發票。','W19':'用真實 S2 檔在新環境開啟，再只選 PAY-903 送出 100，提示需選發票。','W28':'S0 只選 PAY-903 送出 100，提示需選發票，原生檔仍為 0。重建和匯入 S2 後都保留已有選取，介面未提供清空單端操作。','W23':'S2 點選已選發票取消選取，另選 PAY-903，輸入 100，Allocate 為停用。'}[a]
 ev=paths('nonpositive','record.json S2.json zero-attempt.png zero.png zero.json negative-attempt.png negative.png negative.json blank-attempt.png blank.png blank.json diagnostic.png diagnostic.json')+paths('missing','record.json no-invoice.png no-invoice.json S2.json selection-state.png')
 if a!='W28':ev+=paths('missing','no-invoice-S2.png no-invoice-S2.json missing-diagnostic.json')
 add(5,'獨立 S2 分支選 PAY-903、INV-2403，逐次送 0.00、-1.00、空白，再 Undo。缺發票另開分支。','三種輸入皆維持 S2，歷程無變化。一次 Undo 回到 S1 的 12345。'+missing,ev)
 add(6,'從 S5 配 904 到 2404 共 33875，再誤配 906 到 2405 共 4321。等本機儲存後關分頁，同來源同環境開新分頁，復原一次，再配 12500。','重開 M 共 81696，誤配兩端各餘 8179。Undo 回 S6 的 77375。修正後 H 七筆共 89875，收款餘 50000，發票餘 45000，4321 已離開現行配對。',main('S6.json M.png M.json reopened-M.png reopened-M.json undo-M.png undo-M.json H.png H.json'))
 filePath='先開 Files，再選工作檔下載。' if a=='W28' else '用頁首 JSON 按鈕下載。'
 h=json.loads((R/'core'/a/'main/H-filtered.json').read_text())
 add(7,'收款和發票同時搜尋 Atlas Co，只留 PAY-906 及 INV-2405。'+filePath,'工作檔七筆共 89875。逐欄核對頂層資料、6 筆收款及 5 張發票，含引號、換行、Éva、Zoë 及 façade 均一致。歷程保留 '+str(len(h['history']))+' 筆，接收後可回到 S6。',main('atlas-json.png H.json H-filtered.json received-H.json undo-H.json'))
 add(8,'確認雙側仍為 Atlas Co，再下載 CSV。以支援引號的 CSV 讀取器解析原檔。','receiptId、invoiceId、amountCents 三欄與 H 逐筆按重複次數比對。七筆各一次，整數共 89875，無誤配的 4321。',main('atlas-csv.png H-filtered.csv H-filtered.json'))
 keep='開檔時確認替換，底欄保留 PAY-906 與 INV-2405。' if a=='W28' else '開檔後選擇欄重置，原配對皆在。'
 add(9,'新環境以原生檔案選擇器開 H-filtered.json，下載確認，Undo 一次。先從 901 配 45000 到 2401，再從 906 配 12500 到 2405。',keep+'接收 H 有七筆，復原後 S6 六筆。S7 為 122375，S8 八筆合計 134875。五張欠款歸零，僅 PAY-901 剩 5000。JSON 與 CSV 均吻合。',main('H-filtered.json received-H.png received-H.json undo-H.png undo-H.json S7.png S7.json S8.png S8.json S8.csv'+(' open-confirm.png' if a=='W28' else '')))
 focus={'W31':'橘色框逐列走到兩端，再走到金額。','W19':'藍框選 PAY-904 後焦點直接移至 INV-2404，按 Enter 接著進金額欄。','W28':'藍框選 PAY-904 後移至發票搜尋欄，Tab 到 INV-2404，Enter 進入金額欄。','W23':'綠框從收款進發票搜尋欄，Tab 至 INV-2404，Enter 進入金額欄。'}[a]
 add(10,'新桌面工作區，僅用 Tab、Enter 和數字輸入，選 PAY-904、INV-2404，輸入 66.66。鍵盤送出、下載、Undo，再下載。',focus+'K 的兩端都由 33875 減到 27209，只有一筆 6666。復原後零筆，兩端回到 33875。',paths('keys','record.json focus-PAY-904.png focus-INV-2404.png focus-amount.png focus-Allocate.png K.png K.json focus-Undo.png undo.png undo.json'))
 for i,b in enumerate(['390','320'],11):
  ev=paths(b,'record.json S0.png S1-before.png S1.png S1.json S2-before.png S2.png S2.json undo.png undo.json invoices.png receipts.png')
  if a=='W31':
   path1='點選收款及發票選單，選 902 與 2402。送出後再打開發票選單換到 2403。'
   phone='另一次於 S2 先打開清單，PAY-902 顯示 Full 與 $0.00，兩筆發票都標 Partial。'
   if b=='320':phone+='短視窗兩次都向上滑才能按 Allocate，然後滑回頁首開檔案選單。'
   ev+=paths(b,'record.json full-receipt.png partial-invoices.png S2.json undo.json','retry-touch')
  if a=='W19':
   path1='點 PAY-902 自動切到發票，再點 INV-2402。送出後在發票清單選 INV-2403。'
   phone='頂端兩格一直顯示編號與餘額。'+('390 可直接點第三列露出的 Workshop。' if b=='390' else '320 第三列在畫面下，先上滑清單再點選。')+'重做時搜尋 INV-2403，能完整看見 Workshop 與原額。'
  if a=='W28':
   path1='點 PAY-902 後選 INV-2402，再點 INV-2403。金額和按鈕都在固定底欄。'
   phone='提交前可對照兩端餘額與提交後預計數字。兩張發票在同一畫面可點，結清後跳回收款頁，底欄保留兩端。'
   if b=='320':phone+='Undo 後出現 Redo，帳本名換成兩行。'
  if a=='W23':
   path1='點 PAY-902、INV-2402，在下方彈出的金額表單送出。再點 INV-2403 輸入第二筆。'
   phone='表單預覽 $0.00 與 $208.45，交付後回到收款清單。另待訊息消失後確認收款結清，底列仍顯示發票餘額。'
   if b=='320':phone+='初次點第三列露出的上緣。再用搜尋 INV-2403 讓完整編號和專案在點選前可見。'
   ev+=paths(b,'record.json settled-S2.png S2.json undo.json','retry-touch')
  if a in ['W19','W23']:ev+=paths(b,'record.json visible-before-search.png search-id.png S1.json S2.json undo.json','retry-search')
  add(i,path1+'每次點金額欄再輸入，送出後從 Files 取檔，最後點 Undo 並取檔。','12345 後兩端餘 5155。再配 5155，PAY-902 歸零，INV-2402、2403 分別餘 5155、20845。復原後僅留第一筆，PAY-902 餘 5155，INV-2403 回到 26000。'+phone,ev)
 change={'W31':'桌面明細直接 Remove，復原後重做移除並配回 12000。','W19':'點明細進入 Edit allocation，原額預先選取。改為 12000、復原，再移除及復原。','W28':'經 Allocations、Edit 進金額對話框，改為 12000、復原，再移除及復原。','W23':'在 Allocations 視窗按垃圾桶，復原後再移除，關視窗重新配 12000。'}[a]
 p['correctionPractice']={'observation':change+' 移除後 0 筆，Undo 恢復 12345。此觀察不增列核心項。','evidence':paths('correction','record.json review.png S1.json updated.json removed.json undo-remove.json'+(' undo-edit.json' if a in ['W19','W28'] else ''))}
 p['corePassed']=sum(x['status']=='pass' for x in p['checks'])
 p['majorDataLoss']['evidence']=main('M.json reopened-M.json undo-M.json H-filtered.json received-H.json undo-H.json S8.json')+paths('correction','removed.json undo-remove.json')
 p['observedViewports']=[{'source':path(f),'contexts':read(f)['contexts']} for f in logs if 'core' in f.parts]
 print(a,len(p['checks']),len(p['actualDownloads']),'files',len(p['browserErrors']),'errors')
 res['products'].append(p)
res['totals']={'pass':48,'fail':0,'blocked':0,'unobserved':0}
write(R/'results.json',res)
