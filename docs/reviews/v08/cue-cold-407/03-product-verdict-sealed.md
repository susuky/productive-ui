# Cue Desk — 獨立冷審產品判決 407

## 判決

**願意日用：是。第一眼視覺驚豔：否。世界級：否。**

我會把 Cue Desk 用於演出提示、完整交代與交班。這次實際做完長文編輯、原生 Undo／Redo、調整順序、取消與恢復、待續寫草稿、全關閉後續作、兩次完整交接，以及兩位接班者各自的新工作。資料保存和交接是產品最強的部分。

世界級判決依第一眼之前封存的門檻作答：整體必須至少 92、各維度至少 85、第一眼視覺至少 90。這次整體 **92.4／100**；第一眼 **85.5／100**，因此世界級答案為否。原定門檻沒有在操作後調整。

| 維度 | 權重 | 分數 | 判斷 |
|---|---:|---:|---|
| 完整資料保存與交接 | 30% | 99 | primary、alternate、兩個空白接收端及重開往返皆逐值一致；包含原 IDs、全文、順序、歷史與草稿 |
| 完成工作與原生控制 | 25% | 91 | 所有指定主要工作完成；長提示的移動操作在完整備註末端，調順序需要先向下捲 |
| 可讀性與不同尺寸操作 | 20% | 89 | 390、320×568 及 Chrome 原生 200% 都可完成編輯；短螢幕具有 textarea 與表單兩層捲動 |
| 信任與工作延續 | 15% | 90 | 草稿、已保存值及交接能完整恢復；本次虛擬顯示環境出現兩次 Chrome 退出，原始失敗保留 |
| 視覺與互動細節 | 10% | 86 | 深綠、淡黃和提示順位很清楚；空白首頁的巨幅區塊、重複箭頭與大面積留白未形成令人驚豔的工作空間 |

未四捨五入加權總分：92.35。日用門檻 85、資料維度門檻 90 均通過；本輪完成時沒有未解決的資料遺失或核心工作阻斷。

## 第一眼封存

評分規則在開啟產品之前寫入 [01-frozen-rubric.md](01-frozen-rubric.md)。第一次實際開啟是全新 Chrome profile、1440×900 的空白產品畫面；我先看原始截圖，再封存 [02-first-impression-sealed.md](02-first-impression-sealed.md)，之後才展開資料與工作操作。

第一眼四項等權：構圖與層級 87、字體與間距 85、演出工作的識別性 82、完成度與一致性 88，平均 85.5。深綠與淡黃有辨識度，建立場次入口直接；巨幅空白狀態卡片和下方大片空間讓我感到整潔，沒有帶來驚豔。匯入後的下一提示焦點比空白首頁更有說服力；第一眼分數保留原值。

原圖：[01-first-actual-desktop.png](../../../../evidence/v08/cue-cold-407/screens/01-first-actual-desktop.png)。

## 完整工作結果

| 實際工作 | 結果與主要證據 |
|---|---|
| primary 原始完整匯入，再原生下載 | 全結構逐值一致，diff=[]；01-primary-roundtrip-diff.json |
| 長備註原生輸入 | 完整段落、特殊字元與末尾換行保持；02-native-editor-undo-redo.json |
| Ctrl+Z／Ctrl+Shift+Z | 原文、撤回值、重做值均保存並比較；desktop、390、320、native 200% 的直接文字編輯均符合預期 |
| 工作層級撤回／重做 | 全長備註回到原值，再重做回到完整新值；downloads/03、04 |
| 調整提示順序 | t6 從 t5 後移到 t5 前；Undo 回原順序、Redo 回新順序；tasks 值保持原樣；downloads/05–07 |
| 取消／恢復 | 取消只新增 cancelled=true；全文與 ID 保留；恢復後 cancelled=false，內容相同；downloads/08、09 |
| 原有草稿 | 原始 t5 草稿可續編，關閉後連同原結構完全保留；03-draft-restore-comparison.json |
| 新待續寫工作 | 已保存備註維持舊值，未完成新值留於 drafts；可換場次、窄螢幕與重開後續編 |
| 交班單 | 真實下載 cue-desk-handoff.md，13,813 字元，包含完整已保存交代與未完成草稿；downloads/18-handoff-sheet.md |
| 版本內容與恢復 | alternate 的修改前／後全文可讀；還原這個版本得到完整舊值；Undo 回完整新值；downloads/33、34 |
| 最終工作 | 10 場、31 個提示、109 筆歷史、3 份草稿；完整檔為 downloads/29-recipient-b-final-whole-work.json |

原始 primary 是 8 場、27 個提示、87 筆歷史、2 份草稿；alternate 是 8 場、29 個提示、61 筆歷史、2 份草稿。數量只作索引，驗證使用完整物件和每個值。兩份原始檔沒有嵌入媒體欄位或 data/blob 媒體值；備註中的 Riverbank_Final_v3.mov 等素材名稱保持完整字串。原始檔副本在 evidence/v08/cue-cold-407/inputs。

## 兩個真正空白的接收端

A 與 B 各自使用此前不存在的新 profile、新 origin；每個接收端都先拍空白畫面，透過「下載全部資料」取得原生空白檔，確認 shows=[]、drafts={}，再進行匯入。

A 接收主工作台全關閉並重開後下載的完整工作。第一次匯入再下載的全部值一致。A 建立「河口午場｜接班後的新演出」，填完日期、開門、演出、舞監與多段交代；新增兩個完整提示、改順序、完成一個提示，留下另一個提示的待續寫內容；再續編收到的 t6 草稿並保存確認結果。原有未改動場次保持逐值一致。

B 從空白接收 A 的完整交接檔，第一次匯入再下載的全部值一致。B 建立「山丘夜場｜第二班的完整排練」和兩個完整提示，完成取消／恢復、完成提示、390px 編輯、原生 Undo／Redo，留下自己的草稿；接著完成 A 留下的待續寫內容。B 重載頁面後再下載，全部值與重載前一致。

| 邊界 | 完整比較 |
|---|---|
| primary → 第一次下載 | diff=[] |
| 主工作台全關閉前 → 冷重開後下載 | diff=[] |
| 主工作台 → 空白 A → A 第一次下載 | diff=[] |
| A 最終工作 → 空白 B → B 第一次下載 | diff=[] |
| B 最終工作 → 重載 → 再下載 | diff=[] |
| alternate 原始完整檔 → 第一次下載 | diff=[] |

對應檔案：01-primary-roundtrip-diff.json、19-cold-third-full-diff.json、20-recipient-a-full-roundtrip-diff.json、21-recipient-b-full-roundtrip-diff.json、24-recipient-b-final-reload-diff.json、25-alternate-full-native-diff.json。

## 390、320 與 Chrome 原生 200%

390×844 與 320×568 以真實 Chrome 頁面完成原生文字輸入、撤回、重做、保存／留草稿、下載和再續編。320 編輯器的關閉與三個底部動作均為 44px 高，按鈕在畫面範圍內，沒有水平溢出。完整閱讀區的 textContent 與保存的完整 notes 相等。

Chrome 200% 使用 X407 上的 xdotool 原生鍵盤快捷鍵，沒有 CSS zoom、transform 或縮圖替代。原生 Chrome 截圖顯示 200%，innerWidth 由 1440 變成 720，devicePixelRatio 由 1 變成 2。編輯器中的原生文字輸入、Undo／Redo、保留草稿與下載成功。

Page.captureScreenshot 在頁面已有 scrollY 時把 top-layer dialog 擷取到錯誤位置；原始失敗圖 19、重現圖 37 均保留。原生整個視窗的 38、39 顯示編輯器正常位於內容區頂端，底部動作完整可見。原生圖 39 是判定實際使用畫面的依據。

- [320 編輯器末端](../../../../evidence/v08/cue-cold-407/screens/13-phone320-editor-end.png)
- [原生 Chrome 200%](../../../../evidence/v08/cue-cold-407/screens/18-native200-browser.png)
- [原生 200% 編輯器完整視窗](../../../../evidence/v08/cue-cold-407/screens/39-native200-editor-browser-clean.png)

## 整個瀏覽器與伺服器關閉後

關閉原 context、Chrome 程序和 27640 的 HTTP server；後續程序觀察確認原 Chrome 已不存在，server 連線失敗。使用同一個已有工作 profile 開啟新的 Chrome，初始頁面只有 about:blank，在第一次導航之前設定 offline。

前兩次新 Chrome 嘗試保留了工作畫面，但匯出時 Chrome 退出；第二次另有一次 Page.captureScreenshot 錯誤。原始輸出與圖像完整保留。瀏覽器 log 同時有 GPU 初始化錯誤；第三次僅為測試瀏覽器增加 --disable-gpu，產品、原始輸入與 profile 工作內容沒有修改。第三次完整讀取草稿與下載成功，與關閉前逐值一致。

第三次首導航前 navigator.onLine=false；首導航後 Chrome 回報 true，原始紀錄在 17-cold-third-pre-navigation.json 和 18-cold-third-post-navigation.json。HTTP server 全程停止。這次實際完成了無應用伺服器回應的冷重開、完整待續寫讀取與整份資料下載。

## 原始失敗與判讀

| 原始事件 | 保留證據 | 判讀與後續 |
|---|---|---|
| 初次 exec 使用絕對 cwd 被工具拒絕 | 29-initial-tool-path-failure-original.json；job 52b27ca7146140058ec18d5f9e6429b3 | 工具參數問題；改用已授權專案的相對 cwd 後啟動同一個獨立 controller |
| 第一次冷重開匯出時 Chrome 退出 | 10-first-cold-export-failure-original.log、20-cold-offline-first-navigation.png | 原始失敗保留；工作內容仍在 profile |
| 第二次冷重開 Page.captureScreenshot 失敗 | failure-cold-second.json、23-cold-second-native-screen.png | 當時 Chrome 仍存活；原生視窗擷取成功 |
| 第二次冷重開下載時 Chrome 再退出 | failure-cold-second-continue.json | --disable-gpu 的下一次重開完成整個相同工作；GPU／虛擬顯示環境是目前證據支持的原因方向 |
| 新場次的第一提示按鈕 selector 不符合 | failure-recipient-a-new-show.json、28-recipient-a-new-show-empty.png | 空白場次實際可見入口是「＋ 新增工作」；測試曾使用已有提示時的 accessible name「新增工作」 |
| 跨欄位 Undo 預期備註清空，結果未清空 | operations.jsonl 原 false；22-cross-field-product-native-undo.json、23-cross-field-chrome-native-control.json | 產品和無腳本 Chrome 原生表單完全相同：Undo 撤回最後文字編輯的 owner，Redo 恢復；第一個預期錯誤保留 |
| 200% page screenshot 偏移 | 原圖 19、37，原生視窗 38、39，27-native200-visual-recheck.json | 原生視窗與按鈕 geometry 正常；屬擷取介面錯位，原圖保留 |

兩次 Chrome 退出是本輪真實操作中斷，後續成功沒有抹去它們。產品程式碼在整個判決階段保持唯讀。

## 最值得改進的地方

**讓長提示的調序入口貼近提示標題。** 現在必須展開全文，往前／往後與取消提示位於備註末端。320 寬度的完整長交代跨越數個畫面；排練中反覆改順序時，這個位置增加捲動負擔。可沿用提示列的既有動作區，保持畫面簡潔。

**短螢幕編輯再減少一層捲動。** 320×568 的備註 textarea 和外層表單都需要捲動；按鈕能用、全文能改，手指在兩個捲動區切換時仍有摩擦。200% 的原生圖也能清楚看到兩條內部捲軸。

**空白首頁的構圖應更貼近實際工作。** 匯入後的深綠「下一提示」是最有產品性格的部分。空白首頁的大矩形、重複箭頭和大片底部留白，對工作入口的價值較少。這是第一眼未達 90 的主要原因。

## 獨立性與交付位置

評分與第一印象先封存；產品判決封存前沒有讀取其他 reviewer 報告、作者分數、修正清單、candidate source 或 Productive UI Skill。閱讀範圍是指定中立入口、完整原始輸入、產品實際 UI、自己產生的原生資料與證據，以及 WebCodex 的任務操作技能。workspace_info 自動顯示的根 AGENTS.md 用於遵守專案規則。

所有寫入僅在本 reviewer 的 .artifacts/cue-cold-407、docs/reviews/v08/cue-cold-407、evidence/v08/cue-cold-407。根分區觀察值一直為 75%，沒有搬到 /mnt，沒有加入 hashes、fingerprints 或 integrity framework。完整 JSON 值比較按本次交接任務直接進行。

主交付是 [最終完整工作原生檔](../../../../evidence/v08/cue-cold-407/downloads/29-recipient-b-final-whole-work.json)；原圖、原生下載、失敗、逐值比較與操作紀錄均留在 evidence/v08/cue-cold-407。判決後關閉並 drain 自己的 controller 和子程序，清理範圍限可重建 browser profiles；另存關閉紀錄。沒有開始第二階段。

封存報告時另有一次 write_stdin 長度驗證拒絕（request cue407-seal-product-verdict，尚未執行），改用 structured write_file 完成。原始事件留在 operations.jsonl 與工具紀錄。

Sealed at 2026-12-09T18:01:39.271Z
