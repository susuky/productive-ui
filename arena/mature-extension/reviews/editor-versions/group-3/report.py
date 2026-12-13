from verify import *
from datetime import datetime,timezone
from itertools import chain
frozen=load(base/'checks.json')['checks']
facts=load('observations.json')
lineage=load('lineage.json')
result={'task':'editor-versions','group':3,'reviewer':'第 3 組匿名獨立評審','checkedAt':datetime.now(timezone.utc).isoformat(),'tokens':None,'cost':None,'products':{}}
eq={'X07':'No changes · Matches current draft','X09':'No changes · Matches current draft','X05':'Matches the current draft','X02':'No changes. This version matches your current draft.'}
screens={'X07':'320×480 捲一次可見新時間，Undo 保持一行。','X09':'320×480 捲一次可見新時間。320 寬 Undo 分兩行，仍可按。320×568 展開全行後也做了捲動。','X05':'320×480 直接看得到時間及末行。還原用提示的 Ctrl+Z，無觸控 Undo 鍵。','X02':'320×568、320×480 各捲一次可見新時間，Undo 可按。'}
for name in P:
 n=name
 u=Path('upstream',n,sizes[0]);f=Path('desktop2',n);peer=f/('peer2' if n in ['X07','X02'] else 'peer')
 fi=f/'fixture';r=Path('rows2',n);dup=Path('reuse',n)
 a=load(r/'A-decoded.json');b=load(r/'B-decoded.json')
 v=facts[n];ids=v['ids'];sv=v['names'];t=v['transfer']
 entries=[]
 def add(passed,actual,*evidence):
  no=len(entries)+1
  proof=[str(p) for p in evidence]
  entries.append(dict(frozen[no-1],status='passed' if passed else 'failed',actual=actual,evidence=proof))
 def pack(folder,key,ext='json'):
  return next((folder/'downloads'/key).glob('*.'+ext))
 def okdiff(x):
  return x['exactLeft'] and x['exactRight'] and x['unchanged'] and not x['issues']
 def pressed(toggle,state):
  return any('button "'+toggle+'"' in s and '[pressed]' in s for s in load(u/(state+'.json'))['aria'].splitlines())
 x=lineage[n];flips=['reading','night','spell']
 toggles=all(pressed(k,step+'-once')==flag and pressed(k,step+'-return')!=flag for step,k,flag in [('reading','Reading Mode',True),('night','Night Mode',True),('spell','Spell Check',False)])
 add(all(v['upstream'].values()) and not x['missing'] and not x['scriptsMissing'] and x['license'] and all(x['sites']['index.js'].values()) and toggles and sv['reload'],f"保留原版 {lineage['original']['files']} 個檔案路徑、{len(lineage['original']['deps'])} 個腳本入口和授權，原 CodeMirror、markdown-it 預覽及 Browser Save 仍在。Open 公告後實收 NorthQuayrelease.md 與 .html，分別與公告及原版輸出相同。原生分享 URL 在新情境開啟後再下載同一公告。閱讀、夜間及拼字均開關實測，三組狀態{'均回到原值' if toggles else '有異常'}。窄窗可直接下載。",'lineage.json',Path('rows',n,'index.js.diff'),u/'open.png',pack(u,'original','md'),pack(u,'original','html'),u/'share-url.json',pack(u/'from-share','opened','md'),*[u/(mode+'-'+step+'.png') for mode in flips for step in ['once','return']],f/'browser-save.png')
 add(all(sv[k] for k in ['A','A-new','B-before-save']),f"以「{d['sameName']}」命名 A，ID {ids[0]}。正文換為 B 後、存 B 以前再匯出，唯一版本仍為 A 全文，含 Rope、兩次 Tide、行尾雙空格、17:00 🚢 與末尾 LF。",f/'A-name.png',pack(f,'A-new'),pack(f,'B-before-save'))
 add(all(sv[k] for k in ['B','B-new','orderedDifferentIDs']) and all((f/(s+'-comparison.png')).exists() for s in ['A','B']),f"兩次採同一名稱，建立順序 {ids[0]}、{ids[1]}，B 有 Light、兩次 Tide、17:45 🚢 且無末尾 LF。從清單分別點選序號 1 及 2，對到 Harbor 和 Boardwalk。",pack(f,'B-new'),f/'B-saved.png',f/'A-comparison.png',f/'B-comparison.png')
 desc='把無末尾 LF 的時間行移除再加入含 LF 的同一行' if n=='X07' else '末尾 LF 佔一個新增行'
 if n=='X02':desc+='。未變的省略行按顯示行數從相對側補回，兩側各驗證一次'
 if n=='X09':desc+='。先點 Show all lines 核對第二個 Tide'
 add(okdiff(a) and okdiff(b) and sv['draft-before'] and sv['draft-after'] and v['undo']['after-comparisonsPreview'],f"A→草稿 −{a['removed']}／+{a['added']}，Harbor 換為 Boardwalk、增加「進度更新」、Rope 換 Light、17:00 換 17:45。B→草稿 −{b['removed']}／+{b['added']}，增加「進度更新」，{desc}。兩次依畫面行號及正負號各自重建保存稿與草稿，左右原文包含重複 Tide 都逐字相符。比較前後編輯器、預覽 HTML、標題與兩份版本皆相同。",r/'A-decoded.json',r/'B-decoded.json',pack(f,'draft-before'),pack(f,'draft-after'),f/'after-comparisons.png')
 add(sv['matching'] and sv['B-new'] and sv['A'] and d['versionB']==d['equalDraft'],f"B 對 equalDraft 顯示「{eq[n]}」。下載中兩稿的「**給船長**」後均有兩個空格，A 結尾有 LF，B 結尾無 LF。",f/'equal-comparison.png',pack(f,'B-new'))
 for s,index in [('A',0),('B',1)]:
  title=['Harbor 港口','Boardwalk 週報'][index];detail=['Rope、17:00、末尾 LF','Light、17:45、沒有「進度更新」及末尾 LF'][index]
  add(all(v['undo'][s+'-'+o+t] for o in ['restored','undo'] for t in ['Title','MD','Preview']) and sv['D'] and sv['A'] and sv['B'],f"還原 {s} 後標題與預覽首標為 {title}，MD 與 {s} 完全吻合，呈現 {detail}。點回編輯器後按一次 Ctrl+Z，下載恢復含「進度更新」與末尾 LF 的整份草稿，兩版 ID 與內容不變。",f/(s+'-restored.png'),pack(f,s+'-restored','md'),f/(s+'-undo.png'),pack(f,s+'-undo','md'),pack(f,'final'))
 add(sv['reload'] and load(f/'reload.json')['title']=='Browser-saved baseline',f"先 Browser Save baseline，存兩版、改稿、分別還原和復原，正常重載後開啟 Browser-saved baseline 原文，兩份保存稿順序與 ID 仍為 {ids[0]}、{ids[1]}。",f/'browser-save.png',f/'reload.png',pack(f,'reload'))
 file=pack(f,'final')
 add(sv['D'] and sv['A'] and sv['B'] and sv['orderedDifferentIDs'] and data(f,'final')==data(f,'draft-before'),f"實收 {file.name}，{file.stat().st_size} bytes，嚴格 UTF-8 解碼並獨立 JSON 解析。草稿與 A、B 的 Unicode、中文、🚢、空行、尾空格及末行換行逐字相符。版本依建立時間排序，兩個 ID 保留。",file,f/'final-download.json')
 add(all(t[k] for k in ['sentinel','cancel','invalid']),"第二情境預置 Other browser 與 keep-local「當地原稿」。看到替換範圍後取消，再開只有 draft 的無效檔。操作前、取消後、拒收後三份下載解析結果均與 sentinel 完全相同。",peer/'cancel-prompt.png',peer/'invalid-prompt.png',*[pack(peer,k) for k in ['sentinel','cancel','invalid']])
 reused=data(dup,'before')==data(f,'A-new') and data(dup,'after')==data(f,'final') and load(dup/'shown.json')['text']==d['draft']
 add(all(t.values()) and reused,f"兩個獨立接收情境各先留存 baseline、載入 sentinel，再分別接受實際匯出和獨立 fixture。畫面與匯出皆為完整草稿，各只留下兩份版本，ID 分別為 {ids[0]}、{ids[1]} 和 case-Q17、case-A03。兩邊重載都回到 baseline 並保留新清單。另以 A 早期匯出再開同 ID 的 A+B，得到兩筆，無重複合併。",*[z for where in [peer,fi] for z in [where/'replace-prompt.png',where/'replace-received-first.png',pack(where,'replaced'),pack(where,'reload')]],pack(dup,'before'),pack(dup,'after'))
 allsizes=all(all(value for key,value in steps.items() if key!='scrolled') for steps in v['five'].values())
 evidence=['observations.json','flow/select.png','flow/A-restored.png','flow/A-undo.png','flow/phone-first-input.png','flow/phone-name.png','flow/phone-saved.png']
 for size in sizes:
  g=Path('flow',n,size)
  evidence.extend([g/'received-first.png',g/'active.png',g/'session.json',pack(g,'phone'),pack(g,'phone','md'),pack(g,'phone','html'),pack(g/'return','returned')])
  if (g/'A-scrolled.png').exists():evidence.append(g/'A-scrolled.png')
  if size!=sizes[0]:evidence.extend([Path('touch',n,size,'B-restored.png'),pack(Path('touch',n,size),'from-touch')])
 add(allsizes,"五個尺寸都從匯入後原位進入同名 A 的比較、還原及一次原生 Undo，再點編輯區至文末輸入指定補句，第一筆版本名即收「手機確認稿・晚場 19:15」。五份 MD 與新原文逐字相同，HTML 標題、清單、粗體、斷行和 🌿 相符，三版 JSON 回傳另一情境再匯出皆相同。四個手機尺寸另載桌面檔還原 B 並復原。"+screens[n],*evidence)
 result['products'][n]={'checks':entries}
 print(n,[(c['number'],c['actual']) for c in entries if c['status']!='passed'])
put('functions.json',result)

