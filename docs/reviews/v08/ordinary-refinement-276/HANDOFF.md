# Ordinary refinement 276 — implementation handoff

## 交付

Stillwork 與 Borrowed 的獨立候選已完成。來源從凍結267複製，包含20個執行所需檔案；8個檔案變更，其中2個新檔。來源於 **2026-12-08 10:17:34 UTC** 凍結並設為唯讀。兩個 app 仍使用原本的 native export/import 與儲存資料模型。

| 交付 | 路徑 |
| --- | --- |
| 完整候選來源 | `source/docs/` |
| 原樣 preimages | `before/docs/` |
| 可套用 unified patch | `refinement276.patch` |
| 精確來源對照 | `source-map.json` |
| 來源凍結記錄 | `SOURCE-FREEZE.json` |
| 原生比較圖集 | `index.html` |
| 中立新審查入口 | `REVIEWER-START.md` |
| 全部實際操作 | `evidence/v08/ordinary-refinement-276/worker.jsonl` |

變更目標：

- Stillwork：`docs/demo/demo.js`、`index.html`、`sw.js`；新增 `document-editor.js`、`refinement-276.css`。
- Borrowed：`docs/studies/borrowed-workshop/candidate-v2/app.js`、`style.css`、`sw.js`。
- 18個 preimage 均與凍結267來源逐檔直接比對相同；沒有新建雜湊或指紋。5份 JavaScript / service worker 通過 Node syntax check。來源與執行連結見 `source-verification.json`。

canonical docs/demo、canonical Borrowed、Skill、README、其他產品、其他代理的成果均未修改。原261、267、271輸入及報告維持原樣。沒有 Git、commit、push、外部發送或正式服務操作。

## Stillwork：日用工作面

文件預設呈現可直接編輯的排版內容。標題、段落、Markdown heading、清單與粗斜體保留既有語意；「Markdown source」放在原文件選單中，仍可讀寫完整原文。原本的 Save、草稿、undo/redo、附件、匯出和還原模型繼續使用。新的小型編輯模組對未修改的既有 DOM 區塊保留完整來源文字與分隔換行。

文件清單改由原 Documents 標題按鈕開啟，顯示兩份完整筆記的普通文字摘要；常駐 outline 區域移除，保留44px outline 按鈕與原標題跳轉。文件在桌面可使用完整工作寬度。手機仍有可辨識的返回文件入口。

原圖在桌面與正文並列，在手機接續正文顯示，保持原始比例；檔名和原生 Download original 都在圖旁。需要檢視原圖時仍可開啟原有 viewer。

Transfer 位於文件或對話的既有工作動作列；手機清單使用既有 header。手機圖示採上下箭頭，與文件 More 區分。最後實測桌面 Transfer 的 y=12px，手機 y=8px，44px 高；文件 outline 在320px為44×44px。

271記載的18px outline，在本次凍結267來源上實測已是44×44px。本次沒有把它寫成成功重現的18px問題。

## Borrowed：目前工作與完整內容

當次借用備註直接出現在目前借用區，完整保留換行和長文。工具一般注意事項與完整歷史仍在原處。

工具所在地與聯絡方式分欄。從預約交接時，所在地是空白必填欄位；聯絡資料不再被複製進所在地。聯絡顯示只移除已完整包含在所在地中的重複片段；原始 contact 值、表單、歷史和匯出不變。例如 T09 的「B棟2樓 · 0913-600-022」仍完整儲存，當所在地已是「B棟2樓自行車停放區」時，聯絡欄顯示電話。

320px 的詳情與編輯沿用原單一 dialog 流程，改為滿幅工作面。文字區依完整內容增高，由同一個表單內容區捲動；返回、放棄與儲存繼續使用原操作。metadata 的字級、行高與 pending badge 層級調整；pending 直接指出「預約待完成」等操作種類。

## 原生驗證

全部資料透過 app UI 的 file chooser 匯入；更正、草稿、選取、保存、下載以實際 UI click / typing / keyboard / CDP touch 完成。沒有注入 app state，也沒有用較短展示資料替代完整輸入。

### 同 viewport 比較

九組最後 matched captures 保持完全相同的 before/after viewport：

| 工作畫面 | Viewport |
| --- | --- |
| Stillwork family、workshop；Borrowed T10桌面 | 1440×900 |
| 兩產品手機 | 390×844 |
| 兩產品窄手機 | 320×760 |
| 兩產品真正200%文字 | 390×844，不變更viewport |

對應 `screens/before-*.jpg` 與 `screens/matched-*.jpg`。所有 paired JSON、完整 ARIA snapshot、root font、dialog bounds、scroll width 都保留。200%採既有 text-enlargement 工具將各元素 computed font-size 和數值 line-height 乘2，root維持16px；before與final的 font / numeric-line-height mismatch 均為0。見 `matched-viewport-summary.json`、`matched-stillwork-text200.json`、`matched-borrowed-text200.json`。

### 實際工作與延續

- **Stillwork兩份筆記**：在390px/200%文字下新增並保存工作補記、touch outline；桌面把取件時間10:30更正為11:00。另一份 family session 新增 reflector 與通道安排，保留新的未完成設備確認草稿。原 Daniel 回覆草稿全程保留。native bold → undo → redo → undo 比對成功。
- **Borrowed兩筆記錄**：T10更正實際工作區與完整借用備註；200%文字下從備註按兩次 Tab 到「儲存」並 Enter 保存。T09由原預約交接，先確認所在地空白，再填入真正實體位置、日期與完整交接備註。原張庭安預約草稿仍完整保留。
- **原圖**：兩張圖片都使用獨立 Chrome 的 CDP Browser.setDownloadBehavior / download events 原生下載，並以 file URL 在原生 Chrome 開啟。family-breakfast.jpg =129,792 bytes、1400×933；family-kitchen.jpg =200,776 bytes、1200×1800，下載內容與原輸入一致。沒有使用 Download.saveAs。
- **完整冷重開**：Chrome PID617889與私有伺服器PID617877皆確認退出，再啟動同一私有 profile。兩份文件、影像、設備草稿、Daniel原回覆草稿，以及 Borrowed 當次記錄/歷史/原張庭安草稿恢復。
- **伺服器停止後 reload / save**：停止私有伺服器，確認PID751049已退出，重新載入兩個app，分別保存接待櫃檯工作補記與T09實際收納架位置，原生匯出成功。實際 `navigator.onLine` 維持 true；context.setOffline 與個別 CDP emulation 都沒有讓此值改變。證據記載停止來源伺服器後的完整載入、編輯、保存，沒有宣稱這個旗標為 false。
- **全新 profile 匯入後下一次保存**：由原生匯出還原到新的 Chrome profile，先讀回完整原草稿，再在 Stillwork 完成設備確認草稿並保存；Borrowed 在確認原預約草稿後作另一筆完整更正並保存。
- **267完整舊資料相容**：另用全新 profile 匯入兩份完整267資料並保存下一次更正。原筆記前綴、未改的另一份筆記全文、全部附件、原回覆草稿、Borrowed原草稿與歷史均保留。
- **凍結來源確認**：用原271完整輸入再次執行最後來源。未編輯的 native export 與原輸入的 notes、tickets、tools、drafts 全部相同；還原後仍是2份筆記、10件工具。Borrowed當次只開1個dialog，200%文字下「儲存」仍可由鍵盤到達。

主要證據：

`field-preservation.json`、`final-data-preservation.json`、`original-downloads.json`、`fullcold.json`、`offline-confirmed.json`、`fresh-import-next-save.json`、`legacy267-compatibility.json`、`final-source-native.json`、`transfer-final.json`。

實際延續工作的完整輸出在 `downloads/stillwork-restored-next-save.json` 和 `downloads/borrowed-restored-next-save.json`。原檔名與 native download 事件保留在 `native-downloads/`。

## 首次失敗與修正記錄

1. 第一個大型 write_stdin 因參數長度被拒絕，尚未執行；改成六個小段寫入私有實作腳本。
2. 第一版字串替換將三處 `$$` 變成 `$`，導致格式按鈕事件綁定失敗；修正後重新原生載入，保留 first / iteration1 截圖。
3. 初次圖片仍被既有較高 specificity 的規則壓成44px thumbnail；以同一圖片區域的精確 selector 修正。
4. 初次320 dialog為305px，受原頁面捲軸寬度影響；改為100vw並在dialog開啟時停止背景捲動。
5. 第一版 rich serialization 在原 heading/list 間多加一空行；完整內容與語意仍在。修正為保留原區塊分隔；舊輸入 native edit 的原文 prefix exact 比對通過。第一次輸出保留；還原後透過原生 Markdown source 修正既有空行。
6. 一次 UI driver 選到當時隱藏的側欄 Documents；另一次在已開啟手機詳情時選到隱藏清單。都讀取同一工作狀態後接續，沒有重送未知 mutation。
7. Transfer第一次只在Documents移到工作列，在Conversations仍位於側欄底部；後續補上既有對話動作列、手機header與局部重繪的保留處理。初次resize handler位置及舊快取觀察一併保留；最後來源入口使用明確版本字串，原生1440/320入口與選單通過。
8. 首次離線觀察不足以證明 `onLine=false`；完整結果保留在 `offline-attempt-context.json`。後續以已退出的私有伺服器與 reload/save/export 作實際紀錄，並保留 true。
9. 初次 final captures 使用較高的viewport高度。保留那些截圖，另產生完全匹配基準高度的 `matched-*` 系列；圖集使用後者。

## 範圍與收尾

此文件記錄實作與測試結果，沒有為產品重新給分，也沒有改寫既有獨立審查。中立 reviewer entry 不包含上述修正結論或既有分數。

全部私有 browser / server / worker 的關閉與 drain 結果、磁碟用量及檔案總量由 `resources-closed.json` 與最終任務紀錄提供。
