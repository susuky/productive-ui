from parse import read,save,stamp,Path
from sys import argv
source=argv[1] if len(argv)>1 else 'measurements.json'
target=argv[2] if len(argv)>2 else 'results.json'
m=read(source)
entry={
 'Y25':('桌面 Examples，手機 Graph options → Examples，再選 Original GraphvizOnline example。','面板標題和 DOT 標頭有 ID，圖上黃點標示有註記。','桌面可直接按 Save review、Open review。手機從 Graph options 開啟。','可勾選 Include notes and selected node，取消後也有圖形專用連結。'),
 'Y31':('More options → Original example。','選中紫色點，標題顯示 ID，另一個有註記的點為虛線。','More options → Save review file 或 Open review file。Share 對話框也列出兩者。','Share 保留原生壓縮參數並在網址片段攜帶註記。'),
 'Y18':('File and examples → Original example。','由 Node 選單中 Review · east 與 Review · west 核對目標。','File and examples → Save review file 或 Open review。','Share 按鈕在手機呈連結圖示，開啟後 URL 有原生壓縮參數與 review。'),
 'Y24':('左上品牌選單 → Original Graphviz example。','圖中兩個 Review 直接標 east 與 west，註記以黃點標出，面板也有 ID。','直接使用 Save review，桌面用 Open，手機在左上品牌選單開啟。','Share 開啟原生壓縮連結，review 另外放在查詢參數。')}
m['plannedChecks']=48
m['plannedViewportObservations']=144
m['evaluatorNotes']=[
 {'first':'初讀 Ace 的設定選單時，先依 select 元素查找鍵盤模式。Keybinding 實際使用按鈕。','recovery':'沿可見 Emacs 按鈕操作，記錄真實 Ctrl+E、Ctrl+A 的列內移動及後續輸入。','evidence':['host-01/Y25/390x640/observed.json','host-02/Y25/390x640/observed.json','host-discovery.cjs','host.cjs']},
 {'first':'PostScript 第一版解析器將前言第 54 行的 % styles 視為節點，12 份為八項。','recovery':'限定實際 %%Page 至 %%PageTrailer 間的圖元，保留逐件 Ghostscript 渲染。原始成品檔案沿用，僅修正讀取器。','evidence':['parse-first.py','parsed-01.log','read-01/Y25/1440x900.json','parse.py','parsed-final-01.log','parsed-01/Y25/1440x900.json']},
 {'first':'列印引擎補測資料時，讀取上游原版的 selected 欄位觸發 KeyError。','recovery':'上游原版只比較圖形和引擎，節點識別與註記讀取成品輸出。','evidence':['read-engines.py','upstream-engines-01/Y25/1440x900/observed.json','operator-log.md']}]
for p in m['products']:
 a=p['alias'];example,identity,files,share=entry[a]
 p['hostDifferences']=['原版 Ctrl+F 搜尋後立刻 Ctrl+, 未展開設定。此成品同順序可開啟，選 Emacs 後列內操作成功。','原版及此成品在有位置資料的補測中，patchwork 呈七個節點、零條可見邊，切回 dot 恢復九條。','原版的 Share 會嘗試第三方縮網址並於受阻後產生本機壓縮網址。此成品直接走本機壓縮分支，外部請求為零。']
 k='graph' if a=='Y18' else 'dot'
 comments=[
 (example+'在 Ace 加註解，Ctrl+Z、Ctrl+Shift+Z，再 Undo。Ctrl+F 搜尋 cluster_1，打開 Editor settings 選 Emacs。','原範例 431 字元，輸入後 446，復原回 431，再做 446。搜尋選中 cluster_1。Emacs Ctrl+E 到欄 11，Ctrl+A 回欄 0，能繼續輸入。成品內有原 HTML、JS、CSS，Ace 目錄 380 檔，七份第三方聲明與宿主授權。'),
 ('在 Ace 以實際鍵盤輸入整份工作 DOT，下載 svg，再原生 Undo、Redo。','546 字元完整，XML 讀到七個節點名稱、九個有方向的邊 title，兩個同名節點皆為 Review。Undo 回 431 字元原範例，Redo 回工作圖。'),
 ('按圖中的 east，查看 incoming 與 outgoing。','進入 east 的是 start、archive，從 east 到 archive、north。' + ('列表還分列 return 和 draft。' if a=='Y25' else '面板方向與圖中箭頭吻合。')),
 ('按 east 寫兩行，切 west 查看空欄後輸入另一份，來回重選。','兩份內容各歸自己的 DOT ID。'+identity),
 ('切回 Ace 在首行新增 // review position，觸發重繪，回圖後原生 Undo，再選 west、east。','來源長度 546 → 565 → 546。重繪與復原前後均選 east，Draft, "北場" 與先核對兩條回路之間的換行完整。'),
 ('選 neato、Zoom in，拖動畫面，切換 DOT 與圖形、Fit。另開等同狀態操作六種格式、Raw SVG，並以有座標的同拓撲圖補測十個引擎。','原生滑鼠或觸控拖移向右 38、向下 14 CSS 像素。切回後位置與大小差皆為 0。SVG、PNG、JSON、XDOT、plain、PS 均下載，Raw SVG 顯示 7312 字元。十種引擎與上游顯示的節點、邊數一致。'),
 (files+'儲存 east/neato，切換到 west/dot，再於同一頁打開檔案。','同機重開直接回到 east、neato，完整 DOT 與兩份註記均復原。再選 west 讀到 West review; separate record.。'),
 ('由本機重開結果再次匯出，另開無狀態的瀏覽器環境，經檔案選擇器匯入。','獨立讀取工作檔頂層 '+k+'、engine、selected 和 notes 的兩個 ID。546 字元 DOT 完整，新環境第一畫面是 neato、east 與原兩行，七點九邊吻合。'),
 ('在接收者的註記欄 Ctrl+End、Shift+Home，改最後一行、Undo、Redo。選 west 再回 east，保存，在第二個乾淨接收者打開後再匯出。','新末行「已核，保留原圖」可復原至「先核對兩條回路」並重做。重新開啟與末次匯出保留新末行、第一行、west 原文、原 DOT、neato 和 east。'),
 ('從 neato 畫面下載原生 SVG 與 PNG，使用 XML、librsvg、Pillow 及圖面對讀。','SVG 七個 ID、九條有向邊、兩個邊標籤及七個節點標籤正確。PNG 375 × 305，七處標籤及九處箭頭可見，圖中沒有控制列或註記面板。'),
 ('原圖改為工作 DOT、neato，按可見 Share，讀取可選取的 URL 欄位並按 Copy，直接在新環境開啟原樣 URL。'+share,'上游阻擋一次 AllOrigins，原回退交付 527 字元連結。成品零外連，交付 680 字元連結。獨立解壓後 546 字元 DOT 與 neato 完整。成品及內附原版兩個接收者均復原七點九邊。'+p['shareMethod']),
 ('桌面以滑鼠、鍵盤，手機以觸控及文字輸入完成全程。收到修訂版再按 Ctrl+F 搜尋 east -> north，回到圖面。','三尺寸均按指定 CSS 尺寸、縮放 1 操作。桌面另用 Shift+Tab、Enter 選 west，Tab 輸入註記，再以空白鍵選 east。最後搜尋選中準確原文，回圖仍是 east、neato 及修訂後兩行。')]
 for i,(steps,obs) in enumerate(comments):
  c=p['checks'][i];c['firstPath']=steps;c['observation']=obs
  if i==0:c['evidence']+=['search-01/'+a+'/1440x900/observed.json','keys-01/'+a+'/1440x900/observed.json','upstream-search-01/Y25/1440x900/observed.json','upstream-keys-01/Y25/1440x900/observed.json']
  if i==10:c['evidence']+=['upstream-trace-01/Y25/1440x900/observed.json','parsed-01/upstream.json']
 p['passed']=sum(c['status']=='pass' for c in p['checks'])
save(target,m)
print([(p['alias'],p['passed']) for p in m['products']])
