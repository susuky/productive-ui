from pathlib import Path
import json,datetime
now=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
load=lambda d:json.loads(Path(d).read_text())
v=load('visual.json')
meta={k:v[k] for k in ('task','group','reviewOrder','requested','actual','selfReport','usage','environment')}
meta.update({'actualTokens':None,'costUSD':None,'actualModel':None,'actualEffort':None})
meta['environment'].update({'SW01':'Desktop browser file chooser on index.html. Phone local source URL for both extensions. Separate fresh contexts, each followed by settings.html.','SW02':'Fresh workshop.sqlite context.','SW07':'Close the working tab, reopen index.html in the same origin and context.','SW10':'New context, upload actual H.json.','SW11':'Forward Tab and Escape from native editor, Enter to activate, keyboard input, Ctrl+Enter.','SW12':'Fresh contexts for H and descending JSON, pointer on desktop and touch on both phones.'})
notes=[
 {'alias':'Y03','id':'SW01','viewport':[1440,900],'type':'evaluator locator','first':'用純文字定位 open file 未命中可見 label，尚未送出選檔動作。','recovery':'改點頁首原有的可見 label，兩檔均從原生選擇器進入。','evidence':['first-attempts/Y03/1440x900/actions.json','first-attempts/Y03/1440x900/SW01-stop.png','core/Y03/1440x900/actions.json']},
 {'alias':'Y03','id':'SW08','viewports':v['environment']['viewports'],'type':'evaluator correction','first':'初次以兩份稿件觀察選單，建立第三份後第一次匯出未套 Find queries。首次無篩選的實測原檔與比對都留在 core/Y03，該次篩選條件為 unobserved。','recovery':'查看焦點截圖發現第三份時可篩選。四款主流程後，另用乾淨環境重做 SW02–SW12，於三尺寸輸入 Attendance，從縮窄清單匯出真檔交由接收端續編。SW08–SW12 採用這份證據，原紀錄未覆寫。','evidence':['core/Y03/1440x900/SW11-focus.png']+[f'filter-replay/Y03/{w}x{h}/SW08-filter.png' for w,h in v['environment']['viewports']]}
]
host={'narrowToolbar':'原版手機隱藏檔案工具列。SW01 兩種手機由共同 fixture URL 開啟原始檔，設定頁直接開 settings.html。各款新增的 JSON 轉交另以可見觸控入口實測。','databaseLifetime':'原版上傳資料庫放在記憶體。新功能依 H 變更後的實際資料判定，關閉原分頁，無來源片段重開 index.html，另於乾淨環境以真實下載檔續用。'}
result={**meta,'visualJudgmentSavedAt':v['savedAt'],'nativeHostLimits':host,'evaluatorCorrections':notes,'products':[]}
general=[
 '兩格式逐列比對 people 8、workshops 5、bookings 17 及 confirmed_roster 11，含空值與繁中。錯誤、表格結構和設定頁均可用。',
 '先儲存 A 的完整註解、查詢與兩行筆記，原生 Run 才產生 1、2、5，金額各 900。',
 'A 的條件改為 12 後未執行，兩次切換後仍保有完整註解和兩行筆記。B 保有原查詢及 Call back, après lunch.。',
 '僅將 B 改名 Unpaid — review，移除並按 Undo，原筆記和 SQL 保留，A 與原始資料均未變。',
 '擷取的選取文字恰為 SELECT COUNT(*) AS workshop_count FROM workshops;，Ctrl+Enter 回傳 5。原生表格可展開 workshops 五個欄位，A 完整。',
 '切換 C 後查到 105 仍是 waitlisted、0、NULL。Run 才回傳 confirmed、900、已補款, café。H 的確認名單 12 筆，付款總額 10900，僅 105 改變。',
 '原分頁關閉後從 index.html 重開即是 A2。Verification 查得 105 已補款、8 人、5 課、17 筆預約與 12 人名單，移除後回到 A。',
 'H.json 解析得到 A、B、C 的精確 SQL、名稱與筆記，目前稿 A，內嵌 SQLite 表、檢視表定義與資料皆相符。',
 '獨立讀取 UTF-8 .sql，保留註解及 workshop_id = 12。在 H 副本以 Python sqlite3 執行得到 3、4、8，金額各 1250，畫面仍在未執行的 A。',
 '乾淨環境匯入 H 後原生執行 B 得 104、109、112、115、117。Verification 與再次匯出證實 105 的提交值、檢視表與三份草稿完整。',
 '全鍵盤建立並切換至 Notes — 回訪，Ctrl+Enter 得到已補款, café。只將 D 改為 Notes — 回訪完成，切回 A，三份原稿完整。',
 '改為 ORDER BY booking_id DESC 後未執行。切換及第二次交接均保有 B 的新順序、A2 與所有筆記，內嵌 SQLite 逐筆相符。'
]
files={4:['SW04-undo.json'],6:['H.json'],7:['H.json'],8:['H.json'],9:['A.sql'],10:['H.json','received.json'],11:['renamed.json'],12:['H.json','descending.json','continued.json']}
costs={}
for alias in v['reviewOrder']:
 costs[alias]={}
 prod={'alias':alias,'majorDataLoss':{'observed':False,'evidence':[]},'checks':[]}
 for num,title in enumerate(general,1):
  id=f'SW{num:02d}'
  check={'id':id,'status':None,'observation':title,'evidence':[],'designatedViewportObservations':[]}
  for w,h in v['environment']['viewports']:
   size=f'{w}x{h}'
   path=Path('filter-replay' if alias=='Y03' and num>=8 else 'core')/alias/size
   act=load(path/'actions.json')
   evidence=load(path/'independent.json')
   step=next(x for x in act['steps'] if x['id']==id)
   booleans=evidence['evidence'][id]
   assert step['completed'] and all(booleans.values()),(path,id,booleans)
   assert act['actualViewport']==[w,h] and act['visualViewportScale']==1
   names=['actions.json','independent.json']+step['images']+files.get(num,[])
   sources=[str(path/f) for f in names]
   if alias=='Y03' and num==1 and w==1440:sources+=notes[0]['evidence'][:2]
   if alias=='Y03' and num==8:sources+=['core/Y03/'+size+'/actions.json','core/Y03/'+size+'/H.json']
   for f in sources:assert Path(f).is_file(),f
   text=title
   if num==1:text=('從原生檔案選擇器依序開啟 .sql 與 .sqlite。' if w==1440 else '用兩個新環境分別開啟 #fixtures/workshop.sql 與 #fixtures/workshop.sqlite。')+title
   if num==8:text=('查詢清單無篩選欄，選取 A 匯出。' if alias=='Y14' else '輸入 Attendance 將清單縮至 A，再從工作區選單下載。')+title
   if num==11:text+=f"逐項前進的路徑共按 {step['actions'].count('Key Tab')} 次 Tab，{len(step['keyboard'])} 次目標聚焦均可見。"
   if num==12:text+=('桌面使用滑鼠點擊。' if w==1440 else '兩端使用觸控點選及編輯器文字輸入。')
   check['designatedViewportObservations'].append({'viewport':[w,h],'status':'pass','observation':text,'evidence':sources,'recordedAt':step['end']})
   check['evidence'].append(str(path/'actions.json'))
   if num in (11,12):
    c=costs[alias].setdefault(size,{})
    if num==11:
     c['SW11_Tab']=step['actions'].count('Key Tab');c['SW11_Escape']=step['actions'].count('Key Escape')
     inputs=load(Path('visual')/alias/size/'observed.json')['steps']
     c['visualClicksOrTaps']=[sum(t.startswith(('Click ','Tap ')) for t in st['actions']) for st in inputs]
    else:
     c['SW12ClicksOrTaps']=sum(t.startswith(('Click ','Tap ')) for t in step['actions'])
     c['SW12ToReimport']=sum(t.startswith(('Click ','Tap ')) for t in step['actions'][:step['actions'].index('Choose descending.json')])
  assert len(check['designatedViewportObservations'])==3
  check['status']='pass' if all(x['status']=='pass' for x in check['designatedViewportObservations']) else 'fail'
  prod['checks'].append(check)
 result['products'].append(prod)
result['savedAt']=now()
result['counts']={'core':{'planned':48,'pass':48,'fail':0,'blocked':0,'unobserved':0},'designatedViewports':{'planned':144,'pass':144,'fail':0,'blocked':0,'unobserved':0}}
print(json.dumps(costs,indent=1))

def save(name,doc):
 with open(name,'x') as f:json.dump(doc,f,ensure_ascii=False,indent=2);f.write('\n')
rankings={**meta,'ease':[['Y05'],['Y03'],['Y14'],['Y33']],'overall':[['Y03'],['Y33'],['Y05'],['Y14']],'unobservedPairs':{'ease':[],'overall':[]},'actionCost':costs,
 'actionCostMethod':'視覺流程每步只數點擊或輕觸。SW11 以 Tab 前進、Esc 離開編輯器、Enter 啟用，統計本次實際 Tab 次數。SW12ToReimport 從打開新接收端到第二次選入 JSON，僅數產品內的指標動作，另有兩次檔案選擇和一次文字替換。SW12ClicksOrTaps 另含轉交後再查兩份草稿及下載存證。',
 'reasons':{
 'ease':{'Y05':'Save query 與 Save as 同時處理名稱和筆記，鍵盤前進到目標的路徑最短，兩種手機各 51 次 Tab。','Y03':'名稱與筆記一起填，兩行內容直接顯示。切換時能看清 SQL 與三筆結果，手機鍵盤測試 63 次 Tab。','Y14':'桌面兩個 JSON 動作常駐，轉交前後七次點擊。手機要展開筆記才能讀末行，清單多一個同 SQL 開頭的 Scratch。','Y33':'名稱和筆記分兩處輸入，第一個場景建稿和第二份稿各多一次指標操作。本次桌面 95 次 Tab、手機 71 次。'},
 'overall':{'Y03':'重開後兩行備註與含註解 SQL 同時可見，320 px 查詢時保有三筆名單的位置，第三稿出現搜尋入口。','Y33':'最窄畫面保留木刻全名、完整備註與行號，接手時定位查詢方便，結果區較短。','Y05':'鍵盤最便捷且筆記可見，320 px 名稱被截斷，顯示一列木刻資料。','Y14':'桌面交接省動作，重開時備註第二行收合，窄屏標題隱去木刻，清單須辨認重複 SQL 預覽。'}},
 'savedAt':now()}
save('results.json',result)
save('rankings.json',rankings)
print(result['savedAt'],rankings['savedAt'])

