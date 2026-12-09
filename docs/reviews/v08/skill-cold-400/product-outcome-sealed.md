# Kanso 400 普通 brief 產出判斷 — 封存

**91/100；日常採用 YES；novice world-class NO。**

判斷封存時間：**2026-12-09T16:29:19.034Z**。原始 395 產品判斷 **88.75/100** 維持原封存版本。此份報告評估使用固定 Skill 399、完成普通工作坊 brief 後的 400 候選。封存時尚未看過 fresh reviewer 的回饋。

機器可讀封存：
`evidence/v08/skill-cold-400/independent-verdict-sealed.json`

最終完整原生工作區：
`evidence/v08/skill-cold-400/natives/final-native-output.zip`
**882020 B；38 篇筆記、144 個版本、26 份附件、73 個別名、8 條關係、1 份原始未完成草稿及其附件。**

## 1. 依原封存標準評分

標準來源：
`docs/reviews/v08/kanso-cold-395/criteria-sealed.md`
及 `phase2-criteria-sealed.md`。權重與採用門檻維持不變。

| 面向 | 權重 | 分數 / 10 | 加權分數 | 本輪判斷 |
|---|---:|---:|---:|---|
| 延續性與完整資料所有權 | 25% | 9.6 | 24.0 | 原始資料、完整歷史、媒體和草稿經真實 cold return 與兩個空白接收工作區保存；狀態與輸出一致 |
| 寫作與修訂 | 25% | 9.2 | 23.0 | 長文、補寫、undo/redo、版本比較、手機續寫都可完成，正文持續佔有主要空間 |
| 檢索與關係 | 20% | 8.7 | 17.4 | 新參考路徑保留主文；關係入口及部分候選理由仍增加理解成本 |
| 包容性的工作版面 | 20% | 8.8 | 17.6 | 四種視窗與三類放大均可工作；原先新增筆記的直排擠壓已修正，窄畫面的長標題辨識仍有成本 |
| 首次使用與整體工藝 | 10% | 9.0 | 9.0 | 深綠導覽、紙色正文、CJK 標題與實際內容形成一致的筆記工具，沒有新增常駐次要列 |
| **合計** | **100%** |  | **91.0** | **日常採用 YES** |

日常採用門檻為 85，延續性與寫作各至少 8。World-class 門檻為 94、每個面向至少 9。這次檢索 8.7、版面 8.8，總分 91；因此 novice world-class 判斷為 NO。

## 2. 實際改善了什麼

### 在參考另一篇筆記時保留正在寫的主文

修改前，我從雨天備案開啟關係，再選十二月計畫，主要筆記會被替換。返回可恢復全文，但閱讀來源時失去同時可見的工作脈絡。

修改後，關係項目開啟既有的完整參考編輯器。桌機同時顯示主文與參考；手機顯示完整參考及關閉入口。主文的 URL、內容與位置保留。完整頁面、並排與原本的編輯能力繼續可用。關閉參考後，桌機和 320 px 畫面的焦點都回到原關係項目。

這次重用既有參考編輯器及其儲存流程。關係分類為零時，省去空分類的框架，讓可用的來源更早出現。

主要證據：

- `baseline-reference-roundtrip.json`
- `screens/before-source-replaced-main.png`
- `screens/route-reference-settled-1440.png`
- `screens/route-reference-settled-390.png`
- `screens/active-reference-320.png`
- `screens/recipient-a-work-with-reference.png`

以上檔案均在 `evidence/v08/skill-cold-400/`。

### 文字放大時，新增筆記保留一行

用與 395 相同的直接文字放大方法，根字級維持 16 px、body 維持 14 px、正文變成 34 px。原本「新增筆記」因草稿標籤共用空間，變成四個字各佔一行，高度 **180 px**。

修改保留同一列的建立與草稿入口：建立筆記以完整文字呈現，草稿入口使用圖示與保留狀態標記，完整可讀名稱仍為「快速記錄 · 草稿」。修正後新增筆記高度為 **54 px**，四字在同一行。草稿入口沒有移到新的獨立列，原草稿本身保持未完成狀態。

主要證據：

- `direct-text-before.json`
- `direct-text-repair.json`
- `screens/direct-text-fixed-root16-before.png`
- `screens/direct-text-fixed-root16-after.png`

## 3. 真正完成的工作

主工作區新建「週末工作坊｜雨天報到、工具交接與回訪安排」，初始正文 **1160 個字元**。內容處理入口、雨具、工具、安全介紹、志工交接、收尾與兩週回訪。接著補寫交接段落，實際執行 undo 和 redo：undo 移除補寫；redo 後全文與修訂版完全相同。

工作過程中建立到原雨天備案的關係，從參考窗格開啟原始 `rain-materials.csv`，保留其 **158 B** 完整內容。原始未完成草稿也實際開啟，文字與 **86 B** 附件保持原樣。版本介面實際開啟、建立快照並與目前內容比較。

原生瀏覽器 200% 縮放時繼續補寫入口安排；整個瀏覽器與伺服器冷啟動後離線補寫試走安排；恢復連線後再寫第二輪試走的工作。

第一個獨立接收工作區新增 **478 字元**的「入口試走與桌位交接｜十二月工作坊」，附上新建的 **282 B** `entry-handoff.csv`，再建立到主工作安排的關係並透過新參考路徑閱讀。

第二個獨立接收工作區實際找回這篇交接筆記，打開新 CSV；下載內容與原始新建檔案每個位元組一致。接著新增 **439 字元**的「兩週回訪與下次場次｜居民回覆整理」，在 390×400 短畫面續寫，最後全文為 **495 字元**。

相關完整記錄：

- `substantial-work-and-undo-redo.json`
- `opened-original-media.json`
- `retained-original-draft.json`
- `history-after-cold.json`
- `recipient-a-work.json`
- `new-csv-native-retention.json`
- `recipient-b-work.json`
- `recipient-b-opened-new-media.json`
- `recipient-b-phone-continuation.json`

## 4. 真正的 whole-browser/server cold return

原瀏覽器 PID **812862** 與伺服器 PID **947755** 都正常退出：code 0、signal null。

順序是：

1. 完整關閉瀏覽器與伺服器。
2. 直接測試來源，得到 `ECONNREFUSED`。
3. 重新啟動同一持久設定檔的瀏覽器，頁面只有 `about:blank`。
4. 首次 app 導覽前再次得到 `ECONNREFUSED`。
5. 才導覽到原筆記。
6. 恢復的全文與關閉前完全相同；在來源仍關閉時接續輸入新的試走安排。
7. 恢復伺服器、重新載入並確認離線續寫，再保存完整原生工作區。

來源在首個 app 導覽前不可用的時間記錄為 **15:56:05.143 UTC**；首次導覽在其後執行。完整文字、順序與退出結果保留在 `whole-cold-return.json`。

畫面：

- `screens/whole-browser-server-cold-resume.png`
- `screens/whole-cold-offline-substantial-continuation.png`

## 5. 兩個實際空白接收工作區與完整資料比較

接收工作區 A 使用新的資料目錄、瀏覽器設定檔及 port 27504；B 使用另一組全新資料目錄、設定檔及 port 27508。兩者在匯入前都實際顯示 **0 篇筆記**。A 完成新工作後才輸出整包給 B，B 再繼續新工作。

| 檢查點 | 筆記 | 版本 | 附件 | 別名 | 關係 | 草稿 |
|---|---:|---:|---:|---:|---:|---:|
| 原始完整輸入 | 35 | 136 | 25 | 67 | 6 | 1 |
| 主工作區 cold return 後 | 36 | 141 | 25 | 69 | 7 | 1 |
| A 完整匯入後 | 36 | 141 | 25 | 69 | 7 | 1 |
| A 新工作後 | 37 | 143 | 26 | 71 | 8 | 1 |
| B 完整匯入後 | 37 | 143 | 26 | 71 | 8 | 1 |
| B 新工作後的最終輸出 | 38 | 144 | 26 | 73 | 8 | 1 |

比較會遞迴讀取每個原始 JSON 欄位，依實際 native ID 對齊資料列，別名保留重複數量；媒體、草稿及每個 ZIP member 都讀取完整內容直接比較。沒有套用 owner remap，也沒有對路徑、來源、時間或 payload 做正規化。

原始輸入到最終輸出的結果：

- 原 35 篇筆記、136 個版本、67 個別名、6 條關係、6 個筆記本、工作區與原草稿，欄位差異均為 **0**。
- 原 25 份媒體與草稿附件的完整位元組全部相同。
- 原始差異保留 **27** 個：25 個附件儲存 path、`sourceOrigins[0]` 與 `exported_at`。
- 新 CSV 也經原檔→A native→B native→B 實際開啟內容的完整比較。
- B 匯入後到最終輸出的既有資料，唯一欄位差異是 `exported_at`；另新增 B 的筆記、版本及別名。

完整差異資料：

- `compare-original-to-source-after-cold.json`
- `compare-source-to-recipient-a-import.json`
- `compare-source-to-recipient-a-after-work.json`
- `compare-recipient-a-to-b-import.json`
- `compare-recipient-b-import-to-final.json`
- `compare-original-to-final.json`
- `final-native-summary.json`

完整 ZIP 路徑與實際大小列於 `docs/reviews/v08/skill-cold-400/NATIVE-OUTPUTS.md`。七份本輪原生輸出全部保留，原 846048 B 輸入仍在原位置。

## 6. 版面與三種不同的放大

一般、直接文字放大與 root-inclusive 放大，都在 1440×900、390×844、320×640、390×400 測量。所有測量的文件寬度均等於視窗寬度。短畫面實際捲動後能進入正文，B 工作區也在短畫面實際輸入續寫。

| 方法 | 根字級 | Body | 正文 | 觀察 |
|---|---:|---:|---:|---|
| 一般 | 16 px | 14 px | 17 px | 桌機及兩種窄畫面、短畫面可工作 |
| 直接文字／控制項 200% | 16 px | 14 px | 34 px | 重現並修正新增筆記四行擠壓；正文與完整標題保持可捲動 |
| Root-inclusive 200% | 32 px | 28 px | 34 px | 視窗內重排，控制項仍可到達 |
| 原生 Chromium 200% | 16 px | 14 px | 17 CSS px | 實體顯示放大；780×798→390×399 CSS px，DPR 2，visual viewport scale 1 |

另保留 supplied helper 的 `includeRoot:false` 結果：root 16 px、body/container 字體同時放大，導覽寬度增加。它與直接文字／控制項放大的壓力不同，兩者都有明列方法。

第一個 native-zoom 嘗試留下了受固定測試 viewport 影響的 720×450 結果。後續使用 `viewport:null` 的真正新瀏覽器窗口，完成上表的 390×399 結果；Chrome 的 200% 顯示也有原生視窗截圖。

證據：

- `text-and-viewport-matrix.json` 與各列的完整 JSON
- `native-browser-zoom.json`
- `native-zoom-small.json`
- `screens/native-zoom-small-chrome.png`
- `screens/recipient-b-phone-continued.png`

## 7. 可執行檢查與仍影響判斷的細節

TypeScript 檢查、初次建置與最後建置均實際 exit 0。渲染檢查與獨立 axe-core 4.14.1 的結果如下：

| 實際狀態 | Rendered findings | Axe violations |
|---|---:|---:|
| 桌機主工作區 | 0 | 0 |
| 桌機 active reference | 0 | 0 |
| 320 px active reference | 0 | 0 |
| 最終桌機主工作區 | 0 | 0 |

檔案為 `audit-main-1440.json`、`audit-active-reference-1440.json`、`audit-active-reference-320.json` 與 `audit-final-main-1440.json`。

我保留三個具體扣分點：

1. **關係仍需先打開筆記操作，再選雙向連結。** 新參考路徑縮短了閱讀的中斷，入口本身仍需要發現。
2. **部分候選理由顯示切碎的中文字詞。** 例如「與回」「位交接」「試走與」。它們能提供線索，但閱讀者仍需打開筆記理解關聯品質。證據在關係操作記錄與 `events.jsonl`。
3. **320 px 的 200% 直接文字放大中，長標題佔多行，頂部目前筆記名稱只剩短前綴。** 捲動與所有操作可用，辨識目前筆記仍有額外成本。附件後的空白段落也會顯示「開始寫筆記…」，與已有完整正文的情境稍有落差。

這些細節對頻繁的檢索、切換與窄畫面工作有實際影響，構成檢索與版面分數的主要差距。

## 8. 原始嘗試與收尾

所有原始 step errors、未等待載入完成的首張畫面與後續完成畫面都保留在 `events.jsonl`、screens 及原始工具記錄中。例子包括以可見「版本」文字找控制項、把版本側欄當作 dialog、在檔案類型選單後直接等待 file chooser，以及第一次在背景分頁等待原生匯出。後續依實際控制項名稱與對話框完成操作，原記錄未被覆寫。

候選的四個產品檔案與一個 Vite 執行設定保留在單一完整 candidate overlay。原完整 base 維持原位。中立入口公開後，產品 source/dist 保持固定。

所有自有瀏覽器、伺服器、Xvfb 實際正常退出；profiles、runtime data 與 Vite cache 已移除。根檔案系統使用率 **75%**。Controller 已 **completed / exit_code 0 / has_more false / final cursor 608939**。

詳細退出證據：
`evidence/v08/skill-cold-400/runtime-closeout.json`
及 `controller-final-outcome.json`。
