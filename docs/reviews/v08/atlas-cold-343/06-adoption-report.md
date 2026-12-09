# Atlas cold 343：frozen342 Productive UI Skill 獨立採用評估

封存日期：2026-12-09。評測者：atlas-cold-343。此為第二階段採用報告。

## 採用結論

**我會選它作為日常產品設計與實作的主 Skill；我會保留 Jakub Skills、Taste Skill、UI UX Pro Max 三套專項入口。**

| 判定 | 結果 | 決定理由 |
| --- | --- | --- |
| 選作主 Skill | **Yes** | 從完整工作內容、兩個構圖方向、實際操作、原始碼接受，到重開與成果核對，這條工作路徑可執行，而且在本次新工作中確實改善了產品。 |
| 卸載指定九套，只保留它 | **No** | WinUI 搜尋有實際誤導；專項動態設計與品牌網站製作仍有值得保留的深度。 |
| 具備自主演進產品體驗的設計工程師能力 | **Yes** | 我完成兩輪有明確使用目的的設計決定、原始碼修改與重開操作，並自行判斷檢查器的誤報。這個 Yes 依據下述實作工作迴圈。 |
| 無設計背景使用者，已在實證上能交付世界級 UI/UX | **No** | 本次新成品清楚、可操作，視覺仍屬常見的列表與詳情版型。沒有非設計背景受測者獨立交付世界級成品的實際成果。 |
| 十萬星潛力 | **Yes** | 它有清楚且可展示的產品定位：讓代理從使用者真正完成的工作出發，持續改善既有產品，並保留內容與操作證據。成長機會集中在實際作品展示與更短的首次成功路徑。 |

本階段沒有另造百分制分數。評估標準在比較競品前寫於 [05-adoption-criteria.md](05-adoption-criteria.md)：主入口可用性、設計判斷、工具深度、證據與修正迴圈、替代成本、導入負擔。以上判定是採用選擇，不是檢查項目加總。

## 來源與時間順序

第一階段產品是 **actual-refinement-338 的 Training Atlas**。第一階段在 2026-12-09T01:51:43.794004Z 封存：**92/100；daily-use Yes；first-view-wow No；world-class No**。原 rubric、第一眼觀察、報告與分數檔保持原封。見 [03-sealed-review.md](03-sealed-review.md)、[04-sealed-score.json](04-sealed-score.json)。

第二階段材料是唯讀的：

`/home/nvidia/ping/productive-ui/docs/reviews/v08/skill-evolution-342/after/`

338 的產品產生早於 342。本報告用新的 Repair Desk、出版流程與原生排程工作評估 342 本身；338 的 92 分保留其原始來源。九套比較全部取自指定官方 GitHub repository 的當日 default-branch snapshot、README、相關 SKILL 與官方工具。沒有閱讀其他 reviewer 採用結論、root 改版報告或舊評分。

凍結包的 60 檔包含 SKILL、28 份 reference、22 個 scripts、4 份 JSON data、2 個 production assets、agents 設定與兩份授權文字。逐檔涵蓋方式列在 [08-bundle-coverage.md](08-bundle-coverage.md)。完整副本、官方快照與私人 browser profiles 位於本 reviewer 的 .artifacts。測試輸入、完整工具輸出、第一失敗與畫面均保留。

## 為什麼我會把它放在主入口

最有價值的是它把設計決定接回使用者工作。閱讀完整註記、保留既有狀態、實際寫新內容、接受原始碼變更、重新開啟成果，這些動作在同一條工作路徑裡。其指南對根字級放大、固定根字級的文字放大、真正瀏覽器 zoom、草稿、完整原文、原始圖片與原生轉移都有清楚的操作要求。這些要求適合持續有人使用的產品。

本次依指南製作新內容的 Harbour Repair Desk。我沒有要求使用者替我選字體、主色或組件。三筆完整維修紀錄包含品項、客人、取件時刻、存放位置、金額、狀態與保留原件的要求。兩個初始方向使用同一份完整資料：

- **A：carbon-workshop。** 深色、較緊密、等寬字為主，列表與詳情並排。
- **B：field-notes。** 淺紙色、綠色文字、詳情使用襯線字，先以單欄組合比較內容節奏。

兩個方向各產生十個實際檔案；有可操作預覽、意圖檔、tokens、CSS 與組件內容。桌面、390 與 320 都實際開啟；第二筆紀錄經編輯、套用、重新打開，完整新值一致；Escape 與焦點路徑也有操作。這個預覽本來就是記憶體內示範，重新整理回到來源值的行為有明示，沒有把它列為資料保存產品。

**第一輪設計判斷：選擇 B 的閱讀氣質，讓列表與詳情在桌面並排。** 在 live design 中實際選取工作區、比較「List beside detail」與「Detail first」、按 Accept，檔案的 layout 從 stack 變為 split。重新開啟後仍為 split，臨時設計 overlay 數為 0，三筆紀錄仍完整。工作區高度從約 695.78 px 變為 472.78 px；詳情標題位置從 y=559.94 移到 y=202.56，列表與詳情更容易同時讀取。這個決定服務於查找維修品並確認取件資訊，而非為填滿畫面增加組件。[E01]

**第二輪設計判斷：讓 320 px 上的完整交班註記更容易寫。** 新註記有前置空行、中文、完整段落與末尾換行，共 754 字元。原本的兩列輸入框高 72 px，調整為五列後高 133.953125 px，增加約 86% 的書寫高度。保留 Apply 操作，實際 touch 套用後完整文字一致，重新檢查沒有新的 rendered findings。這一輪用來源 API 接受具體修改，沒有聲稱在原生 modal 上操作 live picker。[E02]

我願意把一般產品體驗演進交給這種工作方式：提出使用上的假說、做出可操作候選、接受來源修改、重開、再用下一個真實內容驗證。設計選擇由代理負責，使用者看到可審閱結果。

## 實際工具與指南使用結果

| 工作場景 | 實際操作與結果 | 證據 |
| --- | --- | --- |
| 產品方向與可操作材料 | 兩個意圖檔，同一組三筆完整維修資料，產生 A/B 各十檔；桌面、390、320 操作。 | E01、E03 |
| 編輯與重開 | 編輯第二筆完整交班資訊，Apply 後重新打開核對完整值；測 Escape/焦點；重載核對預覽的來源行為。 | E03 |
| 兩個 text200 模式 | 從獨立正常 baseline 開始：A root 16→32 px，所有實際文字各自達 baseline 的 2 倍；B root 維持 16 px，文字與控制字級、數值 line-height 從 baseline 放大 2 倍。實際在 320 modal 中寫入並套用。 | E04 |
| Rendered audit 與 axe | 實際呼叫 bundled audit 及 axe-core 4.14.1；A/B baseline 與後續工作畫面沒有檢出的 rendered findings 或 axe violations。 | E03、E04 |
| 原始碼稽核 | 專案本地安裝 Impeccable 4.13.2，實跑 62-rule inventory、JSON、SARIF 與目錄掃描；保留 exit 2 的 warning。 | E05 |
| Live design → source | 畫面選取、預覽、Accept 寫回原始碼；重開無 overlay、layout 保留；再做第二輪書寫區修改。 | E01、E02 |
| HTML 畫面擷取 | 正常詳情畫面的完整文字一致；開啟中 modal 的完整輸入值一致，但遮罩、top layer 與捲動狀態有實際失真。 | E06 |
| 編輯後 hook | 安裝到自己的 .claude 設定，保留無關設定與原有 hook；依文件手動送入 PostToolUse Write payload，收到 audit exit 0；移除後原設定完整一致。實測的是事件重放，並非 Claude host 自動觸發。 | E07 |
| Apple 官方查閱與離線 | 取回 Keyboards 官方完整文章，再用 offline 路由讀取；39,539 字元、39,830 bytes 的文章值完全一致，live/saved 來源明確。 | E08 |
| 現代 Web 指南 | 實際安裝其 CLI、搜尋 modal/IME 問題、取得完整 ime-safe-enter-submit 指南。可直接接上中文輸入送出行為的實作問題。 | E09 |
| Hallmark 材料 | 查詢實際 50-theme catalog，取得 Almanac 的 theme、preview、tokens、授權與來源檔，並檢視 preview。 | E10 |
| 出版圖 | 取得實際 diagram workspace，建立 6 節點/5 連線的維修交班圖；MCP check/render/export 實跑，PNG/PDF/SVG 產出。再把 Confirm ready 改為 Confirm pickup time，重新輸出、PDF 重開與文字核對。 | E11 |
| 原生圖讀取 | 用 editorial reader 對實際 SVG 讀取 6 節點、5 邊、DOM 原文與幾何；所有 label 實際落在各自框內。原生 drawio source-only review 以 exit 3 明確回報需要 native SVG。 | E12 |
| 原生排程修改 | 2.5/3.5/3.5/1 天的兩支路先得 7 天、兩條關鍵路徑。真正修改 c 為 4.5 天後得 8 天、一條關鍵路徑，b 的 float 為 1。完整註記、owner、自訂 style、幾何與未修改的另一頁一致。 | E13 |
| 設計 token 頁面覆寫 | 以 DTCG master + page override 匯出；page 改 1→1.5 rem，alias 保留，帶引號的 named font 與 system-ui generic 正確輸出，master 原值不變。 | E14 |

本階段使用既有 Node 24.15.0 與 Chrome 159。Python 出版工具的第一輪缺少 Playwright，補齊自己的 venv 後重跑成功；Python 與 Node 瀏覽器均使用自己的 profile/cache 設定與指定的既有 Chrome。原始錯誤保留在證據中。

全套原生 Windows/macOS/iOS 實機、遠端 Stitch API、Svelte 編譯器整合、watch 持續監看、Java PlantUML consumer 與各種原生 editor 都沒有在本次執行。這些檔案已讀取，其採用判斷以指南與來源介面為依據。完整 native bridge 會自行選 ephemeral port，本次使用公共 editorial 測量函式及既有自有 Chrome，保持所有服務在指定連接埠範圍。

## 兩個會改變採用決定的實際缺口

### 1. 指定 WinUI，搜尋卻把工程師帶去其他框架

重現指令：

```text
python3 skill342/scripts/design-catalog.py search winui "focus keyboard navigation" --kind stack
```

實際回傳 SwiftUI、JavaFX、Avalonia；上層 unmatched_terms 包含 winui。把查詢縮成單字 winui 才得到 WinUI。完整第一輸出與 retry 都保留。[E15]

普通工程師正在修 WinUI 的鍵盤操作，會自然提供框架與具體症狀。此時結果應先鎖定 WinUI，再找相關操作。這個搜尋把較多一般詞的命中放在明確框架之前，讓擴寫需求反而降低正確性。

我以 UI UX Pro Max 的同一工作問題查詢：

```text
python3 .../ui-ux-pro-max/scripts/search.py "focus keyboard navigation" --stack winui
```

它實際回傳 WinUI AccessKey、ContentDialog、NavigationView.BackRequested，附範例、適用範圍與官方文件 URL。[E15] 這是保留該 Skill 的直接理由。

可操作改善：新增明確 stack 參數，或先解析確切 framework ID 為必選條件；缺乏細部內容時，仍應保留已選平台與其官方入口。驗收用同一完整查詢，第一結果須為 WinUI，不能因加入 focus/keyboard/navigation 被其他框架替換。

### 2. capture 報告 complete，modal 畫面狀態卻不完整

重現步驟：

1. 開啟自己的 C/material-preview.html。
2. 選取第二筆維修紀錄，開啟 Edit preview。
3. 在註記欄填入保存的完整 754 字元，將文字捲到末尾，保留游標。
4. 用 capture-design 擷取；關閉網路後開啟生成的 screen.html。
5. 比較原畫面與擷取畫面。

完整值一致，但實測如下：[E06]

| 觀察 | 原畫面 | 離線重開擷取 |
| --- | --- | --- |
| 註記完整值 | 754 字元 | 完整一致 |
| textarea scrollTop | 259 | 0 |
| selectionStart / End | 754 / 754 | 0 / 0 |
| :modal | true | false |
| backdrop 色 | rgba(0,0,0,0.45) | transparent |
| 焦點 | edit-meta | 空 |

兩輪擷取都保留。第一張失敗畫面沒有被後來重現覆蓋。正常詳情擷取文字一致，因此問題集中在已操作 modal 狀態。

設計師拿這份 HTML 接續長註記畫面時，會看到不同的視覺層級與不同的文字位置。這會影響設計比較、交接與審稿。可操作改善：序列化原生 dialog 的顯示狀態與 backdrop 視覺、各捲動容器與文字欄的 scrollTop、必要的選取位置；完成狀態要反映這些觀察。驗收就是重開上述完整檔案並與保存的原畫面比較。

## 兩個檢查器警告的處理

**Impeccable 的 flat-type-hierarchy warning。** 原始碼掃描將 body、h1、h2 判成 16 px。實際 computed font size 為 body 16、品牌 h1 17.6、Repairs 28、詳情標題 32 px，存在明確層級。CSS 外連與 token 關係需要 rendered evidence 補足。我保留 warning 與 SARIF，沒有為消除這則 warning 改掉合用版面。[E05]

**出版工具的文字寬度估計。** 第一輪檢查對 Collect original item 提醒可能過寬；Chrome 實際 label 寬 182.15625 px，位於 240 px 節點內，其他五個 label 也全部在框內。重開 PDF、SVG 畫面可直接看到完整標籤。[E11、E12]

342 的工作方式有助於工程師作出這些決定：把檢查訊號接到真正呈現與操作，留下接受或修正的理由。這也是我給自主設計工程師能力 Yes 的一部分。

## 九套官方 Skill 的逐套留卸決策

決策對象是獨立安裝的 Skill 指令入口。採用 342 後，專案仍會依實際工作使用官方 CLI、出版工具與授權素材。

| 官方來源 | 決策 | 實證與具體使用場景 |
| --- | --- | --- |
| [googlechrome/modern-web-guidance](https://github.com/googlechrome/modern-web-guidance) | **卸載獨立 Skill；保留 CLI 路由** | 官方 Skill 以聚焦能力搜尋與 retrieve 為核心。342 的 platforms 指南已接上相同來源；本次兩次搜尋與完整 IME 指南取得成功。處理中文 Enter 送出、native dialog 或新平台 API 時，可從主 Skill 直接叫到維護中的指南。 |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | **卸載常駐入口** | 閱讀 code-to-design、upload-to-stitch、manage-design-system、react-components 與 static extraction 工作路徑。342 有本地 operated capture、現有 schema 檢查與回到應用驗證的路由，較符合我的日常產品工作。遠端 Stitch 呼叫本次未執行，這項卸載判斷的把握度低於已實跑的 CLI 項目；專做 Stitch 工作時可直接讀其官方專項流程。capture modal 缺口須先修。 |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | **保留** | better-motion 對中斷、retarget、頻率、慢速檢查與共享元素有具體做法；例如 0.96 press、無 bounce 的 spring、10 倍慢速檢視等可直接用於細緻互動調校。當使用者在儲存尚未結束時再次切換選項，或列表/詳情共享元素需連續轉場，我仍會拿它作專項設計參考。本次比較依官方指南閱讀，沒有聲稱完成競品動畫 runtime 對照。 |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | **保留** | 當日官方包是大量 production 素材與專題流程，品牌網站有實際圖片、首屏與後續視覺事件、公司類別到表現形式的規劃。342 的新 Repair Desk 視覺可用而普通；需要做產品發表站、品牌敘事或令人記住的首屏時，我會保留這個不同的創作來源。其一些強制風格偏好需要由具體品牌判斷。本次是來源/工作流程比較。 |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | **卸載獨立 Skill；保留專案引擎** | 342 已明確接上 project-local engine。本次 4.13.2 的 inventory、JSON、SARIF、資料夾掃描都執行，62 條規則可用，真實誤報也有 rendered 解釋。日常改頁面與 source audit 可共用一個主入口；不需要第二套常駐規則來重複派工。 |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | **保留** | 實際設計系統查詢可輸出操作型 app 的結構建議；最具決定性的差別是 WinUI stack-bound 查詢直接給適用 API 與具體範例，而 342 完整查詢跳到其他框架。跨平台桌面 UI 的最後一哩仍有明確價值。 |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | **卸載獨立 Skill；保留 theme provider** | 342 真正取得 50-theme catalog，搜尋表格/研究材料並下載 Almanac 的 preview、tokens、來源與授權。我檢視的 Almanac 把實際潮汐表當作首屏主體，材料辨識度比本次基礎列表預覽高。主 Skill 可以直接使用這套上游材料；我會避免再載入第二套重疊的主流程。 |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | **卸載獨立 Skill；保留取得的出版工具與指南** | 342 的 workspace prepare 實際拿到選定 swimlane 指南與工具。MCP check/render/export、PNG/PDF/SVG、內容修改後再生成都成功；native/editorial reader 與排程另有實證。對本次維修交班圖已形成完整工作路徑。特殊圖種可沿相同 catalog 取對應官方指南。 |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | **卸載常駐入口** | 官方包的預置 HIG/Apple craft 內容有價值；342 的 18 個 focused lookup、166 個 topic 入口、framework routing 加上完整官方文章快取，已能滿足本次鍵盤與文字問題的查閱。實際 live/offline 全文一致。我的常駐入口會合併；大量無網路 Apple 專案可事先保存需要的官方篇章。原生 Apple 裝置行為本次未跑。 |

三套保留理由都指向具體工作：**互動工藝、品牌首屏創作、明確平台的實作深度**。這些差異會讓我在真實專案中改變選擇，所以不願意把九套全部卸載。

## 世界級品質與十萬星潛力

本次最終 Repair Desk 的資訊清楚，三筆完整資料能讀，金額與狀態容易對照，320 px 長文編輯也確實改善。它仍有普通模板的氣質：大面積空白、列表加側欄詳情、常見淺紙色與綠字、重複的長品項名稱。這些選擇成立，第一眼的辨識性和精密度尚未達到我稱為世界級的程度。

我給「無設計背景者已能交付世界級 UI/UX」**No**。342 很能改善流程品質、查閱品質與成果可追溯性；本次真正新做出的作品沒有達到該門檻。第一階段 338 的結果有自己的時間來源，保持原封。

十萬星潛力我給 **Yes**，理由有三個：

1. **目標足夠常見。** 很多人已經能產生漂亮第一屏，接下來要處理的是每日工作、長內容、修改後狀態、跨裝置與既有產品演進。342 的流程正好能接住這一段。
2. **產出可展示。** 同一完整資料的兩個方向、畫面接受到來源、第二輪真正工作、原生排程與出版重開，能形成別人看得懂、可以重放的公開範例。
3. **上游價值可整合。** 本次實際叫到 Modern、Impeccable、Hallmark、Diagram 的維護中工具和資料。維護者可把努力放在工作路徑與產品判斷，而各專項來源持續改善。

我會優先投入以下採用改善：

- **讓第一個 15 分鐘工作更明確。** 一個有三筆完整資料的產品，給出「讀完整內容 → 兩個構圖 → 接受來源 → 新寫一筆 → 重開」的可運作範例。Node、Playwright、Python 出版路由各自列出最短準備步驟。
- **修復 platform binding。** 先讓 WinUI 這類明確框架在完整自然查詢中可靠出現，再擴充更多 catalog 條目。
- **讓 capture 準確交付已操作的畫面。** 長註記、原生 modal、捲動與焦點是每天會遇到的情境，應列為公開示例。
- **用一個 342 自己產生、長期使用的新產品當旗艦。** 展示內容、工藝、兩輪以後的變化與真實使用，而不是只增加規則頁數。當前這份 Repair Desk 可作工作流程示例，視覺旗艦還需要更強的創作決定。

## 證據索引與重放

公開證據基底：

`/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-343/phase2/`

私人可重放工作基底：

`/home/nvidia/ping/productive-ui/.artifacts/atlas-cold-343/phase2/`

| 編號 | 檔案 / 目錄 |
| --- | --- |
| E01 | live-source-verification.json、live-source-before.html、live-source-after.html、live-source-reopened.png、live-split-preview.png、live-feature-preview.png |
| E02 | live-complete-edit.json、live-second-round.json、live-editor-before-second-round.png、live-editor-after-second-round.png |
| E03 | browser-lab-summary.json、material-A-operation.json、material-B-operation.json、material-A-baseline-audit.json、material-B-baseline-audit.json、material-{A,B}-{desktop,390,320}.png |
| E04 | material-text200-A.json、material-text200-B.json、material-text200-A-editor.png、material-text200-B-editor.png |
| E05 | source-engine-version.json、source-engine-rules.json、source-engine-source.json、source-engine-source-sarif.json、source-engine-folder.json、source-warning-rendered-A.json |
| E06 | capture-normal/、capture-normal-verification.json、capture-dialog/、capture-dialog-verification.json、capture-dialog-replay/、capture-modal-reproduction.json |
| E07 | hook-install.json、hook-installed-settings.json、hook-manual-replay-input.json、hook-manual-replay.json、hook-manual-last.json、hook-manual-audit.json、hook-remove.json、hook-settings-restoration.json |
| E08 | apple-full-article-comparison.json；完整原生 CLI 輸出與 apple-cache 保存於 reviewer 工作目錄/證據，報告不轉貼官方全文 |
| E09 | modern-dialog-search.json、modern-ime-search.json、modern-ime-retrieved.json |
| E10 | hallmark-themes.json、hallmark-acquire.json；完整材料在私人工作目錄 hallmark-almanac/ |
| E11 | diagram-catalog.json、diagram-prepare.json、diagram-mcp-first-*、diagram-mcp-render-*、diagram-mcp-revision-*、publication/、publication-revision-verification.json、publication-pdf-reopened.png、publication-pdf-text.json |
| E12 | editorial-reader-native.json、editorial-native.png、diagram-actual-labels.json、native-reader-source-only-result.json、publication-svg-reopened.json |
| E13 | schedule-first-result.json、schedule-second-result.json、schedule-complete-value-comparison.json、publication/*.drawio |
| E14 | tokens-export-command.json、tokens-export-verification.json |
| E15 | pui-winui.json、pui-winui-retry.json、uiux-winui.json、uiux-repair-system.json、uiux-specific-outcome.json |

完整重放控制器是 browser-lab.mjs、live-lab.mjs、final-tools.mjs、finish-evidence.py。完整輸入位於 lab/intent-A.json、lab/intent-B.json、lab/A/、lab/B/、lab/C/、publication/、tokens/；官方來源位於 official/ 各 repository 的 source-info.json 與 default-branch snapshot。

第一失敗包括 runtime-first-* 的 Chrome socket 路徑錯誤、diagram-mcp-first-* 的缺少 Python Playwright、首輪 capture-dialog 的外觀失真，以及第一個 WinUI 搜尋結果。全域 managed-process 容量限制記錄於 task 工具歷史。環境與控制器問題分開記錄，不影響第一階段產品分數。

本報告與決策封存後不改寫第一階段。所有已知瀏覽器/伺服器有限程序已完成並 drain；最後工作程序 bd8f3ac5bc4b4c0a95ec87a99354d1d2 exit 0。20 個 ports 的最終即時檢查由同目錄 finalize.py 交給 root 既有 worker 執行，輸出寫至 phase2/final-cleanup-proof.json。報告撰寫時不宣稱該次未執行的檢查已完成。
