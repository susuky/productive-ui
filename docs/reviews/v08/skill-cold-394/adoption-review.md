# Skill cold 394 — independent adoption assessment, sealed

Date: 2026-12-09. Task: 86f16eae76cf48f4be1d4a6aa7467a61, local/productive-ui.

## 結論

**凍結 Productive UI 390 的採用分數為 86.8/100。我會把它設為主 Skill；不會卸載九個比較對象、只留下它。** 本輪普通工作語言驅動的 CUE 成品為 **91.8/100**，我會每天使用；世界級門檻預先封存在 92 分，因此本輪世界級判斷為 **否**。第一眼美感維持初次 Folio 實圖封存的 **4.0/5**，自主改進 **4.5/5**；十萬星潛力的強假設為 **否，3.5/5**。

這些判斷在讀取 reviewer397 的評估及開始 refinement399 前封存；新 reviewer398 的評分與發現沒有參與本報告。原 Cue388 的 85.4/100、daily yes、world-class no 以及所有第一印象、原失敗和原生檔完全保留。精確分數在 [adoption-score-sealed.json](adoption-score-sealed.json)，原判準在 [adoption-criteria-sealed.md](adoption-criteria-sealed.md)。

## 實際工作與 Skill 的貢獻

普通舞監的工作要求是：今晚的演出、下一提示、準備任務、完整交代、忙碌時找內容、看到未寫完的草稿、改錯，以及帶著全部工作交給下一台電腦。使用者沒有被要求選字級、格線、風格詞彙、元件框架或斷點。

本輪從已具備儲存、歷史、離線與原生交接的完整 CUE 優化。這些底層能力原本已存在。390 的實際貢獻，是把普通工作問題轉成兩個可操作構圖、明確的資訊優先序、完整工作檢查，以及發現問題後跨情境修正。新增與修改的完整內容，先記錄於 [intended-work-full-values.json](intended-work-full-values.json)、[composition-correction-full-values.json](composition-correction-full-values.json) 與 [recipient2-intended-work-full-values.json](recipient2-intended-work-full-values.json)，再經 UI 輸入。

完整 60 檔 frozen Skill 在原地讀取。採用的路由包括主 Skill 的工作模型、art direction、refinement、typography、interaction、layout、accessibility、measure、frontend engineering，以及與比較相關的 platforms、brand、source auditing、live design、Stitch、Apple、diagram 和輸出材料。比較的九套官方 Skill 作為研究材料；沒有把它們安裝或啟用為 CUE 的實作主方法。

最具體的決策是：

- 今天場次在列表最前面；日期上的「今天」與草稿數量放在原行內。
- 未存成任務的內容也有可見「續編」入口；空場次顯示尚未安排工作，而不是完成。
- 當前提示的操作與它的名稱、時間相鄰；長交代可以展開，全文仍可讀、可編輯。
- 找內容時讓實際結果先出現，避免整段無關當前提示壓住結果。
- 完成狀態使用清楚的文字與高對比入口；搜尋連到已完成項目時帶入適合的篩選狀態。

QLab 官方工作區的 Go、standby identity、cue notes 與有序清單提供了可研究的操作關係；其兩張官方小圖已在控制環境下載並親自看過。沒有複製 QLab 程式、圖像或造型。來源：[QLab workspace](https://qlab.app/docs/v5/fundamentals/workspace/)，原圖與讀取紀錄在 evidence 的 03-reference-*。

## 分數與採用決定

各項 0–5，依預先封存權重計分；總分四捨五入至一位。

| Skill 維度 | 權重 | 評等 | 得分 | 判斷理由 |
| --- | ---: | ---: | ---: | --- |
| 普通使用者成果 | 25 | 4.50 | 22.50 | 工作語言直接轉成可用成品；完成長文、草稿、修正、順序、歸檔與跨機接續，無需使用者提供設計修復 |
| 視覺品質與包容使用 | 20 | 4.25 | 17.00 | 第一版有清楚識別與層次；最終操作更緊湊，200% 與 touch 可用；320px 的重複資訊與長行閱讀仍有成本 |
| 自主規劃與驗證 | 15 | 4.25 | 12.75 | 兩構圖均實際改字、Undo/Redo、回復完整資料；方法能找出重要風險；仍需要人工視覺判讀和不少控制程式 |
| 完整工作延續 | 15 | 5.00 | 15.00 | 全部原始記錄、草稿、歷史保留；整個 browser/server 關閉後冷離線成功；兩個真空白接收端與回原端均完整延續 |
| 自主改進 | 10 | 4.50 | 9.00 | 草稿搜尋範圍、文字格線約束、搜尋路由狀態都有原因層級修正與相鄰情境確認 |
| 比較實用性與操作成本 | 15 | 3.50 | 10.50 | 主方法整合價值明確；特定供應商操作、專用圖表／品牌素材與資料庫仍有直接保留價值，完整流程的閱讀與驗證負擔可見 |
| **合計** | **100** |  | **86.75 → 86.8** | **主 Skill：是；全刪九套：否** |

主 Skill 的門檻是 82、普通成果與延續各至少 4，且沒有不可恢復損失或無法到達的核心操作。本輪全部達成。全刪九套的門檻是 92，加上實際需求沒有值得保留的能力；本輪沒有達成。

### 成品後評

| 成品維度 | 權重 | 評等 | 得分 |
| --- | ---: | ---: | ---: |
| 定向與資訊優先序 | 16 | 4.50 | 14.40 |
| 操作與恢復 | 18 | 4.50 | 16.20 |
| 完整內容保真 | 22 | 5.00 | 22.00 |
| 延續與交接 | 16 | 5.00 | 16.00 |
| 響應、可及性與長材料 | 16 | 4.25 | 13.60 |
| 視覺工藝 | 12 | 4.00 | 9.60 |
| **合計** | **100** |  | **91.80** |

每天採用：是。世界級：否，距離預先封存門檻 0.2 分。沒有觀察到最終版本的不可恢復資料損失或阻斷核心工作的問題。剩餘扣分集中在手機高度分配、重複當前項目，以及桌機展開長文的行長；它們使一個可靠的工作產品尚未呈現我定義的頂尖操作工藝。這份成品是本輪普通 brief 加代理實作的實際結果，沒有讓舞監接手設計或技術修補。

## 第一眼與兩個實際構圖

第一個 Folio 以同一份 51,958-byte native 輸入渲染，1440／390／320 的閱讀與原 LX41 編輯器共六張畫面親自檢查，**先封存 4.0/5，再看 Ledger**。紙色、深松綠與萊姆色相當一致，今天與草稿變得清楚，手機的主要完成操作提到長文之前。當時的弱點也保留：大片當前提示和較薄的清單，桌機空間分配不均，手機要越過長交代才看到順序。

Ledger 把當前提示與有序清單放進同一主欄，完整交代採原生 disclosure。1440 的初始畫面可看到當前操作與三個項目；390 可看到下一個已存項目。兩個構圖都在原長 LX41 內容中輸入預記錄修正、使用 X394 原生 Ctrl+Z/Ctrl+Shift+Z、還原全文並 Save。所有表單全值符合預期；兩個輸出都和原始 51,958 bytes 完全相同，原 Undo/Redo、草稿與歷史也相同。

證據：[first-skill-render-sealed.md](first-skill-render-sealed.md)、[composition-and-feedback.md](composition-and-feedback.md)；evidence 中 04-first-folio-*、05-first-ledger-*、06-composition-active-correction.json、兩份 06-*-after-noop-save.json。

## 實際自主改進：三個原失敗均留下

### 1. 真正的未完成內容找不到

普通工作任務是「接班時我記得滴水盤，找不到未寫完那份」。完整原草稿確實含有該詞；local 與 global search 首次都沒有結果。原因是查詢範圍只有已存工作。

修正把完整草稿內容納入搜尋，讓全域結果帶到本地查詢，未存任務在結果列提供原本的續編動作。草稿仍是草稿；打開後所有原始表單值相同。查詢中的 51,975-byte native 僅多了三個正常 view 欄位；經 UI 清除搜尋後回到與輸入完全相同的 51,958 bytes。證據：07-first-draft-search-failure.json、兩張 07 failure 圖、08-draft-search-result.json、08-search-view-difference-classified.json。修改的完整前後文字在 source-iteration-01.json。

### 2. 200% 時間文字撞到標題

自動 audit 回傳空 findings，人工看 1440 文字放大實圖卻看到時間侵入標題／負責人。原有 fractional clock track 無法容納放大的時間；實際文字矩形量到 54.828px 的橫向交疊。

修正採 intrinsic max-content 的時間欄，並涵蓋 850px 的相鄰配置。1440 與 850 的 fixed/root200 都重新實跑，時間與標題橫向交疊降為 0；修正後圖片逐張檢查。最終原生 Chrome200 桌機再次確認該關係。證據：09-after-1440-fixed200.png、11-clock-overlap-original-failure.json、11-clock-correction-result.json、四張 11-clock-corrected-* 圖、22-final-native200-desktop-cue.png。修改在 source-iteration-02.json。

這是本輪最重要的方法發現：自動幾何清單沒有標記這個具體衝突；Skill 要求的人工圖像檢查真正改變了實作。

### 3. 全域找到已完成項目，本地卻顯示空

全域搜尋命中已完成任務，進入場次後承接原本 pending 篩選，結果被藏起來。修正讓這種路由帶入 all 與原查詢。首次空結果、修正後完整命中及完整原 notes 對照都留下。清除查詢後完整 native 與修改前 68,800 bytes 相同。證據：16-global-completed-search-original-failure.json/.png、16-global-completed-search-result.json、16-global-completed-search-success.png；修改在 source-iteration-03.json。

三次改進都沒有要求普通使用者提供 CSS 或程式診斷。原因層級修正、相關情境重看及完整資料保留，支持自主改進 4.5/5。凍結 Skill 本身在本輪沒有被改寫。

## 完整 native、離線、兩個接收端與原電腦回程

主原輸入為 51,958 bytes，7 場／23 項／3 草稿／56 歷史。原三份草稿逐一從 UI 打開並讀取全部欄位；七場完整歷史均打開、展開與記錄。新工作包括 12/12 接班演出、兩項完整長任務與一份留待確認的草稿。

實作過程實際操作了新任務、完整長文、A 修正→原生 Undo→鄰項 B 修正→A 無變更 Save→原生 Redo，以及歷史 restore 後 Undo；鄰項內容保持不變。另做順序改動與 Undo、touch 滑動與完成、完成後 reopen、封存與移回。待辦草稿在 fixed200 編輯、關閉、reload，再由續編入口取回全部值。實際逐字輸入搜尋時，原 input 節點與焦點保持。

| 階段 | Native bytes | 結果與完整檔 |
| --- | ---: | --- |
| 原主輸入與初次 import/export | 51,958 | 00-primary-input.json / 01-baseline-input-export.json，完整 bytes/values 相同 |
| 關閉前完整線上工作 | 68,800 | 16-before-cold-offline-native.json |
| 整個 browser/server 關閉後，同 profile 冷離線，尚未新增工作 | 68,800 | 17-cold-offline-before-new-work.json，完整 bytes/values 相同 |
| 真正離線新增交代、Save、reload、重讀 | 76,934 | 18-offline-useful-work-native.json |
| 接收端1匯入前 | 154 | 19-recipient1-empty-before-import.json，0 場／0 項／0 草稿／0 歷史 |
| 接收端1匯入後 | 76,934 | 19-recipient1-import-native.json，完整 bytes/values 相同 |
| 接收端1新增場次交接及待編草稿內容 | 75,683 | 19-recipient1-useful-work-native.json |
| 接收端2匯入前 | 154 | 20-recipient2-empty-before-import.json，同樣零使用者資料 |
| 接收端2匯入後 | 75,683 | 20-recipient2-import-native.json，完整 bytes/values 相同 |
| 接收端2新增完整交班指示 | 77,844 | 20-recipient2-useful-work-native.json |
| 原電腦接回並逐一讀四份草稿、離線／兩接收端的新工作 | 77,844 | **21-primary-complete-output.json**，8 場／25 項／4 草稿／76 歷史 |

冷離線重啟的初始網址是 about:blank；offline 在第一次 app navigation 之前設定，server 維持關閉。實際新離線工作儲存並重新載入，完整 notes 和 UTF-8 bytes 正確，字體實際繪製也有紀錄。接收端的 profile 原先都不存在；零資料輸出發生在 native import 前。每次交接後都有新的實際工作。主線所有既有歷史作為完整 prefix 保留，原記錄與原草稿逐項完整比較相同。

另一份完整原 final 分支也獨立繼續：50,673-byte 輸入，7 場／26 項／4 草稿／52 歷史；新空 profile 先匯出零資料，再 UI import，完整 byte/value 相同。其四份原草稿全部從 UI 讀完；七場所有 52 筆歷史展開；原本「續排確認」工作的完整值讀取後，新增「復排後｜再核對白卡、暗場停步點與接班口令」。完整輸出 **23-alternate-complete-output.json = 52,753 bytes，7 場／27 項／4 草稿／53 歷史**。全部原記錄、草稿、歷史保留；新任務與預記錄全文／UTF-8 bytes 相同。

兩個分支維持各自完整 native，沒有強制合併。資料改動皆經 UI；沒有經 storage API 修改使用者資料。結果全值細節在 12–24 的 result JSON，最終對照集中於 21-return-and-complete-values-result.json、23-alternate-result.json、24-final-candidate-and-native-inventory.json。

## 響應、放大、touch 與方法註記

本輪以相同完整主輸入實跑 baseline→after，閱讀和原 LX41 長編輯器均涵蓋：

- 1440×900、390×844、320×640。
- 凍結390 helper 的 fixed text200：根字級保持 16px。
- root text200：根字級 32px。
- 真正原生 Chrome 200%：xdotool 原生縮放，DPR 1→2；1440→720、390→195、320→160 的 CSS 寬度變化；實圖保留原輸出尺寸。
- Chromium touch input：pointerType=touch、isTrusted=true；原生 touchStart/move/end 實際捲動長材料，接著點擊完成、重開。
- axe-core 4.14.1 在 baseline/after 的一般與 editor 狀態均回傳零 violations；相關完整原始結果保留。

Baseline 12 個 root/fixed 讀取／編輯測量與 after 12 個測量 complete=true、font mismatch=0、appearance delta=0、viewport overflow=0。實圖發現的時鐘交疊另列為原失敗並修正。新 editor 在既有放大 snapshot 後出現，observe 回傳 complete=false；原未量到的新節點結果保留，restore 後重新量測 editor 才記為成功。

**方法差異：** 388 的舊 fixed probe 實際根字級為 32px；本輪真正 fixed-root16 已用390 helper完成 baseline/after。詳見 [method-reconciliation.md](method-reconciliation.md)。本輪自訂 criteria 寫了 320×568，實際所有主要 320 畫面使用 320×640；本報告與 score 明記該差異，沒有宣稱 568 高度已測。

實圖均親自查看；最後十張 22／23 畫面也已完成。最終桌機 native200 圖在文字約束修正後重拍。相關 raw evidence：02-baseline-matrix-summary.json、03-baseline-native200.json、09-after-matrix-summary.json、10-after-native200.json、11-*、14-order-touch-completion-archive-result.json、15-text-probe-new-editor-unmeasured.json、15-pending-interruption-result.json、22-final-visual-states.json。

## 留在最終成品的具體問題與 replay

| 編號 | 程度與影響 | 中立 replay | 實圖證據 |
| --- | --- | --- | --- |
| R1 | S3；320px 高度分配仍偏重當前提示，當前任務又在下方清單重複一次；查看順序要先捲動 | 匯入完整 primary output，開 12/12 接班場次，320×640，捲到頁首；看 toolbar、當前卡與第一清單列的位置 | 22-primary-work-320.png；對照390與1440同名圖 |
| R2 | S3；桌機展開完整長交代時，一行跨主欄大部分寬度；長 CJK 連續閱讀比 editor 更吃力 | 同一場次、1440，展開任務A「完整交代」，讀包含多段走台與接班內容的全文，再開編輯器比較行長 | 18-useful-offline-work.png；22-primary-editor-390.png；完整值在native |
| R3 | S3；原生200%手機的窄CSS視口，身份與工具在首次畫面佔較多高度；主要工作仍需往下捲 | 在390／320實體viewport尺寸先恢復100%，用原生Chrome縮放200%，保留DPR／CSS尺寸，再讀頁首與往下的操作 | 10-after-native200-390.png、10-after-native200-320.png；尺寸在10-after-native200.json |

這些問題具體影響工作節奏與視覺工藝；主要操作可到達、完整內容仍能讀取。重播入口與檔案清單在 [neutral-replay.md](neutral-replay.md)。獨立 reviewer398 只收到 [REVIEWER-START.md](REVIEWER-START.md) 的候選／完整輸入輸出／啟動／實圖資料。

## 九個官方材料的比較與保留決定

完整來源及讀取範圍已在 [official-materials.md](official-materials.md) 封存。以下決定依實際檔案內容與本輪使用經驗；九套比較對象的 app 生成流程沒有在本輪各跑一遍。

| 官方材料 | 直接看見的價值 | Frozen390 已有路由 | 我的採用決定 |
| --- | --- | --- | --- |
| [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/SKILL.md) | 維護中的 capability search/retrieve 與 legacy scan，依專案支援範圍選現代API | platforms 指向同一 standalone CLI 及官方文件／實際runtime | 可把這個全域 Skill 入口收斂進390；保留維護中工具 |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/generate-design/SKILL.md) | 供應商專屬 project/screen/design-system/code-to-design/native 工作流與現行服務操作 | stitch-workflow、capture-design、screen-outputs 有明確路由 | 對經常使用Stitch的工作保留原官方Skill入口；本輪只完成材料比較，沒有遠端生成結果 |
| [Jakub better-interface / viewport-audit](https://github.com/jakubkrehel/skills/blob/main/skills/viewport-audit/SKILL.md) | 領域規則分工與連續寬度／斷點附近的操作狀態掃描 | 主方法、layout/refinement/measure 與人工圖像檢查 | CUE日常方法可由390主導；把viewport-audit作精密版型研究參考 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) | 公司網站的版型、配色、具體效果、動態和頁型製作配方 | brand-production、原創catalog、材料工具 | 保留其具體製作配方供品牌網站工作；390未攜帶整套Taste recipes |
| [Impeccable](https://github.com/pbakaus/impeccable/blob/main/skill/SKILL.src.md) | 訪客模式、設計命令與完整live事件迴圈；選元素、註記、變體、參數、接受來源、清理 | source-auditing使用維護CLI；live-design有local picker及literal/Svelte bridge | 自主優化以390為主；多人即時調整／專用host操作時保留原live工作流 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) | 可查詢的styles/palettes/type/UX/icons/motion/charts/stack資料與design-system持續化 | 較小原創catalog、Hallmark材料、versioned platform routes | 保留直接資料庫查詢資產；類別與覆蓋各異，不以清單總數選勝負 |
| [Hallmark](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md) | 實際theme/photo材料、anatomy、hero先行與finish方法 | 明確查詢／取得維護材料、license來源，包內MIT notice | 若390作主Skill，可收斂重複入口；仍取用原材料來源 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md) | 54種視覺類型、語意／editorial patterns、brand profiles、connector與geometry規則 | native model保留、diagram-import、可編輯與出版輸出路由 | 保留專用editorial構圖資源；本輪CUE沒有執行圖表轉換 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md) | 本地HIG文章、5個review視角、framework翻譯與平台模式 | 官方文章即時取得／cache、Apple索引、framework routes | 深度native平台工作保留官方原材料集合；390可作主調度入口 |

390 的整合不是只有把連結放在一起。它把「下一個人拿到完整工作後能否繼續」納入實作決策，本輪兩次空白接收端和回程證據正是其實用價值。專門資料庫、live工作流與具體製作配方，則使我保留專項來源的實際使用價值。這個取捨支持「主Skill是、九套全部卸載否」。

## 十萬星潛力與操作成本

**評等3.5/5；目前不押十萬星的強假設。** 最有辨識度的主張是完整工作延續：普通brief→兩個構圖→真的修改→保留長文／草稿／歷史→冷離線→跨機新工作→回程。這比單張漂亮畫面更接近每天使用的產品。

傳播上的阻力也具體：主Skill約13.5KB、完整包60檔，能力路由廣；這次第一眼為4.0，最終91.8，成品呈現可靠而節制的工作工具，視覺上的立即驚喜有限。第一次成功需要代理能正確選文件、保持控制器狀態、看實圖及處理回復／資料交接。本輪 managed controller 約47分鐘，另有事前研究與文件整理；其中包含指定的兩個原始分支、兩個接收端與量測矩陣，不能把這個總時間直接標為一般使用者的日常耗時。

本輪沒有量測下載、留存、傳播轉換或實際成長，沒有使用虛構stars／增長數字。判斷來自可展示結果、採用成本與專項比較。要把3.5推到4以上，最有回報的是讓普通brief的首次預設產物更具識別度、減少達到可靠結果的操作負擔，並拿出不同主要工作物件的短而完整成果。

## 原失敗、封存與程序退出

原錯誤／失敗均獨立留下：草稿雙搜尋空結果、200%字形交疊、已完成結果被pending篩選藏住、新editor不在舊測量snapshot、最初過長write_stdin工具輸入被拒絕（未執行任何mutation），以及官方raw連結的初次讀取失敗。後續成功沒有覆寫原檔。

最終候選是6檔完整靜態app：app.js 27,817；style.css 21,575；index.html 2,409；sw.js 707；font 25,320；license 4,387 bytes。最終Node語法檢查exit0。沒有新依賴、repo clone、大型archive或browser download；沒有git操作、hash/checksum/fingerprint機制。

Controller 8313d821840a4e81b6b6159c077ddac5 正常 completed/exit0，完整drain到cursor73888、has_more=false。Server487076與Xvfb150573均exit0，自有Chrome remaining=[]。全部native保留後才刪除閉合profiles與可再生runtime。清理時 A 15,652→236 KiB；E 18,544→18,568 KiB；D 192 KiB（此為本報告寫入前的清理量測點）。完整du／df和process receipts在24-runtime-closed-and-cleanup.json、24-managed-process-exit.json。

中立入口已交給全新reviewer398；其結果尚未納入本次封存。後續Skill修訂另立399，不回寫本輪394或388的判斷。
