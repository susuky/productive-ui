# ordinary-evolution-84 — 三個產品的下一版修正

## 交付結果

Stillwork refinement-41、頁邊 refinement-4、慢日 refinement-7 已完成 review81 的十二項扣分對應修正。完整原生資料、中段編輯與 Undo／Redo、保存、實際下載、全新 context 匯入，以及整個瀏覽器關閉後「先離線、再首次導覽」的重播通過。新版本分數交由 fresh reviewer 判定；review81 封存原文與評分未修改。

Durable task：de32d64b68e04d3b8b48d95bb7976a6b。

| 產品 | 新版本 |
| --- | --- |
| Stillwork | http://127.0.0.1:19544/studies/stillwork/refinement-41/demo/ |
| 頁邊 | http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-4/ |
| 慢日 | http://127.0.0.1:19544/studies/plain-brief-photography/refinement-7/ |

來源只建立在指定新版本。沿用原版本的樣式、字體與既有照片；必要的新媒體只有兩張台南照片，共 810,878 bytes。完整 source preimages 在 .artifacts/ordinary-evolution-84/preimages/；文字差異在本目錄 source.patch，新增圖片及共享資源在 patch-manifest.json。canonical、主站、README、skills、舊版本及 git 均未更動。

## 每項扣分與修正證據

以下證據檔名均相對於 evidence/v08/ordinary-evolution-84/。機器可讀對照在 deduction-map.json。

| 編號 | review81 的具體扣分 | 這次改動 | 可重現證據 |
| --- | --- | --- | --- |
| S1 | 初次畫面的深色聯絡欄過重、訊息紙面空曠 | 實作並比較橫向聯絡欄、側欄聯絡欄兩種構圖；採用有上緣色線的集中書寫表單，姓名與 Email 並列，主旨與正文依序展開 | stillwork-band-1440-empty.jpg、stillwork-rail-1440-empty.jpg；兩者另有 complete、saved 與 390px 版本 |
| S2 | 第一筆 Save 後，導覽從頂部換到工作區側欄 | 新表單直接使用既有工作區側欄及標題；手機首筆保存後仍保留同一工作區導覽 | stillwork-before-1440-empty.jpg、stillwork-band-1440-saved.jpg、showcase-stillwork-empty-390.jpg、stillwork-selected-390-saved.jpg |
| S3 | 建立連結文件藏在對話省略選單 | New document 直接放入原對話工具列，與 Reply、更多操作並列；沒有新增永久次要功能列 | stillwork-selected-390-saved.jpg；07-stillwork-complete.json、stillwork-core-checks.json，實際新建 ID 2 並連到 conversation 1，再往返開啟 |
| S4 | 下載回覆缺少姓名、收件者與主旨 | 原正文前加入完整 To、Subject、Conversation 欄位，保留重音字元與完整正文 | stillwork-complete-reply.txt、stillwork-reply-full-comparison.json，完整檔案相等 |
| S5 | 320px、真 2× 文字下姓名與相對時間斷行凌亂 | 姓名可自然換行，時間保持完整片語；以 intrinsic flex wrapping 分配空間 | matrix-stillwork-final-home-320x780-2x.jpg；姓名與時間各成清楚的一行或一組 |
| B1 | 預留確認寫「店內工作站」，實際本機保存目的地要另外探索 | 確認標題直接寫「已存入此瀏覽器的預留簿」，主動作「查看預留簿」實際前往該工作站 | bookshop-confirmation-phone.jpg、bookshop-confirmation-destination-phone.jpg、bookshop-first-confirmation-receipt.txt |
| B2 | 常用書目管理及資料移轉在無文字 overflow 裡 | 原 toolbar 入口改為可見的「書目管理」，保留既有資料管理對話框、匯出與匯入動作 | showcase-bookshop-1440.jpg、showcase-bookshop-390.jpg；06 與 replay 實際經此入口匯入／匯出 |
| B3 | 完整長雙語書名／作者壓到插畫；2× 分類換行缺乏秩序 | 封面改成獨立文字色塊＋插畫區，完整書名與作者保持原樣；分類以內容寬度依序換行，選中項有邊框 | bookshop-after-1440-long-title.jpg、bookshop-after-390-long-title.jpg、matrix-bookshop-home-320x780-2x.jpg、matrix-bookshop-home-1440x960-2x.jpg |
| P1 | 強烈台南定位缺少相稱影像 | 使用真實台南生活巷弄為主視覺、神農街為次視覺；生活巷弄也可由 hero 開啟燈箱 | photo-after-1440-normal.jpg、photo-after-390-normal.jpg、photography-tainan-lightbox.jpg；image-sources.json |
| P2 | 概念／來源 meta captions 在閱讀路徑反覆出現 | 移除 hero 後分隔說明、重複作品說明及燈箱來源段；概念揭露保留在 footer，完整歸屬集中既有 credits | photo-after-1440-normal.jpg、photography-tainan-lightbox-content.json、photography-offline-credits.json |
| P3 | 草稿 JSON 移轉須探索省略選單 | 原詢問標題 actions 中直接顯示「移轉草稿 ↕」，保留原生下載與匯入控制 | photo-after-390-transfer.jpg、matrix-photography-task-320x780-2x-native-control.jpg；fresh／cold 原生比對 |
| P4 | 2× 大標拆開「台南」、導覽文字相擠 | 台南與標點組成完整語義單位；header 可自然換行，導覽有穩定間距；桌面照片與放大文字保留並列，手機自然流動 | matrix-photography-final-home-1440x960-2x.jpg、matrix-photography-home-320x780-2x.jpg |

另有一項從這次局部控制檢查實際發現的問題：320px 文件目錄開啟時向左超出 viewport。已讓目錄彈層依工具列的邊界定位；原失敗畫面 matrix-stillwork-final-outline-320x780-2x.jpg 保留，修正畫面為 matrix-stillwork-repaired-outline-320x780-2x.jpg。工作區的文字省略符也改為既有 SVG icon 語言，避免 2× 文字造成固定 44px 控制內部溢出。

## Stillwork 的兩種構圖取捨

兩個方向使用完全相同的姓名、Email、完整雙語主旨及長正文，皆在 1440×960、390×844 實際填寫與 Save。每個方向都有 empty、complete、saved 三種畫面。表單沒有截短文字、換成展示用內容或替換原生控制。

採用 contact-band：桌面保留固定 workspace rail，中央表單形成單一焦點；姓名與 Email 同列，主旨及訊息有明確連續順序。完整正文的行長較容易掃讀，手機則變成單欄，書寫區面積足夠。

contact-rail 的聯絡區與書寫區更像已保存的雙欄工作區，這是它的優點；代價是桌面多出第二條垂直色塊，與左側 workspace rail 爭奪視覺權重。手機則把聯絡資訊變成較大面積的色帶，完整內容沒有比 contact-band 更容易閱讀。因此保留其一份必要 CSS 與同內容畫面，交付 contact-band。

必要方向檔：

- .artifacts/ordinary-evolution-84/directions/stillwork-contact-band.css
- .artifacts/ordinary-evolution-84/directions/stillwork-contact-rail.css
- .artifacts/ordinary-evolution-84/03_normal_compositions.py

空白、首次保存、工作區操作的主要導覽維持同一位置。New document 是原工具列中的動作；文字放大後依可用寬度換行。

## 實際外部參考

使用 Productive UI 索引中的 [Oil Minutes 原例](https://ui.oiloil.org/en/works/minutes/) 與其 [可操作頁面](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html)。閱讀原始 brief，操作筆記句子回到對應逐字稿、展開周邊對話，在桌面和手機查看結果。

其任務核心是讓會議清單、整理後筆記、原始對話保持可往返的關係。這次採用的具體原則是：工作區導覽在內容轉換時保持位置；跨內容關係要有可見、可操作的入口。Stillwork 保持自身字體、顏色、完整資料及原工作流程。

reference-minutes-original-brief.json 保存來源頁與原 brief；reference-minutes-source-desktop-settled.jpg 及 reference-minutes-source-action-phone.jpg 保存實際操作畫面。未做模型生成比較。

## 台南影像與歸屬

| 用途 | 原始作品與作者 | 授權與處理 |
| --- | --- | --- |
| 主視覺、燈箱與家庭分類中的地方場景 | [2015-05-01 alley in Tainan](https://commons.wikimedia.org/wiki/File:2015-05-01_alley_in_Tainan.jpg)，Sun Taro；原始 [Flickr](https://www.flickr.com/photos/sun_summer/17377483375/) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。使用 Wikimedia 的 960×1280 縮圖，頁面以 CSS 裁切構圖；圖像保留同授權 |
| Hero 次視覺、神農街的街道辨識 | [Tainan Shennong St 1](https://commons.wikimedia.org/wiki/File:Tainan_Shennong_St_1.jpg)，Andrzej Otrębski | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。使用 Wikimedia 的 1280×853 縮圖，頁面以 CSS 裁切構圖；圖像保留同授權 |

主視覺中的騎樓、生活物件、機車與家人共同建立台南日常感；神農街提供另一個可辨認的街道場景。原有六張參考照片及其 ID、相對次序、歸屬仍在。新圖 ID 為 tainan-alley。

作者、來源、授權連結與處理方式都在 refinement-7/credits.html，以及 assets/TAINAN-SOURCES.json、assets/ATTRIBUTION.json。既有字體授權維持原連結。來源入口已實際離線開啟，兩位作者及兩種授權文字都可讀。

## 原生資料與真實流程驗證

最終可重跑腳本：

    /home/nvidia/ping/markword/.venv/bin/python .artifacts/ordinary-evolution-84/replay.py

腳本只操作新版本 UI，建立自己的證據目錄與暫時 profile，結束後刪除 profile。最後通過的一次是：

    evidence/v08/ordinary-evolution-84/replay-20261206T144819Z/RESULT.json

每個產品均通過九項結果：原始完整資料匯入相等；中段 native Undo／Redo 與保存；實際完整下載；全新 context 原生匯入／再匯出相等；整個 Chromium 關閉；首次導覽前設為離線；保存的完整 storage 相等；離線原生匯出相等；可見 UI 欄位相等。

### Stillwork

沿用 review81 的完整雙語對話、已存回覆和 Markdown 文件。在原訊息中段插入內容，使用鍵盤 Undo 與 Redo，保存對話。從可見 New document 建立第二份完整文件，再中段編輯、Undo／Redo、Save。原文件維持完整相等，新文件保有獨立 ID 與 conversation 1 關聯；可從文件回到對話，再從對話開回該文件。

完整 workspace 比對包含 tickets、notes、noteDrafts、noteOrder、selectedNote、activity 及所有子欄位。回覆下載逐字比較完整姓名、Email、主旨、對話 ID 與原正文。

### 頁邊

使用原來九筆書目及 YB-0001 預留，保留完整長雙語書名、作者、介紹、價格、三本書與兩種書目、姓名、聯絡方式、日期及長備註。完成新的首次預留以查看本機保存確認；在既有預留長備註中段編輯、Undo／Redo、Save。實際下載的預留單與完整預期文字相等。

原生資料比對涵蓋 books、reservations、draft、recordDrafts、bookDraft、nextReservation、nextBook，所有 ID、子欄位與序列完整保留。

### 慢日

十個表單欄位、完整長需求、family-breakfast／family-kitchen 的收藏順序完整保留。實際中段修改、Undo／Redo、Save、草稿下載、全新 context 匯入和冷啟動後 UI 全欄位相等。匯入／保存更新 updatedAt、savedAt，跨匯入比對逐一比較其餘全部欄位；整個瀏覽器關閉前後的 storage 比對包含這兩個時間欄位。

實際 .eml 下載經 MIME 解碼後，收件者、完整主旨、全文及原生 JSON 附件全部相等。實際點擊郵件草稿入口，觀察到完整 mailto 的 recipient、subject、body。此環境 navigator.share 為 undefined，系統分享按鈕未顯示。沒有向外發送訊息。

冷啟動後首頁十個可見圖片元素全部載入；credits 入口也可離線開啟。資料和下載證據均保留在 evidence 中。

## 正常畫面與 responsive 證據

展示用正常畫面：

| 產品 | Desktop | Phone |
| --- | --- | --- |
| Stillwork 初次使用 | showcase-stillwork-empty-1440.jpg | showcase-stillwork-empty-390.jpg |
| Stillwork 首次保存 | stillwork-band-1440-saved.jpg | stillwork-selected-390-saved.jpg |
| 頁邊正常書架 | showcase-bookshop-1440.jpg | showcase-bookshop-390.jpg |
| 頁邊完整長書名 | bookshop-after-1440-long-title.jpg | bookshop-after-390-long-title.jpg |
| 慢日首頁 | matrix-photography-final-home-1440x960-1x.jpg | photo-after-390-normal.jpg |

基礎矩陣包含 1440×960、390×844、390×480、320×780，各產品首頁與實際編輯頁的正常／真 2× 文字；另外檢查首次使用及修正後的對話、目錄、hero。共 37 組 normal／2× 原始 baseline 配對，所有配對都相同。

每一格先用 about:blank 重新載入，完成原生匯入與動態頁面操作後，保存所有 non-root computed fonts 和 numeric line-heights，再從原值精確加倍。root 字級、page zoom、visual viewport scale、native appearance 全部保持原樣。final-matrix-validation.json 保存各配對驗證。

畫面有逐張視覺閱讀，另看局部控制及原生日期欄位。書店 logo 的字形 ink metrics 超出其行盒，但可見字形完整；關閉中的目錄節點曾被寬度腳本列出，實際打開後確認了左邊界問題並修正。頁面寬度合格後仍以實際畫面判斷。

## 保留的失敗與處理

所有失敗原始資料、圖像與輸出均保留。

1. Oil 首次操作以可見文字當成精確 accessible name，定位失敗。改用實際可見的筆記按鈕操作；另保留一次尚在轉場的 desktop 圖，最終以 settled 畫面閱讀。
2. 06 的 Stillwork 測試用了 Save 名稱，實際 accessible name 是 Save conversation。07 使用正確入口完成整條流程。
3. 第一次 cold storage 觀測早於 Stillwork pagehide 保存，差異只有 documentView.positions。09 在頁面離開後取樣，完整 storage 與所有原生資料相等。
4. 第一次離線攝影圖片 iterator 在 hash 路由切換時選中了隱藏元素。09 等首頁顯示後依穩定元素逐張查看，十個可見元素全部載入。
5. 第一個整合 replay 以 programmatic focus 搶在書店 dialog 的排程 autofocus 前，文字沒有進入目標 textarea；insert_exact 為 false，Undo／Redo 當時都沒有改變 textarea。最終 harness 改用實際 locator click，再設中段選取。replay-20261206T144819Z 全流程通過。前一個 replay-20261206T144610Z 及原 common84.py 保留。
6. 目錄彈層左側裁切是實際 UI 問題；10 修正定位，保留修正前後照片。

## 交付狀態與整合資料

七個新版本 JavaScript 檔案的 node --check 全部 exit 0。scripts/check.py exit 0，maintained local links 通過；其輸出仍列出既有 frozen submissions 的 453 條已保留連結警告。完整輸出在 source-gates.json。

Source patch 共 79,586 bytes；新版本共 18 個檔案，圖片只存一份。原日常服務與 19544 preview 持續運作。資源清理紀錄在 cleanup.json，root 檔案系統維持 77%。

Root 整合時使用這三個新版本與 source.patch、patch-manifest.json；canonical MANRI head 的 SEO metadata 由 root 依既有安排保留。此交付不改寫 review81 的 UI 判斷，也不提供新自評分數。
