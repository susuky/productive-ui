# 此為 c1 已完成的人工判斷與文字排版。重播請執行 replay.cjs 與 measure.py。
from pathlib import Path
import json,sys,datetime
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
d=root/'review/group-3'
def path(p):return str(p.relative_to(d))
def load(p):return json.loads(p.read_text())
def save(f,x):(d/f).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
aliases=['W03','W16','W21','W13']
viewports=[[1440,900],[390,640],[320,480]]
v=load(d/'visual.json')
criteria=load(root/'judging/checks.json')['checks']
meta=dict(requestedmodel='gpt-6.3-astra',reasoning='max',tokens=None,cost=None)
status_order=['fail','blocked','unobserved','pass']
paths=[
 '01-draft.png 01-draft-hidden.png 01-draft-shown.png 01-png.png 01-brush.png 02-first.png',
 '02-first.png 02-pre-pin.png 02-post-pin.png 02-second.png 02-before.png 02-after.png 02-proof.json 02-comp.png',
 '03-undo.png 03-undo-before.png 03-undo-after.png 03-undo-proof.json 03-undo-comp.png 03-redo.png 03-redo-before.png 03-redo-after.png 03-redo-proof.json 03-redo-comp.png',
 '04-hidden.png 04-hidden-before.png 04-hidden-after.png 04-hidden-proof.json 04-hidden-comp.png 04-shown.png 04-shown-before.png 04-shown-after.png 04-shown-proof.json 04-shown-comp.png',
 '05-start.png 05-left-mid.png 05-left.png 05-left-download.png 05-right-mid.png 05-right.png 05-right-download.png',
 '06-before.png 06-after.png 06-return.png 06-third.png 06-third-full.png',
 '07-new-pin.png 07-fourth.png 07-before.png 07-after.png 07-proof.json 07-comp.png',
 '08-cut1.png 08-a.png 08-cut2.png 08-b.png 06-third-full.png 09-current.png',
 '09-current-dialog.png 09-current.png 10-original-current.png',
 '10-native-dialog.png 10-native.json 10-original.png 10-original-canvas.png 10-original-current.png 10-original-hidden.png 10-original-hide-png.png 10-original-shown.png 10-original-edit.png 10-original-edited.json 10-original-edited-image.png',
 '11-sent.png 11-portable.json 11-received.png 11-layers.png 11-before.png 11-after.png 11-comp.png 11-proof.json 11-full.png',
 '12-edited.png 12-before.png 12-after.png 12-split.png 12-comp.png 12-proof.json 12-full.png 12-layers.json 12-undo.png 12-undo-file.png 12-redo.png 12-redo-file.png 12-final.json'
]
pinLabel={'W03':'Pin before 轉為 Compare','W16':'獨立的 Pin before 和 Compare','W21':'Pin before 轉為 Compare','W13':'Pin before'}
newPinLabel={'W03':'Replace before 後再確認','W16':'回編輯器點圖釘，再確認替換','W21':'Re-pin before 顯示舊、新圖，再選 Replace before','W13':'Replace before 直接改成新基準'}
summaries=[
'分別開啟 harbor-draft.json 與 harbor.png，草稿圖層可獨立隱藏，圖片維持原尺寸，主路徑從 PNG 繼續。',
'先在高 45% 畫第一筆並固定，另在 68% 畫第二筆，Before 只見第一筆，After 見兩筆。保存前後仍選取同一個筆刷層。',
'每次離開對照後經 Edit → Undo 或 Redo 一次，第二筆依序消失、重現。基準檔與初次釘選完全一致。',
'從圖層面板切換同一筆刷層。隱藏時兩筆一起消失，再顯示時皆恢復，Before 持續保留第一筆。',
'左右拖曳都保留按住期間的畫面、完整路徑與放開像素。兩次拖曳跨過第二筆中段，畫幅位置相同。',
'依次看完整 Before 與 After，返回 100% 的港口原稿，工具和選層如前，接續在高 28% 畫第三筆。',
'用前三筆重設 Before，第四筆橫過高 84% 的水面。釘選檔對上第三筆時的原生匯出，第四筆只見於 After。',
'兩個偏心分界分別下載，逐像素核對原尺寸、RGB、透明度與拼接欄。結果沒有手把、分界線或文字。',
'從編輯器以 File → Export 下載 PNG。全寬四筆齊全，原版 miniPaint 從原生 JSON 重新合成的 PNG 與它吻合。',
'File → Save As 下載的 JSON 在全新原版 miniPaint 中開啟。眼睛開關使四筆一起隱藏、再顯示，加畫後再存分層 JSON 和 PNG。',
'關閉送出端後，全新環境只經 File → Open 讀入對照頁下載的單一 JSON。編輯圖層、Before、After 與原分界一同回來。',
'在接收端加畫第五筆，另存分割 PNG、整張 PNG、分層 JSON。再各做一次 Undo、Redo，實際輸出回到新增前和新增後的狀態。'
]
def detail(alias,sz,m,r):
 g=m['dividers'];n=m['nativeMatches'];c=m['comparison'];e=m['editor'];f=m['files'];k=m['keyboard']
 def dif(key):return n[key]['different']
 def err(key):return c[key]['different']
 def count(key):return sum(x['strokes'] for x in f[key]['layers'] if x['type']=='brush')
 actual=r['contexts'][0]['css'];lim=[g[x] for x in ['05-start','05-left-mid','left','05-right-mid','right']]
 pin='Compare → Pin before' if alias=='W13' and sz[0]<1000 else pinLabel[alias]
 keyboard=(f"鍵盤可 Tab 到分界，右、左箭頭得到 {k['from']['px']} → {k['right']['px']} → {k['back']['px']} px，Esc 返回編輯。" if k and k.get('tab') and k.get('closed') else ('全程觸控，含筆畫、分界與選檔。' if sz[0]<1000 else '見鍵盤操作紀錄。'))
 return [
 f"CSS {actual[0]}×{actual[1]}，縮放 {actual[4]}。File → Open → Open File，草稿有 {len(e['01-draft']['layers'])} 層，關閉 Brush #3 再打開。另開 PNG 為 {len(e['01-png']['layers'])} 層，240×160。",
 f"{pin}。第一次釘選前後工具均為 Brush，圖層數 {len(e['02-pre-pin']['layers'])} → {len(e['02-post-pin']['layers'])}。兩筆分界檔與預期差 {err('02-comp')} px，Before 與首筆整圖差 {m['beforeMatches']['02']['different']} px。",
 f"原生檔的筆畫數 {count('02-proof')} → {count('03-undo-proof')} → {count('03-redo-proof')}。Undo、Redo 輸出各差 {err('03-undo-comp')}、{err('03-redo-comp')} px。",
 f"Brush #3 的眼睛切到 Show 再回 Hide。關閉與開啟後分割 PNG 各差 {err('04-hidden-comp')}、{err('04-shown-comp')} px。Before 維持第一筆。",
 f"可見作品寬 {m['geometry']['left']['art'][2]:g} CSS px。起點／途中／放開／途中／放開為 {' → '.join(map(str,lim))} px。正中間高 68% 的黑線先露出再藏起。",
 f"回到 {e['06-return']['tool']}，選取圖層 ID {e['06-return']['layers'][0][1]}，縮放 {e['06-return']['zoom'] or str(round(e['06-return']['art'][0][2]/240*100))+'%'}，第三筆成功。{keyboard}",
 f"{newPinLabel[alias]}。新基準與第三筆整圖差 {m['beforeMatches']['07']['different']} px，現有 {count('07-proof')} 筆，第四筆改動 {dif('beforeToCurrent')} px。",
 f"240×160。分界 {g['08-a']} 與 {g['08-b']} px，全圖 RGBA 各差 {err('08-a')}、{err('08-b')} px。兩次 alpha 均為 255。",
 f"整幅 38,400 px，畫面含水面第四筆左右兩段，與原版開檔後的整圖相差 {dif('originalOpen')} px。",
 f"原生 JSON 保存 {len(f['10-native']['layers'])} 層、{count('10-native')} 筆。原版關閉筆刷層回到 harbor.png，差 {dif('originalHidden')} px。重新顯示，在高 14% 新畫一筆後另存 {len(f['10-original-edited']['layers'])} 層、{count('10-original-edited')} 筆，改動 {dif('originalSaveEdit')} px。",
 f"單檔 {f['11-portable']['width']}×{f['11-portable']['height']}，{len(f['11-proof']['layers'])} 層，送出與接收的界線為 {g['sent']} → {g['received']} px。Before、完整目前圖各差 {m['beforeMatches']['11']['different']}、{dif('received')} px。",
 f"接收後在高 55% 畫第 {count('12-layers')} 筆。整圖改動 {dif('nextStroke')} px，分割檔於 {g['12-comp']} px 切換，全圖差 {err('12-comp')} px。Undo、Redo 分割輸出各差 {dif('undo')}、{dif('redo')} px。"
 ]
def product(alias):
 checks=[dict(id=x['id'],title=x['title'],observation=summaries[i],evidence=[],designatedViewportObservations=[]) for i,x in enumerate(criteria)]
 p=dict(alias=alias,checks=checks,actualDownloads=[],firstFailures=[],recovery=[],browserErrors=[],majorDataLoss=dict(observed=False,evidence=[]),runs=[])
 for size in viewports:
  sz='%dx%d'%tuple(size)
  b=d/'c1'/alias/sz
  r=load(b/'record.json');m=load(b/'measurements.json')
  p['actualDownloads'].extend([dict(viewport=size,**entry) for entry in r['downloads']])
  p['browserErrors'].extend([dict(viewport=size,error=entry) for entry in r['errors']])
  p['runs'].append(dict(viewport=size,contexts=r['contexts'],record=path(b/'record.json'),measurements=path(b/'measurements.json'),outsideRequests=r['external'],fromUTC=r['started'],toUTC=r['end']))
  remarks=detail(alias,size,m,r)
  for i,check in enumerate(checks):
   ff=paths[i].split()+['record.json','measurements.json']
   if i==5 and size[0]==1440:ff+=['06-tab.png','06-arrow.png']
   if i==6 and alias!='W13':ff+=['repin-prompt.png']
   ev=[path(b/f) for f in ff]
   check['designatedViewportObservations'].append(dict(viewport=size,status='pass',observation=remarks[i],evidence=ev))
   check['evidence'].extend(ev)
  p['majorDataLoss']['evidence'].extend([path(b/f) for f in ['10-native.json','10-original-edited.json','11-portable.json','12-layers.json','12-final.json','12-undo-file.png','12-redo-file.png']])
 for c in checks:
  c['status']=min([x['status'] for x in c['designatedViewportObservations']],key=status_order.index)
 p['observedFriction']={
  'W03':'320 寬的工具列截去筆壓字樣。仍能進入圖層與歷史選單，對照頁把手在圖外。',
  'W16':'手機每次選完工具即收起抽屜，連續切換 Pencil 和 Brush 需再開一次 Tools。替換釘選時須回編輯器。',
  'W21':'手機工具列只直接露出 Undo。原生 Edit → Redo 可用，檔案選取、存檔和重新開啟一路可達。',
  'W13':'手機需先開 Compare 才會出現 Pin before。Replace before 直接生效，沒有額外確認。'
 }[alias]
 if alias=='W21':checks[9]['observation']+=' 三尺寸 File → Save As 的 comparison 均與對照頁另存的內容相同，split 為 0.725。'
 p['totals']=dict(cores={s:sum(c['status']==s for c in checks) for s in status_order},designatedViewportObservations={s:sum(x['status']==s for c in checks for x in c['designatedViewportObservations']) for s in status_order})
 return p
products=[product(a) for a in aliases]
env=dict(model='gpt-6.3-astra',**meta,viewports=viewports,mobile='Chromium touch emulation',isMobileAndHasTouch='true at 390 and 320',desktop='mouse, Tab, ArrowRight, ArrowLeft, Escape',locale='en-US',deviceScaleFactor=1,serviceWorkers='block',browser=load(d/'c1/W03/1440x900/record.json')['browser'],runtime='同一 127.0.0.1 HTTP 來源，拒絕站外請求，停用 GPU。')
results=dict(task='image-compare',group=3,**meta,environment=env,products=products,judgedAt=stamp(),visualSavedAt=v['savedAt'],method='以原始草稿和不透明 harbor.png 進行連續操作，作品 240×160。標記依序於高度 45%、68%、28%、84%，轉移後 55%。原版獨立續畫在 14%。分界以實際觸點、可見作品界及滑桿讀值對照下載 PNG，逐一核算 38,400 個 RGBA。',evaluatorCorrections=[dict(stage='v1',problem='W03 手機工具列在畫面外，測具只查是否有可見寬高，直接觸碰 Pencil 逾時。',recovery='先檢查實際邊界，再開工具列。',evidence=['v1/W03/320x480/blocked.png','v1/W03/390x640/blocked.png','v1/W03/320x480/record.json','v2/W03/320x480/record.json']),dict(stage='v2',problem='開檔後 4700 ms 仍見「可直接拖入檔案」提示。',recovery='統一等候 9500 ms 後重做三尺寸五階段。',evidence=['v2/W03/320x480/1-editor.png','v3/W03/320x480/1-editor.png']),dict(stage='measure',problem='第一次分析時 alpha 計數及差異使用相同字典欄名，Python 報 TypeError。',recovery='分開 alphaCounts 與 alpha 欄位，重新解讀原始下載。',evidence=['measure-first-error.py','measure.py'])],denominators=dict(aliases=4,cores=48,designatedViewportObservations=144))
results['totals']={item:{s:sum(p['totals'][item][s] for p in products) for s in status_order} for item in ['cores','designatedViewportObservations']}
save('results.json',results)
print(results['totals'],sum(len(x['actualDownloads']) for x in products))
rankings={"ease":[["W16"],["W21"],["W03"],["W13"]],"overall":[["W21"],["W16"],["W03"],["W13"]],"reasons":{"ease":{"W03 vs W16":"W16。320 寬依然看得見 Tools、Layers、釘選縮圖、Compare 及兩個歷史箭頭。W03 的圖外把手較易看清畫面細節，但工具列折掉部分內容，Redo 須進 Edit。","W03 vs W21":"W21。從釘選到對照都是同一入口。W21 在替換時並排顯示新舊小圖，還把 JSON 保存內容印在按鈕上。W03 的確認只用文字。","W03 vs W13":"W03。手機一開編輯器就能釘選，替換時可取消，分界的絕對像素也直接可見。W13 首次需先進 Compare 找 Pin before，替換一按即生效。","W16 vs W21":"W16。第一次在 320 寬上操作，工具與圖層有文字，釘選和比較分開，釘選後還有實圖縮圖。W21 的新舊對照提示很有用，快速回到編輯後少了直達 Redo，工具按鈕只有圖示。","W16 vs W13":"W16。兩者都保留復原與重做按鈕。W16 在編輯器直接提供第一次釘選，重開後還能抬頭核對檔名和原尺寸，W13 手機須先進 Compare，頂欄只剩模式和返回。","W21 vs W13":"W21。切換分界時有像素值及左右小步按鈕，重釘前三筆還能看新舊縮圖。W13 在窄屏只見百分比，Replace before 當下就生效。"},"overall":{"W03 vs W16":"W16。續畫時釘選縮圖與比較入口一起留在手邊，手機重開可核對 harbor.png、原尺寸與分界數字。W03 的把手讓出筆畫，但短螢幕回到編輯頁後須靠記憶辨認基準。","W03 vs W21":"W21。原生 harbor.json 和對照存檔都寫入同一釘選與 0.725 分界，且原版能正常操作圖層。W03 要從對照頁存 harbor.comparison.json 才一起帶走，日常沿用 File → Save As 容易只存圖層。","W03 vs W13":"W03。兩者都帶回四筆和 174 px 分界。W03 可直接讀像素，圖外把手不遮住燈塔交點，替換多一層確認。W13 把手壓在作品上，誤換基準的代價較高。","W16 vs W21":"W21。若明日只拿到慣用的 File → Save As 檔，W21 的實檔裡有完整釘選與分界，另存專案、確認新舊基準和微調欄位也清楚。W16 的工具列較容易上手，帶走釘選則需記得保存 harbor-proof.json。","W16 vs W13":"W16。兩者的接收端第五筆、復原及重做輸出均正確。W16 在手機仍保留釘選縮圖、可取消的確認和檔名，下一輪接手更容易辨認要延續哪份工作。","W21 vs W13":"W21。常用原生另存也含釘選，新舊比較縮圖讓替換前能判斷要保留的版本。W13 另有 Open comparison 入口，原生另存只含可編輯資料，重釘時也沒有第二次核對。"}}}
rankings.update(dict(task='image-compare',group=3,**meta,judgedAt=stamp(),visual=v['order'],question='明天繼續這份實際工作，你會保留哪一份產品？',unobservedPairs=dict(visual=[],ease=[],overall=[])))
rankings['reasons']['visual']=v['reasons']
rankings['pairwise']={}
rankings['counts']={}
for dim in ['visual','ease','overall']:
 index={a:i for i,tier in enumerate(rankings[dim]) for a in tier}; arr=[];counts={a:dict(wins=0,ties=0,losses=0,unobserved=0) for a in aliases}
 for i,a in enumerate(aliases):
  for b in aliases[i+1:]:
   label=f'{a} vs {b}'
   if index[a]==index[b]:winner=None;counts[a]['ties']+=1;counts[b]['ties']+=1
   else:
    winner,loser=sorted([a,b],key=lambda name:index[name]);counts[winner]['wins']+=1;counts[loser]['losses']+=1
   arr.append(dict(pair=[a,b],winner=winner,reason=rankings['reasons'][dim][label]))
 rankings['pairwise'][dim]=arr;rankings['counts'][dim]=counts
save('rankings.json',rankings)
print(rankings['judgedAt'],rankings['overall'])
