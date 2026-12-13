from pathlib import Path
import json,datetime
now=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
def get(path):return json.loads(Path(path).read_text())
def save(path,obj):Path(path).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
checks=get('../../checks.json')['checks']
sizes=['x'.join(map(str,z)) for z in get('../../review.json')['viewports']]
result={'reviewer':'graph-notes-g2','group':2,'judgedAt':now(),'tokens':None,'cost':None,'products':{}}
changes=[
 {'first':'臨時伺服器起初拒絕 /Q11/ 和 /Q11/index.html/。','repair':'改用明確 index.html，第一批載入附空值查詢 ?/，乾淨重跑和匯入皆直接用 index.html。','evidence':['transcript.log']},
 {'first':'Q11 送出後輸入欄清空，初測輸入值比對為 false。署名後的節點按鈕加上 · 1 notes，原本只找 ID 結尾的正則式逾時。','repair':'讀取已存段落與匯出 JSON，依可見角色容許筆記數字尾碼。','evidence':['Q11/1440x900/edited.txt','Q11/1440x900/failed-close-reopen.txt','Q11/parsed.json']},
 {'first':'初次桌面改名插入 Copy 字首，得到 Copy Review。Q28 開首頁回到預設圖，初次下載為零筆記。','repair':'保留第一批檔案。四款以全新情境選 R 改為 Copy r，精確得到 Copy review。先下載再關頁。另開 Q28 自動產生的工作網址可完整復原。','evidence':['Q28/1440x900/renamed.txt','Q28/1440x900/handoff.json','Q28/1440x900/desktop/renamed.txt','Q28/1440x900/desktop/reopen-url.png']},
 {'first':'Q11 匯入後的筆記列表按鈕只含標籤與 ID，按內文比對逾時。Q11 和 Q31 選檔後有二次確認。','repair':'按 Replace workspace。Q11 改以 All notes 對話框中的 review_access 角色選取。','evidence':['Q11/390x844/receive/failed-phone-correct.txt','Q11/390x844/receive/corrected.json','Q31/390x844/receive/imported.png']},
 {'first':'四款獨立 SVG 頁面都沒有 HTML body，讀 body 的初測逾時。','repair':'重新開啟同一批已下載檔，以 SVG 根節點讀出標籤及有向邊，截圖並另用 XML 解析。','evidence':['transcript.log','svg-all.png','parse.py']}
]
changes[1]['first']=changes[1]['first'].replace('署名後','有筆記')
save('attempts.json',changes)
for q in ['Q11','Q28','Q26','Q31']:
 d=q+'/1440x900/desktop/'
 m=q+'/390x844/receive/'
 t=q+'/320x480/receive-other/'
 f=q+'/1440x900/'
 rows=[]
 result['products'][q]={'checks':rows}
 def item(actual,ev,status='passed'):
  i=len(rows)
  assert all(Path(p).is_file() for p in ev),[p for p in ev if not Path(p).is_file()]
  rows.append(dict(number=i+1,check=checks[i],status=status,actual=actual,evidence=ev))
 ref=q+'/parsed.json'
 item('原始畫面為 exhibit。另以原始輸入載入 Ace，逐字相符，實際 SVG 中 8 個節點、9 條有向邊、兩個 Review 與 revise 反向邊均在。',[f+'initial.png',q+'/1440x900/present/comparison.json',ref])
 item('分別選取 review_design 和 review_access，前者接 Draft 與 Print queue，後者接 Intake 與 Install，兩個節點的 ID 與筆記各自獨立。',[f+'relations.txt',d+'access.png',d+'handoff.json'])
 item('直接上游為 draft、print_queue，下游為 print_queue。從下游到 Print queue，再沿回程到 Design，連續走兩圈後切至上游。'+('列表兩邊都標為 Loop，revise 在圖上可讀。' if q=='Q26' else '回邊另有 revise 文字。'),[f+'relations.txt',d+'queue-1.txt',d+'back-1.txt',d+'queue-2.txt',d+'back-2.txt',d+'saved-view.png'])
 item('先另存帶 x 尾碼的 Access 雙語筆記，再移除 x。關閉重開後，獨立解析的兩筆文字、換行與 ID 全部相符。'+('重開使用產品自動產生的工作網址。' if q=='Q28' else '重開使用原首頁。'),[d+'access-draft.png',d+'access.png',d+('reopen-url.png' if q=='Q28' else 'reopened.png'),d+'after-error.json',ref])
 item('只改 Design 的 label 為 Copy review，兩個 ID 不變，Access 仍顯示 Review。插入首行註解後的 638 字元 DOT 及兩則筆記逐字相符。'+('以實際工作檔抽出 DOT，另驗 xdot 下載。' if q=='Q31' else '另以原始 DOT 下載逐字比對。'),[d+'renamed.png',d+'handoff.json',d+('extracted-from-handoff.dot' if q=='Q31' else 'source.dot'),d+'graphviz.xdot',ref])
 item('Ctrl+Z、Ctrl+Shift+Z、Ctrl+F、Ctrl+H 及 Ctrl+, 可用。以 Proof 02→03 測取代並復原，實際切換 Show Invisibles、Raw，逐一執行十個引擎。各引擎的節點與邊數均與原版一致。'+('sfdp 的座標與原版不同，邊與節點相符。' if q=='Q31' else '逐引擎記錄的節點文字座標與有向邊均吻合。'),[d+'undo.dot',d+'redo.dot',d+'find-id.png',d+'replace-action.dot',d+'setting-changed.png',d+'raw.txt',d+'engines.json','baseline/1440x900/baseline/engines.json',d+'after-native.json'])
 item(('從另存的工作網址重開，保留原比例與上下游篩選。另開首頁會回到 0 則筆記。' if q=='Q28' else '重開首頁後保留選取、上游、筆記與相同縮放及位置。')+'在第一行輸入 !，復原、重做、再復原，取回有效圖與兩則完整筆記。',[d+'before.json',d+'after.json',d+'reopened.png']+([d+'reopen-url.png',d+'url.txt'] if q=='Q28' else [])+[d+'malformed.png',d+'restored.png',d+'after-error.json',ref])
 view={'Q11':'四個全新手機情境均收到原文和選取，但 133% 固定比例裁掉目標。320 寬時目標左緣 −95.8，寬 163.9，中心在可視區外，僅剩右側字尾。390 寬仍裁掉開頭。要點置中才可讀完整目標，故讀取位置未通過。','Q28':'用 Open 匯入相同工作檔後，選取、兩筆、直接上游與 110% 都在。窄屏圖字小，面板可繼續檢視。','Q26':'用 Open 在四個新手機環境匯入，保留選取、直接上游和可見的選取節點，兩筆可由 Notes 開啟。','Q31':'Share 匯入並確認後，選取、群組、上游和筆記都在，可接續操作。手機顯示 100%，桌面原為 110%，兩個筆記圓點偏離節點。貼近原點的同尺寸匯入則保留原比例。'}[q].replace('貼近原點的同尺寸','同尺寸')
 item('工作檔包含完整 DOT、註解和兩筆精確文字。'+view,[d+'handoff.json',m+('confirmed.png' if q in ['Q11','Q31'] else 'imported.png'),t+'imported.png',t+'received.json','received.png','received-small.png',d+'after-import.json',ref],'failed' if q=='Q11' else 'passed')
 item('在收到檔案的手機從 Notes 選 review_access，附加「手機更正 · 03」後重新匯出。解析確認另一筆未動，638 字元 DOT 包含原註解、8 個節點與 9 條邊。',[m+'reading-access.png',m+'corrected.png',m+'corrected.json',ref])
 item('從 Download 取 SVG，在獨立頁面實際開啟，DOM 與 XML 獨立解析均含 Copy review、Review 與正確的 8 個節點和 9 條有向邊。',[d+'graphviz.svg',d+'independent-svg.png',d+'independent-svg.json',ref])
 item('獨立頁開啟 1128×256 PNG，目視核對兩個標籤與 revise。完整工作連結和純圖連結各開新情境。三種 presentation 選項和原版顯示的引擎、下載、分享、編輯入口相符，手機可點開 Ace。',[d+'graphviz.png',d+'independent-png.png',d+'independent-png.json',d+'full-shared.txt',d+'dot-shared.txt',q+'/1440x900/present/comparison.json','baseline/1440x900/present/comparison.json',m+'phone-cursor.png'])
 compact={'Q11':'320×480 的 ID、儲存內容、鉛筆與 Share 仍可見，連線列隨捲動移出畫面。','Q28':'手機儲存提示暫遮筆記，但 ID、方向資訊與下一個動作仍可讀取。','Q26':'320×480 提示占去部分圖區，ID、關係列與筆記編輯動作仍在。','Q31':'320×480 部分方向切換鈕被截，群組、ID、進出標題、已存文字與 Share 仍可見。'}[q]
 item('五種尺寸逐一操作初始圖、選取、關係、筆記和實檔交接，沒有手動回頂。'+compact,[q+'/'+z+'/edited.png' for z in sizes]+[q+'/'+z+'/short.json' for z in sizes[1:]]+[d+'handoff.json',ref])
 assert len(rows)==12
 print(q,[r['status'] for r in rows])
save('functions.json',result)

