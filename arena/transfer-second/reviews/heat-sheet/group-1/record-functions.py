import json,datetime as d
from pathlib import Path
read=lambda p:json.loads(Path(p).read_text())
tests=read('../../checks.json')['checks']
assert len(tests)==12
sizes=read('../../review.json')['viewports']
products={}
for a in ['Q08','Q06','Q10','Q03']:
 root=('journey2/' if a in ['Q08','Q10'] else 'journey/')+a+'/'
 imp='inputs/'+a+'/'
 restore='restore/'+a+'/'
 aux='audit/'+a+'.json'
 audit=read(aux)
 rec=audit['results']
 assert len(rec)==27 and not audit['mismatches']
 def journey(*names):return [root+x for x in names]
 checks=[]
 def check(numbers,detail,files,status='passed'):
  assert numbers==len(checks)+1
  ev=files+[aux]
  assert all(Path(x).is_file() for x in ev),[x for x in ev if not Path(x).is_file()]
  checks.append({'number':numbers,'check':tests[numbers-1],'status':status,'actual':detail,'evidence':ev})
 csv_ok=rec['after-csv']['E50']['S001'][2]=='00:32.40'
 assert csv_ok==(a=='Q06')
 mode={'Q08':'Q08 由 meet.js 載入指定的 20 筆名冊，匯入選單接受 Heat Sheet JSON。','Q06':'Q06 初次開啟讀取 data/meet.json 和 data/entries.csv，選單接受 JSON 及 CSV。','Q10':'Q10 由 app.js 的 originals 載入指定的 20 筆名冊，匯入選單接受 Riverside 完整 JSON。','Q03':'Q03 由 meet.js 載入指定的 20 筆名冊，匯入選單接受此賽事匯出的 JSON。'}[a]
 raw='經 Import 選 original/entries.csv 後顯示 20 entries 並成功換入，S001 從測試值 00:29.41 回到 00:32.40。' if csv_ok else '經 Import 選 original/entries.csv 後介面要求完整賽事 JSON。重新開啟及匯出仍為測試值 00:29.41，指定 CSV 未匯入。'
 check(1,mode+raw+'首開與原生工作檔還原均逐欄對上 2 項、20 筆、14 人，包括 S001、S007、2 個空白成績、百分秒與 North, Masters。',[imp+f for f in ['faster.json','entries.csv-prompt.png','csv-result.txt','after-csv.json']]+journey('baseline.json')+[restore+'original.json'],'passed' if csv_ok else 'failed')
 check(2,'對照 heat-expectations.json 的 20 個道次。E50 兩組各 6 人，E100 第一組只有 S006 第 3 道及 S014 第 4 道。兩項由慢組先列，最快者都在末組第 3 道，無成績者排最後。',journey('baseline.json','initial-100.png')+['views/'+a+'-1440x900-initial.png'])
 check(3,'E50-S001 改 00:31.95 後仍在第 2 組第 5 道。另從原始狀態改成全場最快的 00:29.41 仍留在該道。兩次全 20 道次與其餘 19 筆資料均未改，S007 仍 00:36.15，E100-S001 仍 01:12.30。',journey('time.json','time.txt')+[imp+'faster.json'])
 prior='JSON 以 prior_heat、prior_lane 記原位置，現用 heat、lane 留空。' if a=='Q03' else 'JSON 以退賽狀態及原 heat、lane 記錄。'
 check(4,'E50-S006 退賽後第 1 組第 2 道留空，Ethan Lee 的 00:35.60 仍在。'+prior+'Undo 恢復 20 筆至改時後狀態，100 公尺同一人仍參賽。',journey('scratched.json','scratched.txt','scratch-undo.json','scratch-undo.txt'))
 check(5,'跨已佔用道次互換後 S003 在第 2 組第 5 道，S001 在第 1 組第 3 道，兩人各出現一次。Undo 還原雙方道次並保留 E50-S006 退賽及 00:31.95。',journey('swapped.json','swap-undo.json','current.png'))
 check(6,'按 Reseed 再確認後，依 3、4、2、5、1、6 獨立重算 11 人，5 人移動。第 1 組依道號為 S012、S007、S003、S011、S010、空道。S006 保留退賽紀錄。E100 八筆未動，Undo 回到換道後。',journey('reseed-prompt.png','reseed.json','reseed.png','reseed-undo.json'))
 resume={'Q08':'直接重開 Liam 的編輯窗。','Q06':'有 Resume draft 按鈕。','Q10':'項目及 Liam 所在列標示 Draft。','Q03':'Unfinished time edits 列出 Liam。'}[a]
 check(7,'E100-S004 輸入 01:09.77、未按 Save time 即關頁。同一瀏覽環境另開新頁仍在 100 公尺。'+resume+'草稿 01:09.77 與已存 01:09.80 分開，回到 E50 後換道、退賽及改時保留。',journey('draft.png','reopened.png','draft-reopened.txt','resume.json','return50.png'))
 check(8,'從完整賽事檔移到全新 context。復核 20 筆原始報名、兩項現況及 E100 草稿。再把 South 的 S007 改為 00:35.12，Undo 回 00:36.15，North 的 S001 仍 00:31.95。',journey('handoff.json','clean.txt','import-prompt.png','imported.json','continued.json','recovered.json','imported-draft.txt'))
 check(9,'以 Python csv.DictReader 解析真實下載，20 個報名 ID 各一。現況、原始時間、隊名、狀態和道次逐筆吻合。E50-S006 為 scratched 且記 1/2，兩列 "North, Masters" 各為一欄。',journey('current.csv','downloads.txt'))
 pdf={'Q08':'第 2 道分列 Vacant 及 Scratch。','Q06':'同列列出 Ethan Lee 與 SCRATCH，頁末註明 NT。','Q10':'選 Print both events，第 2 道分列 Vacant 及 Scratch。','Q03':'同列列出 Ethan Lee 與 SCRATCH · Vacant。'}[a]
 check(10,'兩頁 PDF 分別為 50、100 公尺。逐頁看圖並用 pdftotext 對照 20 筆項目、組、道、姓名、編號、隊伍、時間與退賽。'+pdf,[restore+x for x in ['print-prompt.txt','current.pdf','current-pdf.txt','sheets.png']])
 small={'Q08':'320×480 的回饋暫蓋下方退賽列，Mila 道次及時間清楚。','Q06':'小螢幕換道通知列出 S001，退賽標籤換行。','Q10':'320×480 選道窗須內捲至第 5 道，成功後以綠底框出 Mila。','Q03':'320×480 提示暫蓋第 6 道部分內容，第 5 道的 Mila 及時間完整。'}[a]
 check(11,'1440×900 用鍵盤。390×844、320×568、390×640、320×480 用觸控選人、操作和提交，鍵盤輸入時間。五套皆完成改時、退賽及換道，姓名、隊名、編號與時間在名單內可讀。'+small,['views/'+a+f'-{w}x{h}-{st}.png' for w,h in sizes for st in ('initial','edited')]+['phone/'+a+'-320x480-'+x+'.png' for x in ['dialog','choose']])
 check(12,'另開全新 context，從可見匯入入口讀回 current.json 的 20 筆，核對換道與退賽，再使用同一入口讀回開場匯出的 baseline.json。重新匯出後兩項、20 筆報名、14 人及初始道次全數復原。',journey('current.json','baseline.json')+[restore+x for x in ['fresh.txt','loaded.json','baseline-prompt.png','original.json','original.png','original-100.png']])
 products[a]={'checks':checks,'inputModes':{'preloaded':mode,'originalCSV':{'status':'accepted' if csv_ok else 'rejected','actual':raw,'evidence':[imp+'entries.csv-prompt.png',imp+'csv-result.txt',imp+'after-csv.json']},'meetMetadata':{'status':'rejected','actual':'單獨選 original/meet.json，介面要求完整工作檔，現況保留。','evidence':[imp+'meet-result.txt',imp+'after-meet.json']},'nativeJSON':{'status':'accepted','actual':'已匯入編輯後與初始兩種原生工作檔。','evidence':[restore+'loaded.json',restore+'original.json']}}}
 print(a,{s:sum(i['status']==s for i in checks) for s in ['passed','failed','blocked']})
res=dict(group=1,reviewer='anonymous-heat-g1',judgedAt=d.datetime.now(d.timezone.utc).isoformat(),products=products,tokens=None,cost=None)
Path('functions.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
