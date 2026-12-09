# 340 · Film-lab refinement report

## Delivered

329 的完整產品已在自有340工作區完成六項具體修正，並保留完整初始與延續工作。最終可攜程式位於 final-source/、server.py、start.sh；原生資料位於 final-native-work.json，包含 **10 張工作單、4 份草稿、58 筆歷史、57 筆 Undo、0 筆 Redo、20 個完整原始檔**。另一個獨立手機設定檔完整封存於 final-phone-native-work.json，包含 **9 張工作單、4 份草稿、55 筆歷史、54 筆 Undo、19 個原始檔**。

實際客戶 HTML、三個原生下載檔與客戶訊息位於 output/。沒有前端建置或安裝步驟；實際以 start.sh 啟動、瀏覽器載入最終seed的完整state與20檔均確認成功。全部自有Chrome、服務、Xvfb與controller已正常關閉；26680–26699全部20埠關閉。

本文件是 builder 的變更與證據紀錄。336的既有sealed score、報告、來源及原始觀察保持原狀，本次沒有新增自評分數。新 context 操作入口為 reviewer-entry.md，僅含需求、來源、輸入與設定。

## Concrete behavior

| Review336 observation | Implemented behavior | Actual evidence |
|---|---|---|
| Undo成功，但同一資料對話框Redo仍disabled | 操作後立即刷新Undo／Redo控制項，焦點移至可用的反向動作；同步資料抵達時也刷新 | 同一個開啟的dialog內，已收860→300→860；Redo立即可用，完整state前後比較 |
| 手機收款／交付距離過長 | 現有約定列放入可點擊金額及交付入口，完整明細仍可閱讀 | 390付款入口y1396.14→205.02；320 y1623.42→201.02 |
| 未完成接件阻擋下一位客人 | 每份新接件擁有自己的key；頂部新接件一直可用；待辦直接在原接件隊列續接 | 郭以禾兩卷尚未提交時再開沈岑接件；兩者各保留姓名、欄位、原始檔，reload後完整native相同 |
| 零／負餘額仍標未收；費用草稿與已付款混淆 | 正值待收、零已結清、負值溢收；費用草稿明確標示尚未送出 | 336原工作總額820、已收860顯示溢收40；第二卷400保留在草稿，已提交值仍360 |
| 200%與320表單工作下移、窄欄及巢狀捲動 | 姓名全寬，卷號只占卷名旁空間，表單主要單一捲動，長textarea展開；原生日期／時間分欄 | 最終root32與固定root16兩種200%第一卷均y490.48，完整觀察零字級mismatch；date/time各32px，沒有水平裁切 |
| 交付頁文字過重、作品弱 | 完整原始照片contact sheet、依卷原檔下載、完整卷資訊及約定／付款／訊息 | 真實JPEG4096×2733顯示，TIFF與文字原生下載；最終390照片y286.02，所有文字與3檔bytes完整相同 |

原生保存格式維持 version1。workspace.js 與 server 的同步／merge行為未修改；server只調整可攜來源預設與埠。多接件使用原有drafts容器，每個新客人分配獨立key，legacy new與既有編輯草稿照原值保留。

## Same-data composition comparison

完整初始3工作單、1草稿、3原始檔同時用於 before、A、B、merged與final。A為側邊接件隊列與橫向工作列；B為上方水平接件卡與並列攝影分卷。兩種構圖皆真實渲染1440、390、320，並從完整首屏等比例製作縮圖，原圖未裁切。

在桌面縮圖中，B的上方接件卡變成最大視覺焦點並增加工作上方高度。A的側邊隊列維持接件位置，但分卷影像較弱。最終採側邊隊列，加入每卷獨立攝影卡；寬桌面並列兩卷、右側閱讀交付／財務，手機依卷自然往下閱讀。攝影區使用該工作單原本的JPEG原檔，沒有額外裝飾照片。

比較檔：

- before-initial-1440/390/320.png
- first-ledger-1440/390/320.png
- first-contact-1440/390/320.png
- merged-initial-1440/390/320.png
- final-initial-1440/390/320.png
- comparison-thumbnails-1440/390/320.png

normal390第一卷y259.31→260.02，位置基本相同；收款與交付移到第一卷之前，原始照片變成有辨識度且可下載的工作素材。320姓名完整顯示在一行，第一卷由y304.23提前至y256.02。完整正文沒有縮短或截斷。

## Typography, forms, keyboard and touch

量測使用 frozen Skill330 的 text-enlargement helper。每次先捕捉已排版的全部computed font-size與line-height，再一次套用倍率；兩條路徑分別包含root變成32px，以及固定root16px只將後代文字×2。都記錄全部原始值、實際值、原生appearance與DOM變化。

| Matched initial state | Before copied329 | Frozen340 |
|---|---:|---:|
| 1440 first roll y | 268.328 | 260.609 |
| 390 first roll y | 259.313 | 260.016 |
| 320 first roll y | 304.234 | 256.016 |
| 390 root-growing200 first roll y | 1232.000 | 490.484 |
| 390 fixed-root200 first roll y | 781.531 | 490.484 |
| 390 primary payment y | 1396.141 | 205.016 |
| 320 primary payment y | 1623.422 | 201.016 |

before與final均使用同一初始資料，以上是本次matched測量。獨立336的原始測量保留在其原報告。

第一次放大表單時看到datetime-local尾端裁切，因此改為同一label群組中的原生date與time。字級仍依正常200%倍率放大，沒有縮小文字來容納。最終日期及時間的clientWidth與scrollWidth均335、實際控制項337px寬、文字32px。正常日期值保存方式維持既有due字串；部分日期可保留在草稿。還原後的新客人先只填2026-12-20日期、上傳原始文字，關閉並reload後完整草稿相同，再填17:45提交。

原生Chrome page zoom另外使用自有Xvfb視窗的真實Ctrl+0、五次Ctrl+plus。實量viewport由1440×1000變成720×500、DPR1→2，root與body仍16px，外視窗不變；完成後恢復100%。Escape後的焦點回到卷的修改要求按鈕並有3px外框。沒有用CSS zoom模擬此路徑。

新客人的完整長文經剪貼簿Ctrl+V輸入；中文接件名稱以Chrome Input.imeSetComposition、實際Enter及完成輸入處理，isComposing=true時未送出表單。獨立手機設定檔用390×844與touch操作；同欄位衝突、付款及交付皆經可見控制項。320、390短視窗、正常1440、兩種文字200%與原生page200分開留存。

正常1440／390／320最終rendered audit無findings；normal390與兩種已修正放大表單的axe WCAG檢查無violations。最終調整12px次要文字後，另外對完整 frozen source重做兩種文字200%及原生日期／時間的有界觀察，全部complete=true、零font-size／數值line-height／appearance mismatch、零新增或脫離節點，工作資料全值未變動。

## Actual client work and concurrency

郭以禾的工作由UI建立，含兩卷與實際原始JPEG、TIFF、完整文字附件。第一卷Kodak Portra400，費用480；第二卷Ilford HP5 Plus，費用先360，手機改為380。兩卷完整要求、跨格／黑邊與保留暗部的長文、聯絡與USB領件約定均保留。

筆電尚未提交第一位客人時，另開沈岑的新接件並保存原始照片；兩份接件分開續接。另一個獨立手機設定檔另留彭心茹的未完成接件與文字原檔。既有原始3份草稿全部保留。

筆電修改逐卷要求，手機修改交期、交付約定及第二卷費用，兩邊提交後同時保留。兩邊再競爭修改contact；手機看到真正的工作室／本機差異，選擇保留自己的最後聯絡方式後提交。整個orders/history/undo/redo在兩個client的最終比較全等。

實際收款300轉帳及560現金，最後合計860、已收860。資料選單一直保持開啟，Undo退回已收300，Redo立刻可按並恢復860；native dialog沒有close事件。兩卷分別實際推進並完成交付。Undo→Redo後全部工作值、草稿、undo/redo stack回到原值；歷史付款事件新增reversed:false，完整差異明列於比較報告，沒有宣稱逐位元state完全不變。

另實際停止main服務後，在UI復原最後一卷的交付進度。POST /api/workspace真正失敗，error為ERR_CONNECTION_REFUSED；畫面顯示已存本機／等待連線。原服務同資料目錄恢復後，另一client收到待交付進度，再在原對話框Redo恢復已交付。完整本機前後及另一client恢復state都保留。此進度事件同樣新增reversed:false。

## Customer delivery and root attribution

before329與340的客戶輸出使用同一個完整郭以禾工作單。最終 HTML 在獨立recipient Chrome離線開啟，實際確認所有客人資訊、完整交期、約定、客註、每卷stock/process/scan/notes/stage、每筆付款及實際複製的客戶訊息。分卷導覽也實際跳至第二卷。

Root實看第一次customer-after-390.png後，指出上方計數、完成敘述、目錄及卷名重複，第一張作品太晚出現。原始image的實量y556.031。依這項root觀察，分卷導覽整合至既有頂欄，移除重複統計與敘述，完整聯絡回到交付約定區，作品提前：

| Viewport | First actual original image |
|---|---:|
| 1440 | y330.641 |
| 390 | y286.016 |
| 320 | y324.016 |

1440／390／320 document scrollWidth均等於clientWidth。390 image寬325、高216.844；照片本體為4096×2733的原始JPEG。全文保留，不以裁短要求換取高度。

recipient實際點擊並下載全部三檔，未用fetch代替download：

| Original | Actual bytes |
|---|---:|
| 山嶺星空-原始照片.jpg | 2,893,449 |
| 色票校準-16bit-master.tiff | 4,800,140 |
| 郭以禾-完整交付要求.txt | 299 |

每個原生下載檔與原始來源全部bytes直接相同。第一次HTML、第一次畫面與第一次三個下載仍保留；最終輸出另存。本次root聚焦建議只重播客戶輸出、離線實開、全部原檔下載與窄版觀察，沒有因此重跑先前的持久化工作。

## Complete native persistence

所有比較讀取完整原生JSON，逐個business state值、所有draft欄位、完整history/undo/redo、file metadata及每個原檔解碼後完整byte array直接比較。沒有選取少量欄位或以檔案尺寸代替內容比較。

| Native comparison | Orders / drafts / files | Complete result |
|---|---:|---|
| 初始input→最終matched視圖native | 3 / 1 / 3 | 全值與原始bytes相同 |
| delivered329→同profile升級後 | 6 / 2 / 10 | 全值與原始bytes相同 |
| completed336→首次載入 | 8 / 3 / 14 | 全值與原始bytes相同 |
| 分開未完成接件reload | 8 / 5 / 18 | 全值與原始bytes相同 |
| A完全關閉後normal offline cold | 9 / 4 / 19 | 全值與原始bytes相同 |
| B穩定offline checkpoint完全關閉後 | 9 / 4 / 19 | 全值與原始bytes相同 |
| 真正空白1→完整還原A | 9 / 4 / 19 | 全值與原始bytes相同 |
| 真實新工作後→真正空白2還原 | 10 / 4 / 20 | 全值與原始bytes相同 |

所有336原始8工作單、3草稿、原有history/undo前綴及14原檔metadata／bytes完整保留。最終原生檔的完整訊息與原檔可以直接繼續工作。

冷啟動先關閉全部Chrome、服務、controller與Xvfb，確認20埠均關閉、自有PID均退出。重新啟動controller後不啟動產品服務；相同A及B profile以offline=true、navigate=false啟動，初始均about:blank，離線條件在第一次導覽前建立。正常SW實際回應200、fromServiceWorker=true、navigator.onLine=false，兩邊皆打開完整工作並用產品原生export下載資料。

同A profile另作strict首次導覽：Network.setBypassServiceWorker(true)、setCacheDisabled(true)、Cache-Control:no-store／Pragma:no-cache，保持離線且server關閉，實際導覽失敗為ERR_INTERNET_DISCONNECTED，錯誤頁與失敗request原樣記錄。正常SW結果與此失敗分開保存。

B第一次關閉前匯出碰到最後的遠端Redo尚未套用到export當下，檔案仍包含待交付、undo53／redo1，之後同步落地才關閉。其第一次cold檔已是已交付、undo54／redo0；六個遞迴差異全部保留。以這個已穩定離線檔為基準，再一次完整controller關閉、同B profile離線首次導覽，得到完整全值及19原檔bytes相同。這是針對基準時點的有界確認。

兩次空白工作區都是新的data目錄與新的Chrome profile，服務無seed，先實際原生匯出0工作單／0草稿／0歷史／0檔。第一個空白還原A後，真正接下一位周知夏、保留date-only草稿後reload、上傳新的要求文字原檔、提交320費用、收100轉帳訂金並推進沖片。匯出後再到第二個真正空白工作區原生還原。最終native由第二次產品export直接封存。

## Packaging, attribution and process closure

- 完整final-source含app.js、handoff.js、index.html、style.css、sw.js、workspace.js。
- before-source、before-server.py、before-start.sh與frozen329直接byte比較相同；source-change.diff包含所有實作及啟動差異。
- 原生initial、delivered329、completed336均完整複製；final與獨立phone native、原始新增文字與客戶輸出完整封存。
- start.sh在26689實際啟動，Chrome載入native state全等且20原檔齊全，已正常關閉。Python僅使用標準函式庫，前端不用安裝依賴。
- 所有final JavaScript經Node ES module syntax check，server.py經Python compile而不產生cache，start.sh經sh -n，均成功。
- Root提供Chrome159路徑、程序容量提醒及recipient-first實圖觀察；本次採用單一持久controller。文字放大與rendered audit使用frozen Skill330工具；原生zoom視窗辨識方法參考336的已完成測試方式。
- cloud c4/webcodex-tasks用於遠端任務。查無可用native browser-tools後使用既有Playwright與指定Chrome；無新安裝依賴。
- 329／330／336 frozen檔案與評分未修改；正式Training Atlas、Kanso及其他agents未操作；沒有Git寫入或發布。

三個依序使用的managed controller均exit0並drain到cursor29。最後關閉前C與S皆空；最後PID1511475、Xvfb1511489已退出，沒有剩餘自有profile／server／controller命令。process-cleanup.json記錄26680–26699全部20埠關閉。獨立原始失敗、工具收集時序問題與有界確認見first-observations.md，不會覆寫原始失敗資料。
