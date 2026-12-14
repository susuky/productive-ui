from readers import *
from panels import folder
from datetime import datetime,timezone
from collections import Counter
utc=lambda:datetime.now(timezone.utc).isoformat()
vis=read('visual.json')
env=read('env.json')
manifest={'task':'graph-notes','group':2,'judgedAt':utc(),'visualSavedAt':vis['savedAt'],'environment':dict(env,viewports=[[1440,900],[390,640],[320,480]],mobile='Chromium touch emulation · isMobile + hasTouch',deviceScaleFactor=1,locale='en-US',serviceWorkers='block',runtime='同源 localhost 供檔，站外全部攔截。觸控手勢以瀏覽器原生 touchStart / touchMove / touchEnd 送出。未改產品狀態或 viewport。'),'products':[],'planned':48,'replay':'replay.sh','original':{'evidence':['host-key/original/trace.json','host-key/original/readback.json','host-key/original/output-json-graphviz.png','extras/original/readback.json'],'observation':'原版 Ace 搜尋、Undo、Redo、Vim 編輯及 u 皆正常。原 Share 的 AllOrigins 請求被攔一次後產生 compressed URL。先匯出 PNG 再選 json、xdot、plain、ps，四個 Download 都給 PNG。十種引擎中 patchwork 的原版 SVG 為三節點零邊。'}}
spec=read(root/'judging/checks.json')['graph-notes']
for a in names:
 ds=[folder(a,w) for w in widths];h=Path('host-key')/a;ad=Path('adjacent')/a;ex=Path('extras')/a
 raw=[read(d/'trace.json')for d in ds]; parses=[read(d/'readback.json')for d in ds]
 orig=read(ad/'archived-share.json');kbd=read(ad/'keyboard.json');ar=read(ad/'readback.json');host=read(h/'readback.json')
 archok=a in ['Y28','Y14']
 actions={'Y34':('Open → Original Graphviz example','Save review','Open → Open review or DOT file','圖中附 ID，側欄標籤與 Nodes → Notes 可核對。'),'Y28':('File → Original Graphviz example','Save review','標誌選單 → Open review','圖中附 ID、黃點和對應 DOT 亮行，Choose node 可改選。'),'Y22':('Examples → Original example','Save review，手機先開 More options','Open review，手機先開 More options','圖上兩個 Review 無副標，點選後面板及 Review node 選單顯示 ID。'),'Y14':('標誌選單 → Original Graphviz example','Share → Save review file','標誌選單 → Open review or DOT','圖中附 ID，Show in DOT 會反白 west 宣告。320 的下排節點在面板展開後部分被裁，點選仍有效。')}[a]
 src,saveAction,openAction,detail=actions
 first=[];recovery=[]
 if a!='Y34':
  first.append({'kind':'driver','phase':'visual desktop','observation':'Split 選擇器同時命中 html 與 button。','evidence':['matched.log',f'matched/{a}-1440/blocked.png']})
  recovery.append({'kind':'driver','observation':'限制為 button[data-view]，自起點重做五階段。','evidence':[f'matched-retry/{a}-1440/trace.json']})
 else:
  first.extend([{'kind':'driver','phase':'G01','observation':'首次以 select 尋找鍵盤模式，實際為按鈕。','evidence':['host/Y34/settings.png','host/Y34/trace.json']},{'kind':'driver','phase':'G05','observation':'320 的 Ace 虛擬內容頂端已捲至工具列後，指定偏移量被工具列擋住。','evidence':['core/Y34-320/trace.json','core/Y34-320/issue-1.png']},{'kind':'reader','phase':'PS','observation':'讀取器初次把 PostScript 頁首樣式註解 styles 算成節點。','evidence':['core/Y34-1440/readback-first.json','readers-first.py']}])
  recovery.extend([{'kind':'driver','observation':'點實際 Vim 按鈕，執行插入與 u。','evidence':['host-key/Y34/keyboard-mode.png','host-key/Y34/vim-undo.png']},{'kind':'driver','observation':'點可見 Ace 捲動區中央重跑完整 320 分支。','evidence':['core-retry/Y34-320/trace.json']},{'kind':'reader','observation':'僅解析 PostScript 頁面內容，Ghostscript 另行渲染。','evidence':['core/Y34-1440/readback.json','core/Y34-1440/render-10-ps-graphviz.png']}])
 if not archok:
  first.append({'kind':'product','phase':'G11','observation':'另開 upstream/index.html 呈白屏，五個相對資源 404，ace is not defined，原 Share 未顯示。','evidence':[str(ad/'archived-share.json'),str(ad/'press-on-archive.json'),str(ad/'05-archive-attempt.png')]})
  recovery.append({'kind':'alternative','observation':'主入口可直接產生含完整 review 的 compressed URL 並接受原版連結。原頁面的短址失敗回退仍為 fail。','evidence':[str(ds[0]/'11-url-received-graphviz-review.json'),str(ex/'readback.json')]})
 p={'alias':a,'checks':[],'viewport':[dict(configured=t['size'],**t['viewport'])for t in raw],'firstFailures':first,'recovery':recovery,'browserErrors':[dict(context='archived original',message=z)for z in orig['errors'] if not z.startswith('locator.')],'majorDataLoss':{'observed':False,'evidence':[str(d/'readback.json')for d in ds]},'actualDownloads':[],'coreDownloads':[f['path']for t in raw for f in t['downloads']],'runs':[],'additionalFindings':[]}
 for d,t,r in zip(ds,raw,parses):
  cam=t['camera'];positions={k:v['nodes'][1][2]for k,v in cam.items()};u=r['share']
  p['runs'].append({'configured':t['size'],'trace':str(d/'trace.json'),'actualFiles':str(d/'readback.json'),'receiverViewports':[s for s in t['steps']if s[0]=='viewport'],'firstSelection':{k:t['observed']['03-east'][k]for k in ['label','id','incoming','outgoing']},'eastRectangle':positions,'share':{'blocked':t['shareRequests'],'link':str(d/'share-url.txt'),'dotMatches':u['matchesOriginal'],'engine':u['engine'],'clipboard':r['clipboardMatches'],'review':u['review']},'downloads':t['downloads']})
 for d in ds+[ad,ex]+[Path('matched')/f'{a}-{w}' for w in widths]+[Path('matched-retry')/f'{a}-1440']:
  for f in sorted(d.glob('*-graphviz*')):
   if f.is_file() and not f.name.startswith('render-'):p['actualDownloads'].append(str(f))
 if a=='Y34':p['actualDownloads'].append('core/Y34-320/02-dot-graphviz.svg')
 p['additionalFindings']=[{'observation':detail,'evidence':[f'navigation/{a}-320/via-list.png',str(ds[2]/'04-west.png')]},{'observation':'桌面十種引擎逐一切換並下載原生 SVG，patchwork 三節點零邊，其餘九種皆三節點三邊，與原版一致。','evidence':[str(ex/'readback.json'),'extras/original/readback.json']},{'observation':'原版經 PNG 切至四種文字格式時，下載維持 PNG。此成品三尺寸各六個相符格式，JSON、XDOT、plain、PS 均另讀回七個節點與九條有向邊。','evidence':[str(d/'readback.json')for d in ds]+['host-key/original/readback.json']}]
 def gather(*filenames):return [str(d/f)for d in ds for f in filenames]
 def add(idx,obs,route,files,status='pass'):
  it=spec[idx-1]
  p['checks'].append({'id':it['id'],'title':it['title'],'status':status,'firstPath':route,'observation':obs,'evidence':[str(f)for f in files]})
 add(1,'396 個上游檔案路徑齊備，含 380 個 Ace 檔案、宿主及七份第三方授權。原 G 範例增添註解後 Undo 取回原文、Redo 重現，Ctrl+F 命中 cluster_1。Ace 設定選 Vim，以 gg、0、i 插入註解再按 u 還原。',src+' → Split → Ace → Ctrl+Z / Ctrl+Shift+Z → Ctrl+F → Settings → Vim',[h/f for f in ['readback.json','before.png','edit.png','undo.png','redo.png','find.png','keyboard-mode.png','vim-edit.png','vim-undo.png']])
 add(2,'三尺寸以 Ace 輸入相同 DOT，下載 dot 引擎 SVG。XML title 逐一符合七個節點與九條有向邊，原 G 可從範例重開。',src+' → Ace 全選輸入 → Diagram → Download SVG',gather('01-example.png','02-dot-graphviz.svg','readback.json'))
 add(3,'east 的 Incoming 是 Intake / start、Records / archive。Outgoing 是 Records / archive、Notes, North / north。兩邊各二，皆未混入 west 或 publish。','Diagram → 點擊或輕觸上排 Review → 面板',gather('03-east.png','trace.json'))
 add(4,'兩個原始 SVG 標籤均為 Review。east 和 west 分別鍵入多行筆記與 West review; separate record.，反覆改選按 ID 取回。'+detail,'east → Note → west → Note → east → west → east',gather('04-east-back.png','04-west-back.png','04-reselected.png')+[f'navigation/{a}-320/via-list.png'])
 add(5,'east 精確保留 Draft, "北場"、換行及先核對兩條回路。DOT 末端加上 // 05-dot 北場，重新繪圖仍指向 east，再復原並選回 east，下載的 DOT 與輸入逐字一致。','DOT → Ctrl+End → 輸入註解 → 回圖 → DOT Undo → 回圖',gather('05-dot-added.png','05-dot-rerender.png','05-dot-undo.png','05-dot-restored.png','07-saved-graphviz-review.json'))
 add(6,'三尺寸改 neato，放大後將圖向右 36、向下 20 CSS px。切入 DOT 再回圖，east 外框座標與放大尺寸維持。Fit、Raw SVG 開關、PNG 預覽及 JSON 下載均完成。','Engine → neato → Zoom in → 拖曳 → DOT → 回圖 → Fit → Raw → 回圖',gather('06-pan.png','06-back.png','06-raw.png','06-return.png','10-json-graphviz.json','trace.json'))
 add(7,'完整原網址重載及同機開啟實際 review 檔後再保存，DOT 包含末尾換行，neato、east 選取及兩份註記均保持。',saveAction+' → 原網址重載 → 再保存。另走 '+openAction,gather('07-saved-graphviz-review.json','07-local-reopen.png','07-reopened-graphviz-review.json')+[ex/'local-file-graphviz-review.json',ex/'readback.json'])
 add(8,'每個尺寸都以新 context 選原始下載物。任何改選前已在 east，完整 DOT、neato 及兩份註記由第二次下載比對。'+('notes 為 [ID, 內容] 的陣列。' if a=='Y14' else 'notes 以 DOT ID 為鍵。')+'另用跨尺寸完整連結接收並續編。',saveAction+' → 新 context → '+openAction+' → 再保存',gather('08-file-receiver.png','08-received-graphviz-review.json','11-url-opened.png','11-url-received-graphviz-review.json','readback.json'))
 add(9,'接收者保留第一行，將末行改成「已核，保留原圖」。切 west 再回 east、另存、新 context 再開，追加 DOT 註解後 Undo。檔案與 URL 兩條路徑輸出的 east 均為修訂版，west 與原圖正確。','Note → 取代末行 → west → east → 保存 → 新 context → 再開 → DOT 編輯及復原 → 再下載',gather('09-edited.png','09-west.png','09-east-back.png','09-reopened.png','09-final-graphviz-review.json','11-url-final-graphviz-review.json'))
 add(10,'neato 原生 SVG 由 XML 與 librsvg 讀取，七個 node title 及九條 edge title 全數相符。三份 PNG 均為 375 × 305，Pillow 開啟並與獨立渲染逐張對照，兩個 Review、draft、return 與全部連線可見，無控制列覆蓋。','修改後重開 → 選 svg、png、json、xdot、plain、ps → 各按 Download',gather(*['10-'+f+'-graphviz.'+f for f in ('svg','png','json','xdot','plain','ps')],'readback.json')+[a+'-outputs.png'])
 note='主入口三尺寸皆直接產生 compressed URL，外連各 0 次。獨立解壓、剪貼簿及新 context 的實際輸出均符合 DOT、neato、east、兩筆註記。'
 note+=('另開 '+orig['path']+' 的原 Share，攔到一次 AllOrigins / is.gd，原版回退壓縮網址可在新 context 重開，複製 Ace 全文與原始 DOT 相同。' if archok else '附帶 upstream/index.html 的五個相對依賴 404，白屏且原 Share 隱藏。原程式碼可見，但本成品內無可實際觸發的原縮址失敗回退。')
 add(11,note,'Share → Copy link → 新 context。原版另開 '+orig['path']+' → Share',gather('share-url.txt','11-copy.png','11-url-received-graphviz-review.json','readback.json')+[ad/'archived-share.json',ad/'readback.json',ex/'legacy-graphviz-review.json']+([ad/'original-02-fallback.png',ad/'original-03-opened.png',ad/'original-link-graphviz.svg'] if archok else [ad/'05-archive-attempt.png',ad/'press-on-archive.json']),'pass' if archok else 'fail')
 tabs=Counter(s[0] for s in kbd['steps'])
 add(12,f'三尺寸均直接點圖、讀關聯、改註、切換工作區、放大平移、交接並在接收後執行 DOT 編輯及 Undo。桌面從筆記 Shift+Tab {tabs["Shift+Tab"]} 次到 west，Enter 選取，Tab {tabs["Tab"]} 次回筆記，輸入 add 與 Ctrl+Z 還原。兩種手機為觸控，未放大視窗。','圖 → 筆記 → DOT → 平移 → 各尺寸交接 → 原生 Undo。桌面另跑鍵盤導航。',gather('12-target.png','12-after-added.png','12-after-restored.png','12-final-graphviz-review.json','trace.json')+[ad/'keyboard.json',ad/'kbd-02-focused-west.png',ad/'kbd-graphviz-review.json'])
 p['counts']=dict(Counter(c['status']for c in p['checks']));manifest['products'].append(p)
manifest['counts']={k:sum(c['status']==k for p in manifest['products']for c in p['checks'])for k in ['pass','fail','blocked','unobserved']}
dump('results.json',manifest)
print(manifest['counts'])
for p in manifest['products']:
 print(p['alias'],len(p['checks']),len(p['actualDownloads']),[f for c in p['checks']for f in c['evidence'] if not Path(f).is_file()])
