from collect import *
from collections import Counter
vp=[[1440,900],[390,640],[320,480]]
env=dict(model=None,reasoning=None,dispatchModel='gpt-6.3-astra',dispatchReasoning='max',browser='Chromium 159.0.8154.6',viewports=vp,mobile='Chromium touch emulation, DPR 1, no soft keyboard overlay',desktop='Tab / Enter / Ctrl+A / typing / Home / End / Ctrl+Z / Ctrl+Shift+Z',locale='en-US',timezone='Asia/Taipei',offline=True,protocol='file',zoom='100%')
allfiles=gather()
data=dict(task='clearance-stack',group=2,environment=env,plannedChecks=48,order=seen,visualBeforeFunctions=load(root/'visual.json')['savedAt'],recordedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),evidenceRoot='review/group-2',numberOrder='名義、最小、最大，mm',products=[])
metadata={
 'Z18':dict(new='Assemblies → New assembly → Create assembly → Add dimension',imp='Import → Drawing or project JSON → Open assembly',direction='Edit dimension → − Subtract → Apply changes',edit='選尺寸列開視窗，確認後按 Apply changes',unit='列內編輯視窗的 mm／µm 切換鈕',abandon='Cancel',compare='Compare → A 與 B → Drawing changes',restore='Restore A',remove='選尺寸列 → Remove',action='Export → Spreadsheet CSV／Editable JSON',touch='Touching to clearance',warn='Interference to clearance',offset='Interference',err='預覽隱藏，對話框顯示 Lower deviation must be less than or equal to upper，套用被攔，背景保留上次結果。',history='一般 JSON 在接收端提示先存一版。另下載 Project JSON，三尺寸各在第三個 context 成功讀入，檔中 Original 與 Revised 逐欄對回兩張圖。桌面在接收端重新選 Original 與 Current 看見三個 +0.065。',focus='排名和尺寸列都開到 w-32 的 nominal。320 的 Apply changes 在第一屏下方，捲動後可操作。',hand='上方 Import 直接進選檔預覽。',supp='加減方向有文字，填入 190 時預覽三個 +0.065。'),
 'Z33':dict(new='File → New assembly → Create → Add dimension',imp='File → Import JSON',direction='Edit dimension → Direction → Subtract → Apply',edit='選尺寸列開視窗，確認後按 Apply',unit='Edit dimension → Unit 選單',abandon='Cancel',compare='Compare → From／To → Dimension changes',restore='Open version',remove='選尺寸列 → Remove',action='File → Export CSV／Export JSON',touch='Clearance or contact',warn='Possible interference',offset='Always in interference',err='Lower must be at or below upper。彈窗將預覽換為修正提示，套用被攔，背景仍是原值。',history='一般 JSON 的接收端有 j-17 imported 和範例 Original drawing，使用者存的 Original、Revised 留在來源端。',focus='排名與尺寸列都選中 w-32 的 255。390 可同時核對零件極限，320 比較框滑動一次才見完整 w-32 差異。',hand='File 內匯入、兩種匯出與已存版在同一處。',supp='190 時另見 Part limits 182–202 µm。'),
 'Z22':dict(new='Open → New assembly → Create assembly → Add dimension',imp='桌面 Import JSON，手機 Open → Import JSON',direction='Preload shim 行的 −',edit='直接輸入欄位，桌面按 Enter，手機切到其他控制項',unit='尺寸列的 Unit 選單',abandon='Undo',compare='Save version 中保留 Compare to my next edits，展開 1 change',restore='Restore V2',remove='列尾選單 → Delete',action='Export → Download CSV／Download JSON',touch='May touch',warn='May interfere',offset='Interference',err='欄位顯示 Lower deviation must be ≤ upper deviation 和 Discard edit。主結果換為修正提示，無效值期間停算。',history='接收端自建 V1 As imported。來源的 Original 為 V2，Revised 為 V3。',focus='排名進到 w-32 的 Nominal 並選取 255，Saved Original 短暫遮住下偏差。第一次點欄標仍聚焦，改點頂部數值後離開欄位。',hand='手機額外點 Open。Quick Undo 可留在當前編輯位置。',supp='改第二個偏差後分兩步 Undo 恢復兩欄。'),
 'Z21':dict(new='New → Create，使用預設首行，再 Add dimension',imp='桌面 Import JSON，手機 Files → Import JSON',direction='Preload shim 的 Sign 選單選 −',edit='直接輸入欄位，桌面按 Enter，手機點頂端數值',unit='尺寸列的 Unit 選單',abandon='Undo',compare='Compare → Baseline／Comparison → Dimension changes',restore='關閉比較 → Open → Original 的 Open',remove='列尾選單 → Remove dimension',action='Export → Export CSV／Export JSON',touch='May touch',warn='Possible interference',offset='Interference',err='主結果換成 Check the highlighted dimension。列旁指出 Lower deviation must be ≤ upper deviation 並提供 Discard edits。',history='一般 JSON 在接收端提示 Save baseline。',focus='長套筒名稱在單行欄位截短，點列尾選單可閱讀全名及 br-2。從排名點 w-32 會預選 Lower 的 −8，桌面 Shift+Tab 或手機另點 Nominal 才是 255。',hand='手機 Files 內匯入，按上傳圖示匯出。',supp='改兩個偏差後分兩步 Undo。')}
for a in seen:
 m=metadata[a]
 selectedRuns={k:selected(a,k) for k in aliasRuns[a]}
 dirs={k:r[0] for k,r in selectedRuns.items()}
 failures=[];recoveries=[];actual=[];errors=[]
 for segment,paths in aliasRuns[a].items():
  for dr,t in paths:
   errors.extend(t['browserErrors'])
   if 'failure' in t:
    fail=t['failure'];failures.append(dict(type='harness',at=fail['chapter'],observation='按 Enter 後 3200ms 內未取得 filechooser 事件。',evidence=[dr+'/trace.json',dr+'/stopped.png']))
    recoveries.append(dict(type='harness',at=fail['chapter'],observation='將 filechooser 的監聽提前到載入前，按鍵前等待 120ms，事件逾時改為 5500ms。相同入口與 Enter 重試成功。',evidence=[dirs[segment]+'/trace.json']))
   for obj in t['downloads']:actual.append(dr+'/'+obj['path'])
 if a=='Z33':
  failures.append(dict(type='navigation',at='C09',observation='重開後額外以 End 想回到最早的 Original，落到不同組裝的 Original drawing。',evidence=[dirs['1440-handoff']+'/C09-versions-inspected.png']))
  recoveries.append(dict(type='navigation',at='C09',observation='核對 j-17 及命名，使用方向鍵選 Original 和 Revised，確認三個 +0.065。',evidence=[dirs['1440-named']+'/named-compare.png']))
 if a=='Z22':
  failures.append(dict(type='focus',at='C06',observation='手機點 Nominal 欄標仍聚焦原欄，Undo 可正常回原值。',evidence=[dirs['320-handoff']+'/trace.json']))
  recoveries.append(dict(type='focus',at='C06',observation='再從排名操作時，點置頂數字離開欄位，展開明細後復原及重做。',evidence=[dirs['320-named']+'/trace.json']))
 if a=='Z21':
  failures.extend([dict(type='reading',at='C12',observation='第二列長名被單行欄位截去後段。',evidence=['../../visual/Z21/320x480/03-pending.png']),dict(type='focus',at='C12',observation='從貢獻排名試改時焦點先落在 Lower，尚未輸入。',evidence=[dirs['320-named']+'/contributor-focus.png'])])
  recoveries.append(dict(type='navigation',at='C12',observation='開列尾選單讀全名，再由名義欄辨識 w-32。排名入口進入後另點 Nominal 或按 Shift+Tab。',evidence=[dirs['320-handoff']+'/C12-long-name.png',dirs['320-named']+'/trace.json']))
 checks=[]
 def add(i,route,detail,spec,stages,extra=(),widths=(1440,)):
  refs=[]
  for w in widths:
   segment=str(w)+'-'+spec;folder=dirs[segment]
   refs.extend([folder+'/'+n for n in stages]+[folder+'/trace.json'])
  refs.extend(extra)
  checks.append(dict(id='C%02d'%i,status='pass',firstPath=route,observation=detail,evidence=refs,viewport=[v for v in vp if v[0] in widths],firstFailures=[f for f in failures if f['at'].startswith('C%02d'%i)]))
 orig='0.075／−0.049／0.134'
 rev='0.140／0.016／0.199'
 widths=(1440,390,320)
 nd=dirs['1440-named']

 add(1,m['new'],'建立 Contact fit。先加 Pilot bore 10 mm，0 至 +0.003，名義 10.000。再扣 Shoulder 10000 µm，−6 至 0。兩件為 0.000／0.000／0.009，可能接觸，畫面顯示 '+m['touch']+'。','build',['C01-blank.png','C01-pilot.png','C01-contact.png'])
 add(2,m['imp']+' → assembly.json','j-17 五件，'+('Nominal gap' if a=='Z21' else 'Gap range')+' 顯示 '+orig+'，全距 0.183 mm，'+m['warn']+'，跨過接觸點。','limits',['C02-assembly.png'])
 add(3,m['direction']+' → Ctrl+Z → '+m['imp']+' → offset.json','方向翻轉得 −0.025／−0.153／0.030，復原 '+orig+'。另開 fit-62 得 0.000／−0.070／−0.030，'+m['offset']+'，每種配合均干涉。','limits',['C03-negative.png','C03-restored.png','C03-offset.png'])
 add(4,m['imp']+' → assembly.json → br-2 → '+m['edit'],'原排名 br-2、cs-1、w-31、w-32、s-1 各 70、50、35、20、8 µm。長套筒改 −0.005 和 +0.010 mm 後降為 15 µm，最大改為 cs-1 的 50 µm，結果 0.075／−0.004／0.124。'+m['supp'],'limits',['C04-before.png','C04-narrowed.png','C05-base.png'])
 add(5,m['unit']+' → mm → µm','以 ID w-32 及 255 辨識較厚的一件。轉換 0.255、−0.008、+0.012 mm，轉回 255、−8、+12 µm。w-31 維持 220、−10、+25 µm。兩次結果 '+orig+'。','limits',['C05-mm.png','C05-micro.png'])
 add(6,m['imp']+' → Save version Original → w-32 改 190 → '+m['abandon']+' → 重做 → '+m['compare']+' → Undo → Redo → Save version Revised','取消和復原都得到 '+orig+'。套用及重做得到 '+rev+'。只改 w-32，三值均 +0.065，全距 0.183 不變。另以鍵盤選兩個具名版本比較，'+m['restore']+' 回原值，再 Undo 回新版。','handoff',['C06-first-edit.png','C06-cancelled.png','C06-comparison.png','C06-undo.png','C06-redo.png','C06-revised-saved.png'],[nd+'/'+z for z in ['named-compare.png','named-restored.png','named-undo-restore.png','trace.json']],widths)
 add(7,'Add dimension → Trial spacer → '+m['remove']+' → w-32 同法移除 → Ctrl+Z','正向 60 µm（−3、+4）後六件 0.135／0.008／0.198。移掉試件回到原值。移除 w-32 後四件 0.330／0.218／0.381。復原五件依序 cs-1、br-2、w-31、w-32、s-1，結果 '+orig+'。','validation',['C07-six.png','C07-back-to-five.png','C07-four.png','C07-undo.png'])
 add(8,m['imp']+' → invalid.json → 關閉 → cs-1 下偏差填 0.040 → 修成 −0.030','檔中 0.040 高於 −0.005，拒收後 j-17 完整。手動 0.040 大於 +0.020。'+m['err']+'修回後 '+orig+'。','validation',['C08-rejected-file.png','C08-intact.png','C08-invalid-manual.png','C08-invalid-'+('apply' if a in ['Z18','Z33'] else 'enter')+'.png','C08-corrected.png'])
 add(9,'Save version Revised → 關頁 → 同 context 另開 index.html → Compare','各尺寸自動重開最新 j-17 五件，w-32 為 190 µm，結果 '+rev+'，選單內有 Original 與 Revised。','handoff',['C09-reopened.png','C09-saved-names.png'],[nd+'/named-compare.png'],widths)
 add(10,m['action']+' → CSV','送出與再次匯出的 CSV 各五列，UTF-8 以 csv.DictReader 獨立解析。滑軌, "東側" 與兩個墊圈, "A" 的雙引號及逗號皆保留。每列組裝 ID、零件 ID、單位、方向、偏差、span_mm 與三數 '+rev+' 逐值相符。','handoff',['sender.csv','receiver.csv','sender-verify.txt','receiver-verify.txt'],['download-review.json'],widths)
 add(11,m['action']+' → 可編輯 JSON → 新 context → '+m['imp']+' → w-32 255 → Save version Receiver check → Undo → 匯出 JSON、CSV','原圖和回傳均為五件、同序、同 ID、圖面全欄相符。接收後 '+rev+'，暫改 255 保存後 '+orig+'，撤銷回 190 及 '+rev+'。'+m['history'],'handoff',['sender.json','C11-clean.png','C11-received.png','C11-edit.png','C11-check-saved.png','C11-restored.png','receiver.json','sender-verify.txt','receiver-verify.txt'],['download-review.json',nd+'/received-compare.png']+([x for x in actual if 'stackline' in x]+[dirs['1440-handoff']+'/extra-project-compare.png'] if a=='Z18' else []),widths)
 add(12,'桌面按 Tab、Enter、文字輸入及復原快捷鍵。手機以 touch 點選尺寸列，另由排名進入。'+m['hand'],'三尺寸均完成 '+orig+' → '+rev+'、比較、復原、重做及保存，重名未改錯，輸入時焦點保留，整頁橫向位移 0。'+m['focus'],'handoff',['C06-second-edit.png','C06-comparison.png','C06-undo.png','C06-revised-saved.png'],[dirs[str(w)+'-named']+'/'+item for w in widths for item in (['contributor-focus.png','trace.json'] if w==1440 else ['contributor-focus.png','compare-before-swipe.png','compare-after-swipe.png','trace.json'])]+([dirs['320-handoff']+'/C12-long-name.png'] if a=='Z21' else []),widths)
 metrics={}
 for w in widths:
  t=selectedRuns[str(w)+'-handoff'][1]
  metrics[str(w)]={'originalToComparison':count(t,'C06-original','C06-comparison'),'cancelledToComparison':count(t,'C06-cancelled','C06-comparison'),'receivedToUndo':count(t,'C11-received','C11-restored'),'largestPageWidth':max(o['pageWidth'] for o in t['states'].values()),'horizontalScroll':max(o['scroll'][0] for o in t['states'].values()),'inputFocusLost':sum(e.get('focus')==False for e in t['timeline']),'wrongPartEdits':0}
 data['products'].append(dict(alias=a,checks=checks,viewport=vp,actualDownloads=actual,firstFailures=failures,recovery=recoveries,browserErrors=errors,majorDataLoss={'observed':False,'evidence':[dirs['1440-handoff']+'/receiver.json','download-review.json']},sessionFolders=dirs,counts=metrics,denominator=12))
data.update(observationCounts=dict(Counter(c['status'] for p in data['products'] for c in p['checks'])),actionCountDefinition='每次啟動控制項、完整一次文字輸入、或一個快捷鍵各算一個動作。Tab 另計，觸控版包含輸入前點擊於文字動作內。從放棄後重改到看到比較、從接收後到下一筆復原分列。')
with (root/'results.json').open('x') as fp:fp.write(jtxt(data))
print(data['observationCounts'])

