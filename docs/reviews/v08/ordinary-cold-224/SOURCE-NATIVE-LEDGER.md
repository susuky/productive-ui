# Source / native-data ledger — ordinary-cold-224

## 固定來源與自有環境

Project：`/home/nvidia/ping/productive-ui`  
Task：`1a19b8eff442444a92a2fa12d643b729`  
Operational manifest：`docs/reviews/v08/ordinary-cold-224/operational-inputs.json`  
Manifest 的 frozen source：`1840bccbc8187fd9e01b4f85d4bf37c6d7bc4ff0`

Source root：`/home/nvidia/ping/productive-ui/.artifacts/release-integration-223/ordinary-review-source`  
Document root：source root 下的 `docs`  
原生 inputs：`/home/nvidia/ping/productive-ui/.artifacts/release-integration-223/ordinary-review-inputs/`

| 產品 | 實際入口 | 完整 input |
| --- | --- | --- |
| Stillwork | /demo/?scene=inbox&mode=after | stillwork.json |
| 頁邊 | /studies/plain-brief-bookshop/refinement-18/ | bookshop.json |
| MANRI | /studies/plain-brief-photography/，#inquiry 與 #studio | photography.json、photography-owner.json |
| Morrow | /studies/morrow-press/ | morrow.json |
| Frame | /studies/frame-studio/ | frame.json |

Manifest 的其他附加入口沒有替換這些受測入口。所有操作期間保持 frozen source，沒有套任何候選修正。

Python：`/home/nvidia/ping/markword/.venv/bin/python`  
Chrome：`/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`  
實測 browser version：159.0.8154.6  
Own server：127.0.0.1:24590；own CDP：24720；owned profiles：`.artifacts/ordinary-cold-224/` 內 main／transfer。所有自有 runtime 最後關閉，未改其他工作者的 process／profile。

## 原始 native 全量盤點

| 資料 | 開始狀態 | 所保留的重要欄位與原始項目 |
| --- | --- | --- |
| Stillwork | 1 conversation，原 2 replies，2 saved notes，2 note drafts，order [2,1]，selected 1，activity 8 | ID、標題／內容、狀態、對話連文件、notes 順序、draft map、activity、兩份原 PNG |
| Bookshop | 9 books、2 pending reservations、空 cart draft | custom book-1：雨後的聲音地圖：夜渡手記／吳以寧／475；r1 YB-0001 吳以寧 custom×2＋river×1、12-19；r2 YB-0002 林嘉 / Second reader custom×2、12-20；shop／book order／uploaded cover metadata |
| MANRI client | brand、2 people、2027-01-16 fixed、outdoor；吳以寧 / Elena Wu；完整雙語 purpose／notes | 兩個 stock references 順序，兩張 PNG 的 ID／name／type／size／lastModified／width／height／dataURL，studio 設定 |
| MANRI owner | 3 inquiries，既有 history，drafts 空，selected native ID | 三筆原 inquiry／status／nextDate／notes／history；每筆完整客戶需求和原圖 |
| Morrow | 5 jobs、MP-1043 一份 pending draft、6 SVG artworks | job ID／title／client／contact／quantity／format／paper／inks／sides／trim／due／state／notes，SVG 原文 |
| Frame | 8 records、native F-0108 一份 pending draft、shopname／selected 設定 | 客戶／日期／尺寸／材料／玻璃／狀態／備註，6 sample SVG＋2 custom PNG，photo metadata |

每份 input 皆以 normal UI 匯入，再以 normal UI 匯出。initial baseline 的語義比較：Stillwork、Bookshop、Frame 只有 exportedAt 更新；MANRI client、MANRI owner、Morrow 無差異。比較包含所有欄位與陣列順序，沒有用新增 hash 機制。

## 有意改動與最終盤點

最終完整檔案索引：`evidence/v08/ordinary-cold-224/final-completed-export-index.json`。最終 inventory：同目錄 `final-native-inventory.json`。

| 資料 | Reviewer 有意改動 | 最後 native 數量／未觸碰項核對 |
| --- | --- | --- |
| Stillwork | 新回覆、長文件標題及 24 節內容、archive／Undo、草稿續作、activity 的對應新增 | 1 ticket、9 replies、2 notes、1 draft、order [2,1]、activity 18；原兩回覆 exact，原 activity prefix exact，其他 saved note exact，保留的 native draft exact |
| Bookshop | custom book description／note；新預留 YB-0003–0009，YB-0003 取書；cart draft 續作；兩次續作日期主動設 12-21 | 9 books、9 reservations、bookDraft null；原八本未編書 exact，原兩預留 exact，shop exact |
| MANRI client | purpose／notes，視窗模式與鍵盤最後字，未存草稿與 cold 續作 | 2 originals＋2 stock references；images、reference order／fields、studio exact |
| MANRI owner | 從實際 EML JSON 加入第 4 筆；已排拍、2027-01-10 追蹤、1/16 09:30 工作筆記，history 增加 | 4 inquiries、drafts 0；原三筆完整 exact |
| Morrow | 新 MP-1044、第二版、256 A4 Chalk120／雙面／trim／12-23／Ready，筆記／鍵盤／cold 續作 | 6 jobs、1 原 pending draft、6 artworks；原五 jobs exact、原 draft exact、全部 artwork exact |
| Frame | 新 F-0109；42.7×60.3→45.2×63.8；wood→aluminum／low glass；status 復原再製作中；notes／keyboard／cold／dynamic2x | 9 records、1 原 pending draft；原八 records exact、原 draft exact |

Bookshop 的 12-23→12-21 是自有 continuation.py 用日期欄明確輸入。最終 r-8／r-9 的 pickupDate 12-21 被正確存下；pickup.hours 同時為週一休息。這個保存成功的矛盾業務結果另列 BOOK-01，完整原生 evidence 保留。

## 原圖與附件

所有原圖都透過畫面上的查看／下載入口取得；下載後重新打開檔案與讀取尺寸／metadata。完整 native 比較包含尚未被個別打開的同類素材原文或 dataURL。

| 產品／類型 | 觀察到的原檔 | 下載／重開結果 |
| --- | --- | --- |
| Stillwork PNG | night-ferry-203.png；1200×800；11,947 bytes | 原尺寸與內容保留；original viewer Actual size 可用；fresh profile 和 strict offline 再下載 |
| Bookshop uploaded PNG | reviewer211-original.png；1200×800；11,947 bytes | 完整書封下載可重開；metadata 與 native 相等；fresh profile／offline 再下載 |
| MANRI PNG ×2 | night-ferry-203.png、reviewer211-original.png；皆 1200×800／11,947 bytes | 單張原圖查看／下載，以及 EML 兩個實際附件都保留完整原檔；順序／name／ID／lastModified 在 JSON 保留 |
| Morrow SVG | reviewer211-original.svg；349 bytes；width 148 mm、height 210 mm、viewBox 0 0 148 210 | 下載原文 exact；file 重開並截圖；fresh profile／offline 重複取得 exact |
| Frame SVG | sample mountain.svg；815 bytes；720×900，對應 viewBox | 原始 SVG 文字 exact，重新開啟 |
| Frame custom PNG | reviewer211-original.png；1200×800；11,947 bytes | 原尺寸／metadata exact；各模式都實際下載 |
| Frame large PNG | original-artwork-2048.png；2048×1365；31,352 bytes | 原檔 exact，Title「Alishan after rain — reviewer original」、Creator「frame-cold-204 native operator fixture」保留 |

共享 Night Ferry 原 PNG 的檔內文字包括 Title「Night Ferry original print」、Author「Independent reviewer 203」、Purpose「Original input absent from product samples」。它們是 supplied 原始素材的既有 metadata；沒有改寫。

證據：各 product original-download.json，Morrow original-reopen.json，Frame all-distinct-native-asset-types.json；實際下載檔在 evidence/v08/ordinary-cold-224/downloads/。

MANRI EML 的一次實際解析：plain text 2,351 bytes；manri-inquiry.json 33,739 bytes；兩個 PNG 各 11,947 bytes。收件人是示範地址 hello@manri.example。JSON 附件透過 owner UI 匯入為第四詢問，沒有對外發信。其餘三模式 EML 都檢查到 JSON＋兩個 PNG 附件。

Frame quote HTML 實際下載、file 重開。客戶／45.2×63.8 cm／鋁框低反光／12-24／完整備註／原圖與 NT$1,696 保存。Morrow 的 137.92 估價與 Frame 的 1,696 以當時畫面的價格分項重新計算一致，沒有把價格 correctness 擴張到未採樣材料組合。

## 完整空白 profile 恢復

1. 將每產品的當前完整 native 從正常 UI 匯出，含有意義未儲存草稿。
2. 關閉原 owned Chrome，確認 process 不存在；確認新的 transfer profile 路徑之前不存在。
3. 啟動新的空 profile，在同 frozen app 的正常 UI 匯入六份 export。
4. 正常 UI 再匯出；逐欄比較所有 native fields、array order、drafts、metadata、artwork。
5. 打開原圖，從已恢復草稿繼續正常主要工作，Save／reload。

結果：Stillwork、Bookshop、Frame 僅 exportedAt 改變；MANRI client／owner、Morrow 完整相等。各產品原圖可開，續作成功。Frame 立即保存後的可見新文字有可能來自 draft；其 committed 判斷後續以全 native 再核對，沒有沿用早期 UI boolean。

證據：
- transfer-roundtrip-results.json
- transfer-roundtrip-export-index.json
- restored/continued-work.json
- restored/next-save-export-index.json
- 完整下載的 *-restored-profile.json

## 嚴格 whole-browser offline restart 和下一次 Save

正式 offline gate 使用最後 strict-offline 回合。

前置：每個產品留有意義未保存草稿，正常 UI export 完整 native。關閉整個 Chrome，確認舊 PID 消失；server 24590 已停止且 connect_ex=111。以同 main persistent profile 重新啟動 Chrome，先設定 offline，再逐一開五個入口。

觀察：
- 五入口的主 response 均 fromServiceWorker=true。
- 每次截圖前後 navigator.onLine=false。
- before-next-save、after-next-save 的 online flags 全部 false。
- 所有可見圖片 naturalWidth 正數，沒有破圖。
- failed-requests.json 為空。
- cold reopen 前後完整 native 只有 Stillwork／Bookshop／Frame 的 exportedAt 改變，其餘所有欄位無差異。
- 六份資料的下一次普通 Save／reload 完成，下載原圖仍為完整檔。

Frame 的第一次立即 Save/reload 未提交，完整新內容在 draft；之後按 Save，等「已儲存在本機」，reload 再完整匯出，record 正確、該 draft 消失。其後 dynamic text2x 完成 Save 的最後檔更新到 final-completed-export-index。

證據：
- strict-offline/environment.json
- strict-offline/pre-close-export-index.json、pre-close-native.json、pre-close-online-flags.json
- strict-offline/initial-open.json
- strict-offline/before-next-save-export-index.json、before-next-save-diffs.json、before-next-save-online-flags.json
- strict-offline/continued-work.json
- strict-offline/frame-immediate-commit.json
- strict-offline/after-next-save-export-index.json、after-next-save-diffs.json、after-next-save-online-flags.json
- strict-offline/failed-requests.json

第一次 offline-cold 回合的 temporary CDP screenshot session 重設了頁面 offline emulation；完整控制與重做原因在 METHOD-NOTES.md。所有 strict-offline capture 採 page.screenshot，沒有 temporary page CDP session。

## 原碼的使用邊界與觀察解釋

先做 UI 和原生結果，再為 Frame 的已觀察 Save edge 讀取該 handler，並提供 root 精確來源。

`/home/nvidia/ping/productive-ui/.artifacts/release-integration-223/ordinary-review-source/docs/studies/frame-studio/app.js`

可定位行：39 的 Save onclick；45 的 queueDraft；48 的 async save。觀察到的順序是 capture／validate→saveBusy／儲存中→await pending draft work→await jobs/drafts/settings transaction→更新 records、刪 draft→已儲存在本機。這解釋立即 reload 的 draft／record 結果；UX 嚴重度仍依畫面與完整資料判斷。摘錄證據在 frame/save-handler-specific-lines.json。

Bookshop 曾從 DOM script src 取得 app 路徑供 root 定位：
`/home/nvidia/ping/productive-ui/.artifacts/release-integration-223/ordinary-review-source/docs/studies/plain-brief-bookshop/refinement-18/app.js`。
本 reviewer 沒有為週一問題讀取或修改 Bookshop handler，也沒有使用 root 的候選修正。

沒有將 source 工程品質、測試數量、builder／其他 reviewer 的結論計入評分。

## 重現素材和 runtime 收尾

自有 reviewer-authored 檔案：
- .artifacts/ordinary-cold-224/worker.py
- .artifacts/ordinary-cold-224/transfer.py
- .artifacts/ordinary-cold-224/continuation.py
- .artifacts/ordinary-cold-224/cold.py
- .artifacts/ordinary-cold-224/strict-offline.py
- .artifacts/ordinary-cold-224/chrome_zoom_helper.py
- .artifacts/ordinary-cold-224/zoom-extension/
- evidence/v08/ordinary-cold-224/commands.jsonl

完整動作按當時普通 UI 可見控制執行；native reads 用來驗證結果，沒有用直接改 storage 完成任務。各完整 JSON 原檔可以重新匯入空白 owned profile 按 UX ledger 的步驟重現。

Runtime process：aab94917774745878a4688e449f463eb，completed、exit_code=0、has_more=false、next_cursor=total_bytes=441538，最後 stdout 為 {"closed":true}。最後 own Chrome PID 1924674 已不存在，server 已停，diskPercent=65.28。證據 runtime-closed.json；沒有再啟動 managed exec。

未實測：portable Bookshop offline ZIP 的安裝啟動、真實外部寄信、多日多使用者同時操作。Phase 2 shipping Skill 與九個 upstream 於 Phase 1 封存前均未閱讀。
