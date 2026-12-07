# Productive UI Skill：獨立判斷與九個官方替代方案

Phase 2 封存日期：2026-12-07 UTC。Reviewer：atlas-cold-205。

## 結論

| 問題 | 我的判斷 | 決定理由 |
|---|---|---|
| 是否願意把 productive-ui 作為唯一日常 UIUX Skill？ | **會。** | 我願意讓它獨立承擔日常網頁與產品介面的設計決策。它把實際用途、視覺方向、工作狀態、原生編輯、移轉與回來接續放在同一條流程，使用者可以直接交代需求。 |
| 設計新手能否靠目前這版做出世界級 UIUX？ | **本次判定：否。** | 這個實際產物達到我的日用門檻，距離預先設定的世界級門檻仍有明確差距：產品 **85.2/100**，第一眼 **16.2/20**；世界級門檻為總分至少 90、第一眼至少 17，以及各維度與重大失敗條件。 |
| 是否能自主進化產品體驗？ | **有可執行的自主進化機制，我願意讓它自主做下一輪。** | 它明確要求自行找反覆發生的工作成本、比較不同機制、完成最高價值改進、重播相鄰行為並記錄下一個機會。這份產品揭露的下一步很具體：讓重複計畫直接進入可記錄狀態、把長備註折回內容層、完成離線原圖接續。 |

我選它作唯一日用入口，是因為它將使用者的設計負擔留給代理處理，而且對「真正留下來的工作」要求很高。世界級判定取決於使用者面前的結果；這次結果仍有每天會遇到的摩擦。其餘替代專案中，Impeccable 與 Jakub Krehel 的系列是最接近的競爭者；Hallmark 的 app 模式也比它的首頁定位所暗示的更完整。

## 閱讀次序與判定來源

Phase 1 於 **2026-12-07 16:54:17.092963 UTC** 封存。當時尚未閱讀 productive-ui 的 SKILL.md、references 或產品實作；已完成實際桌面、手機、320 寬、真實兩倍文字、原生 Undo/Redo、保存、重載、下一次編輯、獨立空白工作區還原、完整原始位元組比較，以及全自有瀏覽器／伺服器關閉後的離線冷啟動。

Phase 2 才閱讀目前的 `skills/productive-ui/SKILL.md`，以及 quality-frontier、art-direction、typography、refinement、interaction。相關文字快照保留於 `evidence/v08/atlas-cold-205/productive-ui-source/`，快照記錄時間為 17:05:24 UTC 起。引用的案例研究連結、其他 review、作者報告與歷史評分均未開啟。

九個替代方案採用各官方 GitHub 專案當日公開內容。下表比較的是其工作方法與我會如何選用；實際產品操作分數只有 Phase 1 的 Training Atlas。一切既有產品分數保持封存值。

## 為什麼我願意日用

### 1. 使用者交代結果，代理承擔設計選擇

主檔的「Take the brief, then do the work」與「Choose the entry point」要求從人的目的、下一個決定、完成結果、裝置與必須保留的內容出發。字型、配色、構圖、互動與實作由代理選擇；必要問題集中在會改變產品的事實。對沒有設計背景的人，這是直接有用的分工。

它同時區分新產品、現有產品與成熟產品，並依變更範圍決定需要的比較與重播。這讓一個小控制項修正可以迅速完成，廣泛改善則真的回到視覺方向和主要工作流程。

### 2. 它對使用者作品有完整的責任範圍

「Build one complete slice」與「Verify through the interface」把原生編輯、未完成值、焦點與位置、保存結果、下一次操作、完整匯出及空白工作區還原都寫成可操作要求。interaction 章節也要求檢查原始長內容、Undo/Redo、媒體與保存語意。

本次冷讀的成功結果與這個責任範圍一致：長備註經原生 Undo/Redo、Save、reload 與下一次編輯後保留；乾淨場次的 91 筆記錄與 3 個附件完整移轉，完整遞迴比較只有 94 個逐項列出的 owner 變更，沒有其他差異；三個原始圖片的 bytes 全部相等。冷啟動離線可以接續備註並在重連後保留。依據：[Phase 1](02-phase1-sealed.md)；`complete-roundtrip-comparison.json`；`after-restore-edit-and-cold-all-differences.json`。

### 3. 視覺與任務分開判斷，方向可以重新選

「Make the direction concrete」、「Challenge the solution before polishing it」和 quality-frontier 要求以相同真實內容渲染不同構圖，檢查正常尺寸與縮圖，並分別判斷操作成本及視覺偏好。如果較好用的版本比較不好看，下一步是改善那個版本的字體、材質與選取語言。這能避免把功能通過直接換算成美學通過。

Art direction 還有具體失敗到修正的對照；Typography 使用真實長標題、多語字形與數字對齊來選字體。本次產品的淺綠工作區、深綠主要操作與穩定數字輸入區有一致性；手機初始畫面比桌面更集中。第一眼分數在實際開圖後即封存，沒有因為讀到這些規則而提高。

### 4. 自主改善有一個可以執行的單位

主檔的「Evolve within the delivery and across requests」把第一個可用版本定位為下一輪操作觀察的候選；要求在首次交付內自己完成最有價值的改進。Refinement 進一步規定：先記錄原有優點，再提出一個可被觀察否定的假設，用相同工作與資料比較，檢查相鄰操作；下一輪必須有新的效益。

我最重視的是它要求找出使用者仍需重建的決定、記住的值與反覆切換的上下文。這種問題可以改變產品體驗，比持續調整圓角與間距更有價值。

## 現在阻止世界級判定的是什麼

產品在日用層已成立，下一輪應集中在以下三個可重現的工作摩擦。規則文字中已經有對應要求，應由實際完成條件收斂這些缺口。

| 已觀察問題 | 使用者付出的成本 | 對應的 Skill 要求 | 下一輪完成條件 |
|---|---|---|---|
| 新訓練選擇已有四項目標的 Monday Lower A 後，進入的訓練仍是空動作區；手動加入 Barbell Squat 後才出現處方組資訊。 | 重複計畫的使用者再次組裝已經規劃過的內容。 | 主要流程完成；找出反覆重建的工作；讓第一個有用結果出現在第一個工作畫面。 | 從已存在的計畫啟動下一次訓練，第一個預定動作與處方組立即可記錄；順序、關聯、原計畫與已完成歷史保持正確。 |
| 320 寬計畫日展開完整長備註後，主要開始操作被推到很後面。 | 使用者在現場滑過大量歷史說明才能開始今日工作。 | 短手機的主要輸入優先；讓偶發資訊附著既有入口；移除記憶與重新定位成本。 | 長備註仍完整可讀、可編輯、可匯出；下一個主要操作在短手機的工作區可直接到達，無須先穿越整段備註。 |
| 還原後的工作區冷啟動離線可讀訓練與編輯備註；打開附件時顯示裝置尚未保存可預覽附件。 | 最需要離線參照動作設定時，原圖無法開啟；英文介面還出現中文錯誤訊息。 | 接續工作、媒體、恢復路徑與狀態文案一致；保存與可用性承諾清楚。 | 完整還原後，關閉全部自有 Chrome／伺服器，再由新 Chrome 的 about:blank 先離線首次導覽；附件能開啟原圖，並保留完整原始 bytes。 |

依據：Phase 1 的訓練建立操作紀錄、`51–59` 畫面與 DOM；實際開圖 `34-plan-day-detail-320.png`、`69-cold-original-opened.png`。其他影響品質的細節包括深色模態與淺色頁面銜接、附件呈現、部分桌面留白，以及兩倍文字下側欄的包行／截斷。完整嚴重度與分數在 Phase 1 報告。

### 對新手與自主進化的實際意義

新手可以把需求交給這套 Skill，得到有一致視覺、可完成主要工作、能留下並移轉資料的產品；本次已達到這一層。我不會把此案例標成世界級教學成功，因為第一眼與反覆使用的上限均未達事先門檻。

我會讓它自主完成上述第一項，再以相同資料重新走一次開始、記組、保存與下一次回來的路徑。第一項有清楚的頻率與效益，也能保持現有視覺長處。接著處理短手機的長內容，再處理附件離線接續。每輪只接受可觀察的工作改善；產品 85.2 分保持原封存值，下一版另開評估。

## 九個官方替代方案

以下皆為 2026-12-07 閱讀的官方原文；細節來源和本次閱讀範圍列於後方索引。

| 官方專案 | 其核心方法與突出能力 | 對本任務的取捨 |
|---|---|---|
| [GoogleChrome modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | 用聚焦查詢取得當前網頁平台指南，讀取相容性與回退條件，再檢查實作；涵蓋原生控制項、可及性、CSS 與效能。 | 適合解決瀏覽器能力的具體選擇。Productive UI 更直接承擔整體產品目的、構圖選擇、跨狀態工作與保存接續。 |
| [Google Labs Stitch Skills](https://github.com/google-labs-code/stitch-skills) | 維護設計系統，增強 prompt，生成／編輯／比較畫面；stitch-loop 以 baton 檔持續產生並整合下一頁。 | 適合在 Stitch canvas 內快速探索和接續建站。已讀 loop 的瀏覽器視覺驗證為選用；本次個人訓練資料的真實編輯、完整移轉與回來使用，Productive UI 的完成要求更貼近。 |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills) | better-interface 以七個領域合併為有證據的排序報告；better-ui 給精確工藝值。AFK 從產品證據廣泛找機會、實作小變更，刻意嘗試否定改動，留下保留／回退結果。 | 是最有力的日常競爭者。精細工藝與長時間自主探索尤其明確。我選 Productive UI，原因是同一個入口直接承擔需求、實作、資料作品和首次交付內的自主改善。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 當前 2.5 系列以業態、真實素材、整頁構圖和受控視覺語言建立公司網站，搭配真實瀏覽器檢查與 finish gate。 | 品牌網站的素材、節奏與首屏承諾非常具體；整屏分段與固定的視覺規則適合它指定的網站工作。訓練工作區需要連續密集輸入，我會選 Productive UI 的任務導向流程。 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 依 Persuade、Operate、Read、Experience 分配設計方式；Operate 強調熟悉的控制項、資訊掃讀、完整狀態與克制動效。新作品有方向契約、實際渲染與獨立 finish reviewer。 | 是最接近的整體設計競爭者，操作型產品規則也很成熟。其新表面流程常把方向選擇帶回使用者；本使用者偏好代理自主決策，Productive UI 更合適。 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 以產品、風格、配色、字體、UX 與技術棧的可搜尋資料生成系統，並持續保存 master／page 規則與 tokens。 | 適合迅速取得一致的設計起點和針對性實作建議。Productive UI 對相同真實任務的方案比較、原始內容保存與實際恢復要求更直接。 |
| [Hallmark](https://github.com/Nutlope/hallmark) | 用材料、用途、主題方向與瀏覽器 lint 設定品質底線，再由新脈絡審查。App 模式明確取消 marketing 的 hero、字數與整屏節奏限制，改採熟悉 shell、密度、資料狀態與 URL 狀態。 | 是有完整 app 分支的視覺工具，不能依首頁定位忽略它的工作介面能力。我選 Productive UI 的理由是它對既有產品持續進化與完整資料接續的承擔更明確。 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | 先選語意模式再選圖型；以自含 HTML/SVG、幾何規則、文字密度、匯入內容帳與實際 render-and-look 完成圖解。 | 若主要產物是流程、架構或關係圖，我會選它的專門方法。作為訓練記錄產品的唯一 UIUX 流程，Productive UI 覆蓋的日常工作更完整。 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | 依畫面路由至 HIG 來源，區分平台規則與設計判斷，透過可及性、平台、工藝、互動、文案五個視角評審，再用具體參數改進。 | 適合原生平台規範與跨框架的審查；其 web 範圍會取適用的基本原則。這個以瀏覽器資料接續為核心的 app，我仍選 Productive UI 作整體工作入口。 |

### 比較後真正改變我判斷的三點

**自主探索已是競爭能力。** Jakub 的 AFK 有廣泛蒐集證據、選擇機會、真實操作、反向挑戰與回退。Productive UI 的價值在於把一輪自主產品改進放進一般首次交付，而不用使用者另開一個長時間任務。依據：兩者主檔的 evolution／AFK 流程。

**成熟的視覺 Skill 已懂操作型介面。** Impeccable 的 Operate 與 Hallmark 的 app 分支都主張狀態、密度、熟悉感和克制動效。Productive UI 要贏得我的持續偏好，必須把「下一次開始訓練」這種高頻工作真的做短，維持原生編輯與資料優勢。依據：官方 operate.md、Hallmark flow.md 的 App screens，以及 Phase 1 的計畫啟動路徑。

**再增加抽象規則的收益很低。** Productive UI 已寫下主操作優先、重複使用、長內容、原始媒體、冷讀與真實任務比較。現版剩餘差距可以由三個有名稱的使用者時刻描述。下一次改善應以這三個時刻的完成狀態作驗收，保留已有的資料可靠度和手機視覺。

## 來源與保存範圍

本次完整閱讀的 productive-ui 來源：

- `skills/productive-ui/SKILL.md`
- `references/quality-frontier.md`
- `references/art-direction.md`
- `references/typography.md`
- `references/refinement.md`
- `references/interaction.md`

官方替代方案的核心閱讀：

| 專案 | 完整讀取的核心指令／適用章節 |
|---|---|
| modern-web-guidance | `skills/modern-web-guidance/SKILL.md` |
| stitch-skills | `plugins/stitch-design/skills/generate-design/SKILL.md`；`plugins/stitch-utilities/skills/stitch-loop/SKILL.md`；`taste-design/SKILL.md` |
| jakubkrehel/skills | `skills/better-interface/SKILL.md`；`skills/better-ui/SKILL.md`；`skills/afk/SKILL.md` |
| taste-skill | `skills/taste-skill/SKILL.md` |
| impeccable | `skill/SKILL.src.md`；`skill/reference/operate.md`；`craft-floor.md`；`new-work.md` |
| ui-ux-pro-max-skill | `.claude/skills/ui-ux-pro-max/SKILL.md` |
| hallmark | `skills/hallmark/SKILL.md`；`references/flow.md` 的 App screens 章節 |
| diagram-design | `skills/diagram-design/SKILL.md` |
| apple-design-skill | 根目錄 `SKILL.md` |

九個 README 已保存，閱讀其定位、章節與來源導覽。GitHub API 的樹狀清單曾回傳 403，改從同一官方專案的公開網頁與 raw 檔案讀取；Impeccable 的 `skill/SKILL.md` 路徑回傳 404，依官方目錄改讀 `skill/SKILL.src.md`。全部擷取路徑、時間、結果保留在 `events.jsonl` 與 `official-sources/`。未安裝或執行任何替代 Skill。

產品第一眼、完整分數與 fixture 錯誤的處理請讀 [Phase 1 封存報告](02-phase1-sealed.md)。實際開圖清單另見 [Viewed ledger](04-viewed-ledger.md)。
