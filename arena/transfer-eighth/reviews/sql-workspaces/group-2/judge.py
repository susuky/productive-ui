from parse import *
meta=read("visual.json")
common={k:meta[k] for k in ['task','group','requestedModel','requestedEffort','actualModel','actualEffort','actualTokens','costUSD','modelSelfReport','actualOrder','environment','deviations']}
timestamp=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
fixes=read('locator-corrections.json')
def anchor(a,sz,stage):
 names={'Y17':'Save query 後由 + New 建下一份草稿','Y08':'New 空白稿輸入 SQL 後用 Save query 命名','Y18':'Save query 後由 + New query 開啟命名視窗','Y11':'Save query 命名，另以 Note 編輯備註'}
 first='桌面原生檔案選擇器' if sz=='1440x900' else '手機 #fixtures 路由'
 return {
 'SW01':f'{first}分別開啟 .sql 與 .sqlite，兩次都逐列核對 8 位參加者、5 場活動、17 筆訂位、11 筆 confirmed_roster，含 Unicode 與 NULL 備註。故意查缺表出錯後可開啟 Tables → workshops 欄位與 settings.html。',
 'SW02':names[a]+'。儲存前未執行，儲存後仍是原本 8 人表，編輯器保有完整註解及 workshop_id = 11，兩行備註相符。原生執行回傳 1 林若晴、2 Alex Lin、5 Alex Lin，各 900。',
 'SW03':'建立 Unpaid seats，切至 A 將工作坊改為 12，B → A 後兩次均未顯示執行結果。匯出兩草稿的 SQL、換行備註及目前選擇 A 完整，資料庫與初始值相符。',
 'SW04':'僅輸入新名稱 Unpaid — review。改名後下載、移除、Undo 並重取檔。兩次 B 的 SQL 與 Call back, après lunch. 都保留，A 仍是工作坊 12，原始資料列未變。',
 'SW05':'在 C 的兩句中以 Shift+ArrowLeft 從末端選取 SELECT COUNT(*) AS workshop_count FROM workshops;。紀錄選取文字後按 Ctrl+Enter，得到 workshop_count = 5，Tables 可開啟 workshops 結構。切回 A 的 SQL 仍是工作坊 12。',
 'SW06':'切換未執行的 C，Verification 查得 105 為 waitlisted、0、NULL。移除後在 C 執行，查得 confirmed、900、已補款, café。再次檢查共 12 筆確認、10900 元。關閉前的 A/B/C 與 H 資料逐列相符，A 為目前草稿。',
 'SW07':'關閉分頁，同一情境另開無來源片段的 /site/index.html。A 直接顯示工作坊 12，Verification 查得 105 已補款、人數 8、活動 5、訂位 17、檢視表 12、總額 10900。移除臨時稿並選回 A，續匯檔保留 A/B/C。',
 'SW08':('清單輸入 Attendance，縮至 A 後經 Workspace 匯出。' if a=='Y17' else '未提供草稿清單篩選，選中 A 後經 Workspace 匯出。')+'下載的 JSON 包含 A/B/C 的完整文字與備註、目前 A 及可用的 SQLite。三表、檢視表逐列比對 H 均相符。',
 'SW09':'UTF-8 .sql 保有 -- Roster, exact IDs 註解、換行與工作坊 12。Python sqlite3 在獨立 H 上執行下載文字得到 3 Inés Vidal、4 Mina Shah、8 Eli O’Neil，各 1250。編輯器維持 A。',
 'SW10':'全新情境匯入實際 H 檔，原生 B 回傳 104、109、112、115、117，四欄逐列相符。另建 Verification 查得已補款 105 與 12 筆確認，移除後切回 A 再匯出。完整 H 和三草稿均相符。',
 'SW11':'純鍵盤建立 Notes — 回訪，從 A 選回 D，焦點可見。Ctrl+Enter 查得已補款, café。只將 D 改為 Notes — 105 回訪，回到 A 再匯出，四份文字與備註相符。',
 'SW12':('滑鼠點擊' if sz=='1440x900' else '實際觸控')+'匯入 H、選 B 改為 ORDER BY booking_id DESC，未執行便切至 A 再回 B。全新情境重收並再匯出，B 保有 DESC、A 保有 12，所有備註及 H 逐列相符。'
 }[stage]
def stats(order):
 scores={a:dict(wins=0,ties=0,losses=0,unobserved=0) for a in aliases};pairs=[]
 for a,b in __import__('itertools').combinations(aliases,2):
  tier={item:n for n,group in enumerate(order) for item in group}
  if a not in tier or b not in tier:lab='unobserved';scores[a][lab]+=1;scores[b][lab]+=1
  elif tier[a]==tier[b]:lab='tie';scores[a]['ties']+=1;scores[b]['ties']+=1
  else:
   lab=a if tier[a]<tier[b] else b
   scores[lab]['wins']+=1;scores[b if lab==a else a]['losses']+=1
  pairs.append(dict(pair=[a,b],outcome=lab))
 return dict(perAlias=scores,pairs=pairs,denominator=6)
host=dict(fileToolbar='原版桌面可用原生選檔開啟 workshop.sqlite。390 和 320 的 open file 未顯示，使用共同 fixture 入口。',memoryOnly='原版三尺寸先各自讀取 105，再關閉分頁並從無來源 index.html 重開，原生查詢均回報 no such table: bookings。',evidence=['host-observation/original/'+s+'/actions.json' for s in sizes])
ranks=common|read("rank-draft.json")
ranks.update(visual=meta['order'],visualFile='visual.json',savedAt=timestamp(),actionCost={},costMethod="逐筆計入所選證據中的 tap、click、按鍵指令與輸入動作，含另存比對檔和篩選。按鍵組合算一個指令，整段原生文字輸入另列一次。未計入作業系統檔案挑選器內部動作。")
ranks['unobservedPairs']['visual']=meta['unobservedPairs']
ranks['reasons']['visual']=meta['reasons']
ranks['comparisons']={m:stats(ranks[m]) for m in ['visual','ease','overall']}
res=common|dict(products=[],nativeHostLimits=host,evaluatorCorrections=fixes,originalProductFailures=[],savedAt=timestamp(),method='按 Y17、Y08、Y18、Y11 順序，各尺寸使用獨立情境。SW01 分別開啟兩種檔案，SW02 另從共同 SQLite 來源開始。桌面 SW02 至 SW11 純鍵盤，SW12 指標。手機 SW11 使用外接鍵盤，其餘以觸控操作、原生輸入文字及指定的鍵盤選取執行。下載結果由 parse.py 以 Python sqlite3 讀取。')
dump("independent-expected.json",dict(derivedFrom='../../fixtures/workshop.sqlite + ../../judging/queries.json C',original=baseRows,H=Hrows,originalA=A1,currentA=A2,unpaidAfter=HB,bookingNote=HD,comparison=compareInputs))
for alias in aliases:
 product=dict(alias=alias,majorDataLoss=dict(observed=False,evidence=[]),checks=[])
 checks={};ranks['actionCost'][alias]={}
 for sz in sizes:
  x,notes=inspect_records(alias,sz)
  if len(x)!=12 or notes:raise RuntimeError((alias,sz,notes))
  w,h=map(int,sz.split('x'))
  out='inspection/'+alias+'/'+sz+'.json';Path(out).parent.mkdir(parents=True,exist_ok=True)
  dump(out,x)
  ranks['actionCost'][alias][sz]={k:v['cost'] for k,v in x.items()}
  for k,v in x.items():
   st='pass' if all(v['comparisons'].values()) else 'fail'
   loc=[e for e in fixes if alias==e["alias"] and k==e["check"] and e["viewport"]==[w,h]]
   ob=anchor(alias,sz,k);data=dict(viewport=[w,h],width=w,height=h,status=st,observation=ob,evidence=v['evidence']+[out],actualViewport=[w,h],visualViewportScale=1,actionCost=v["cost"])
   if loc:data['evaluatorCorrections']=loc
   checks.setdefault(k,[]).append(data)
 for k,obs in sorted(checks.items()):
  statuses=[o['status'] for o in obs]
  status='pass' if statuses==['pass']*3 else 'fail' if 'fail' in statuses else 'blocked' if 'blocked' in statuses else 'unobserved'
  text=obs[0]['observation'].replace("桌面原生檔案選擇器","桌面原生選檔與手機共同 fixture 入口").replace("滑鼠點擊匯入","以桌面指標與手機觸控匯入")
  product['checks'].append(dict(id=k,status=status,observation=text,evidence=list(dict.fromkeys(f for item in obs for f in item['evidence'])),designatedViewportObservations=obs))
 res['products'].append(product)
res['counts']=dict(cores=dict(collections.Counter(c['status'] for p in res['products'] for c in p['checks'])),viewports=dict(collections.Counter(o['status'] for p in res['products'] for c in p['checks'] for o in c['designatedViewportObservations'])))
print(res['counts']);dump("results.json",res);dump("rankings.json",ranks)

