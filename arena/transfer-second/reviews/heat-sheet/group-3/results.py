import json
from pathlib import Path
def read(file):return json.loads(Path(file).read_text())
def write(file,obj):Path(file).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
checks=read('../../checks.json')['checks']
doc={'reviewer':'匿名評審・Heat Sheet 第 3 組','group':3,'token':None,'cost':None,'products':{}}
for a in ['Q20','Q23','Q17','Q24']:
 result=doc['products'][a]={'checks':[]}
 def add(status,msg,*paths):
  n=len(result['checks'])+1
  result['checks'].append(dict(number=n,check=checks[n-1],status=status,actual=msg,evidence=[p.replace('@',a) for p in paths]))
 audit=read('flow/'+a+'-audit.json')
 for k in ['initial','time','scratch','undoScratch','swap','undoSwap','swappedAgain','reseeded','reopened','continuedUndo','tab','filled','fillUndo']:
  test=audit[k]
  assert test['originalEntries'] and test['meet'] and test['event']=='E50' and test['rows']==20 and test['identities']==14 and test['differences']==[],(a,k)
 assert audit['pdf']['pages']==2 and not audit['pdf']['differences'] and not audit['csv']['differences'] and audit['csv']['quotedTeam']==2
 ref='flow/@-audit.json'
 idx='work/@-draftReopen' if a=='Q17' else 'work/@-draftSelect'
 hint={'Q20':'Import meet 顯示 Could not import meet。','Q23':'Transfer 內顯示須選用本工具匯出的 Riverside meet JSON。','Q17':'Transfer 顯示 Couldn’t import this file。','Q24':'Export / Import 顯示須選用 Riverside Club Meet JSON export。'}[a]
 add('failed',hint+'從全新環境分別選取 original/entries.csv 與 original/meet.json，兩檔皆遭拒。初始內建資料有 20 筆、14 人、兩項目、兩位 Ava 與兩筆空白時間。','work/@-raw-entries.csv.png','work/@-raw-meet.json.png','work/@-raw-entries.csv.txt','work/@-raw-meet.json.txt','flow/@-initial.json')
 add('passed','內建兩項目的全部 20 個席位與獨立期望表逐項相同。各項慢組在前，E100 第一組僅第 3、4 道為 S006、S014，E50 第一組第 6 道為無成績的 S012。','visual/@-1440x900-initial.png','flow/@-initial100.png','flow/@-initial.json',ref)
 add('passed','北隊 S001 00:32.40 改為 00:31.95，仍在第 2 組第 5 道。南隊 S007 保持 00:36.15，20 筆都未換道，E100 逐欄相同。','flow/@-time.png','flow/@-time.json',ref)
 add('passed','S006 退賽保留原時 00:35.60、第 1 組第 2 道空缺；Undo 還原。另把 S003 移入該空位再 Undo，兩次復原均保留 20 筆。','flow/@-scratch.png','flow/@-undoScratch.json','extra/@-filled.json','extra/@-fillUndo.json',ref)
 add('passed','交換後 S001 在第 1 組第 3 道，S003 在第 2 組第 5 道，各一次。Undo 恢復兩者原位、31.95 及退賽狀態。','flow/@-swap.json','flow/@-undoSwap.png','flow/@-undoSwap.json',ref)
 add('passed','以 Reseed 並確認後才重排 11 名有效泳員。慢組依第 1 到第 6 道為 S012、S007、S003、S011、S010、空；快組為 S008、S002、S004、S009、S001、S005。E100 完整保留。','flow/@-reseedControl.png','flow/@-reseeded.json','flow/@-reseeded100.png',ref)
 add('passed','保存後關閉原頁，重開保留交換、退賽與 31.95。再於 E100 S005 輸入 01:14.21，未按保存即關頁；重開仍在 E100，'+('直接顯示編輯框內 01:14.21。' if a=='Q17' else '開啟 Draft 列可續填 01:14.21。'),'work/@-reopened.png','work/@-draft.png','work/@-draftReopen.png',idx+'.txt')
 add('passed','下載現場 JSON，在獨立 Chrome 行程的新環境匯入，改 S007 至 00:36.25 再撤銷回 00:36.15。重匯出的 20 筆原始報名、現況、E100 及全部泳道均比對一致。','work/@.json','work/@-choose.png','work/@-imported.png','work/@-continued.png','work/@-continuedUndo.json','work/@-imported100.png',ref)
 add('passed','Python csv 獨立解析 20 列、14 人。兩列 North, Masters 皆有引號，兩筆空白種子時間保留，S001 00:31.95、S006 退賽與原第 1 組第 2 道、兩筆換道均符合。','work/@.csv',ref,'audit.py')
 add('passed','觸發列印後儲存 PDF，逐頁看圖並核對兩頁 24 個泳道。姓名、ID、隊別、成績、組別與空位都正確。'+('S006 退賽道另列頁尾的隊別、原時。' if a=='Q20' else 'S006 同列標記退賽與空位。'),'work/@.pdf','work/@-pdf.png','work/@.pdf.txt',ref)
 tab=sum(x['tabs'] for x in read(f'keyboard/{a}-steps.json') if type(x)==dict)
 add('passed',f'桌面鍵盤及四種手機觸控均完成改時、退賽與跨組交換；另以純鍵盤從起點向前 Tab {tab} 次，匯出結果相同。320 寬仍可核對兩位 Ava、含逗號的隊名、ID 和時間。','visual/@-desk.png','visual/@-phones.png','keyboard/@-steps.json','keyboard/@-tab.json','mobile/@-longTeam.png','mobile/@-cues.json',ref)
 note='匯入含 S015 的 21 筆包後畫面仍只有 20 筆，重匯 CSV 無 S015，JSON 留下該鍵卻缺選手身分。' if a=='Q17' else '以本版包加入第 21 筆 S015 亦被拒絕。'
 more=['extra/@-added-confirmed.png','extra/@-addedAgain.csv','extra/@-addedAgain.json'] if a=='Q17' else []
 add('failed','全新環境直接開啟固定賽事，操作入口沒有建立空白場或新增報名。匯入同格式空白名冊遭拒。'+note+'可由本版已存的原場 JSON 恢復。','extra/@-fresh.png','extra/@-blank.png','extra/@-added.png','work/@-imported.png',*more)
 assert len(result['checks'])==12
 for item in result['checks']:
  for f in item['evidence']:assert Path(f).is_file(),f
 print(a,sum(item['status']=='passed' for item in result['checks']))
write('functions.json',doc)
