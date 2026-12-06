# Atlas cold review 100 — Phase 2

**結論：我願意只保留 productive-ui 作為 UI/UX 指令 skill。普通、沒有設計術語的 brief 可以由這套流程做到世界級成果；我也判斷它具備自主改善產品的執行方法。** 三個答案的證據強度分別記錄如下。

封存：2026-12-06 18:26:15 UTC  
Reviewer：`/root/atlas_cold_100`  
WebCodex task：`d0e8841070d44ae496b0bf74c0b69399`

## 判定與證據

| 問題 | 我的判定 | 實際依據 |
|---|---|---|
| 願意卸載其他 UI/UX skills，只留本 skill？ | **願意。** | 我已讀九個官方專案及本 skill 的對應章節。我的工作方式偏好由一套完整流程負責意圖、設計、實作、資料與驗證。此次未遇到必須另裝設計 skill 才能完成的任務缺口。這一列是安裝偏好。 |
| 非設計背景使用者的普通 brief 能做到世界級 UI/UX？ | **可以。** | Phase 1 的實際產品跨過我事前固定的世界級條件，得 **92.75/100**；完整資料移轉、長文與離線流程均已實際完成。本 skill 明確將設計決策、替代構圖、實作與回放交給 agent。新 brief 的重複成功率屬本輪文件與產品證據所支持的判斷；Phase 2 執行項目是閱讀和有限 CLI。 |
| 能自主進化？ | **可以，產品改善路徑已具體可執行。** | 我把自主進化定義為：使用者只要求持續改善，agent 自行找出有後果的使用成本、選機制、實作、比較並保留新收益。quality-frontier/refinement 寫出了此循環。我已獨立找到下一組問題、排序並寫好驗收；本次封存範圍的 builder changes 為 0。 |

Phase 1 已於 **2026-12-06 18:14:14 UTC** 封存。分數、原始失敗、測量邊界與完整證據保持原樣。Phase 2 未讀其他 review，也未以競品宣傳敘述回改產品評分。[Phase 1](phase1.md) · [固定原始 JSON](phase1-frozen.json)

## 為什麼我會只留這套

真正讓我作出選擇的是它把「第一眼的選擇」與「工作繼續時的品質」放進同一條交付流程。品牌素材、色字與構圖有入口；實際實作之後，還要面對完整長文、保存狀態、資料移轉、原生操作歷史、手機、放大文字與離線入口。這些要求對 Training Atlas 的日常使用有直接價值。

我在冷讀中最信任的成果，是 12 筆自有紀錄跨 owner 原生移轉後，**全部 1,004 個 payload 葉值、ID、順序與關係一致**；整個 Chrome 關閉後重新以離線模式進入，完整內容可讀，離線編輯等到「已存本機」後 reload 仍保留。這使視覺與操作的高分有實際工作支撐。[移轉核對](../../../../evidence/v08/atlas-cold-100/roundtrip-results.json) · [離線結果](../../../../evidence/v08/atlas-cold-100/offline-results.json)

本 skill 的品質上限也取決於 agent 願不願意作出強的設計選擇。文件要求用相同真實內容比較實質不同的構圖，並在成熟產品中尋找更好的任務表示方式。我認為這個方向比持續增加樣式詞更有用：世界級產品需要一個清楚且反覆成立的選擇。

我會把九個重疊的 UI/UX 指令套件從預設安裝中移除。瀏覽器、原生渲染器、框架工具與官方資料來源仍是日常工具；productive-ui 已提供使用這些工具的任務路徑。我沒有在此回合卸載任何套件。

## 九個官方專案的逐項對照

以下「官方能力」來自實際開讀的官方 repository / skill。九個競品的安裝與執行次數均為 **0**。對本 skill 的實際操作另外列在下一節。

| 官方專案與所讀內容 | 官方能力 | productive-ui 對應及我的安裝判斷 |
|---|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance)：README、CLI 與主題 | Web 平台與相容性指引、現代 CSS/原生元件、效能與可及性，具可查詢的 CLI。 | frontend-engineering 要求依專案版本閱讀官方來源、用原生語意並追蹤實際效能。官方知識庫仍有查詢價值；我不需要另一套常駐設計指令。 |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills)：三組 plugin、16 個 skills 與工具前提 | 設計生成和變體、HTML/設計系統擷取上傳、React、React Native、Remotion、多頁生成。 | stitch-workflow、capture-design、screen-outputs 接上實際工具 schema、來源保存、原生元件與影片交付。可以由本 skill 統一指揮這條流程。 |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills)：目錄與 [AFK skill](https://github.com/jakubkrehel/skills/blob/main/skills/afk/SKILL.md) | 細分 craft、狀態壓力測試、變體與長時間自主探索。 | quality-frontier/refinement 的觀察、替代機制、驗證收益與產品筆記涵蓋我需要的改善循環。我偏好 agent 自行選步驟。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill)：README 工作流、資產與瀏覽器 gate | 公司網站的美術方向、hero 版型、授權照片、動態與版面/效能檢查。 | brand-production 有素材、構圖與品牌輸出路徑。其公司網站成套資源可節省製作時間；本次沒有需要常駐此 skill 的缺口。 |
| [Impeccable](https://github.com/pbakaus/impeccable)：24 指令、live、detector/hooks/CI | 既有介面精修、瀏覽器變體寫回來源、規則偵測，以及 SARIF/CI 與擴充套件。 | live-design 有 picker、source bridge、reload 回放；audit/watch/edit-hook 有實際版面回饋。CI 輸出形式與規則庫是其工具特色，我的本次設計流程可由 productive-ui 統一帶領。 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)：生成流程、分類、框架 | 大型樣式/產品/配色/字體與框架目錄，透過檢索及規則生成設計系統。 | 本 skill 的目錄較小，已實測品牌任務與 JavaFX 版本入口。大目錄是便利差異；我仍以實際構圖、內容、流程與驗證作交付判準。 |
| [Hallmark](https://github.com/Nutlope/hallmark)：主題、資產、gate、redesign/audit、冷讀 | 強調實際行動的品牌網站、授權素材、分層品質檢查與 fresh reviewer，改版保存原 wiring。 | brand-production、quality-frontier 與 native 保存檢查形成相應流程。我選本 skill 的完整產品持續使用路徑；素材庫可按任務取用。 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design)：圖表類型、匯入四維度、保真帳本、CI、匯出 | 出版級 HTML/SVG，細節/受眾/尺寸控制、圖表匯入、幾何檢查與 PNG/SVG 輸出。 | diagrams、diagram-import、editorial-diagram 有語意、官方 renderer、DOM 幾何及交付路徑。我已實測自有 draw.io 的語意保存；沒有本次任務必需另裝的圖表 skill。 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill)：HIG 範圍、框架與任務 | Apple HIG、原生和跨平台慣例、可及性、外觀、操作與文案改善。 | apple-guidance 提供 HIG/框架入口與按需官方讀取。本輪 UIKit 官方文章即時讀取成功，足以支持沿本 skill 的路徑繼續做平台工作。 |

上述差異用來判斷工作方式與取用便利。我沒有為未操作的競品打成品分數，也沒有把缺少本輪執行證據登記成競品失敗。

## 有限 CLI 實際操作

### 1. 品牌與版本查詢

執行 `design-catalog.py search ceramics warm shop --kind style`，成功返回 **clay-shelf**，三個查詢詞均命中，含實際配色、字體、材質與構圖建議。

執行 `design-catalog.py search javafx table keyboard --kind stack --version 21`，返回 JavaFX 路徑、指定 **OpenJFX 21 TableView** 官方文件與版本檢查動作。兩次 exit code 均為 0。

這證實普通工作詞能進入具體選擇、技術版本能進入相應來源。這兩次執行的交付物是查詢結果。[品牌查詢原始輸出](../../../../evidence/v08/atlas-cold-100/phase2/cli-0.json) · [版本查詢原始輸出](../../../../evidence/v08/atlas-cold-100/phase2/cli-1.json)

### 2. Apple 官方即時讀取

用「keyboard maximum Dynamic Type editor」、iPhone、UIKit 查詢，命中 `uikit-font-scaling`。CLI 於 **2026-12-06 18:22:02 UTC** 即時讀取 Apple 的 [Scaling fonts automatically](https://developer.apple.com/documentation/uikit/scaling-fonts-automatically)，HTTP **200**，保留 5,011 字元文章的讀取 metadata、標題與章節資訊，exit 0。[完整執行結果](../../../../evidence/v08/atlas-cold-100/phase2/apple-live-read.json)

此回合觀察對應「找到並讀取當前官方文章」。iOS/Android simulator 與原生畫面操作不在此回合的執行清單。

### 3. 自己建立的多語圖表語意

我原生建立一個 draw.io XML：晚餐預訂、確認過敏原、備料、領取，共 **4 節點、4 邊**，包含中文、英文、日文、換行、時區日期、自訂欄位、尾端雙空白及檔案末端空白。

`read-diagram.py --review` 的比較結果：

- 完整 source text 一致。
- 節點 ID 與順序一致。
- 全部標籤、自訂欄位值一致。
- 邊 ID、順序、source/target、標籤一致。
- 沒有提供 native SVG 的此次 invocation 回報 **partial / exit 3 / native-svg-required**。
- 真實幾何測量數為 **0/4 節點、0/4 路徑**；此數值原樣保存。

這次 CLI 做到了精確語意讀取與明示測量範圍。出版圖表的視覺判斷未在這個 fixture 執行。[自有來源](../../../../evidence/v08/atlas-cold-100/phase2/dinner-own.drawio) · [完整解析](../../../../evidence/v08/atlas-cold-100/phase2/dinner-read.json) · [逐欄比較](../../../../evidence/v08/atlas-cold-100/phase2/diagram-comparison.json)

## 普通 brief 達到世界級，最關鍵的條件

我會接受普通使用者說「我要把每天訓練、感受和飲食記下來，手機上好用，資料帶得走」作為這類產品的充分起點。使用者不需要先指定網格、字體比例、資訊架構或儲存抽象；skill 已把這些決策交給 agent。

實際成功的條件可直接從本次作品看出：

1. **工作物件立刻可辨識。** 今天要做的訓練與近期成果構成主階層，視覺有自己的節奏與色彩身份。
2. **真實內容壓力下仍然完成任務。** 三組不同重量/RPE、自訂動作、約四千字多語正文及中段 Undo/Redo 都可完成。
3. **保存的承諾能在新環境確認。** 新 owner/新 profile 匯入後的完整資料與斷網 reload 都實際成立。
4. **作者主動收尾。** 現存的時間語意、完成後續作入口、短手機首屏與欄位對齊都有清楚的下一步；完成第一個可用版本後，agent 應繼續處理最有影響的成本。

我給的 92.75 分包含這些成果，也保留了所有原始扣分。當一個 brief 把使用情境與真正要保存的工作說清楚，這套方法有足夠的設計、工程與驗證深度去達成我的世界級門檻。

## 自主進化：下一輪應該做什麼

我會依實際後果排序，先處理時間語意與續作，再修大字操作。每個提案都來自 Phase 1 的原始操作。

| 優先 | 真實問題與影響 | 下一輪驗收 |
|---|---|---|
| 1 | 只改訓練筆記，Today 時間從 1:55 變 2:03；stored recordedAt 保持 17:55:00.237Z，updatedAt 推進。使用者回顧一天會把修改時間讀成訓練事件時間。 | 只改正文中段、保存、reload；訓練的事件時間和排序維持原來語意，完整新正文仍保留。 |
| 2 | 完成訓練後 Today 找不到開始下一次訓練；必須離開到 Training list 再 Add。 | 在既有動作區繼續建立第二次訓練，保留第一次完整資料；不新增永久次要功能列。 |
| 3 | 320×568 true2x，kg 標籤兩行、reps 一行，輸入框 y 相差 33.59px。 | 單位與數值完整可讀、兩欄對齊；原生 control appearance 保持，編輯/保存/reload 值一致。 |
| 4 | 390×480 true2x，長完成標題佔據首屏，動作需要先捲動。 | 重組既有標題與動作區；縮短到有用動作的距離，仍有完整標題的可達路徑。 |
| 5 | 手機筆記入口只有鉛筆，完成組數的「3 / 3 已記錄」看起來像狀態。 | 在現有 control 內表明可編輯/可展開，保留垂直空間與原有保存行為。 |

這一回合已完成自主改善的「發現、取捨、驗收定義」。接續 builder 操作的成品、回放與收益會另立紀錄。skill 本身的自動改寫並未在本回合執行；本節的能力判斷對象是持續改善使用者的產品。

## 資源與封存

Phase 1 自己建立的 runtime、Chrome、profile 與測試 DB 均已關閉或移除。Phase 2 沒有啟動常駐程序、安裝依賴或複製 repository，未作 git 操作。根磁碟最近實測 **73.01%**，保留原生備份、關鍵截圖、完整測量、CLI 原始輸出與自有 fixture。

機器可讀的證據層級、九個官方來源、執行命令、判斷與優先順序保存在 [phase2.json](phase2.json)。
