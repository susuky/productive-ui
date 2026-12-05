# Independent final review — ordinary-final-cold-13

2026-12-05 · 獨立 agent review · Chrome 實際操作

## 三個問題的直接答案

| 採用問題 | 判定 | 決定性依據 |
|---|---|---|
| 會卸載九個替代方案，只留下 Productive UI 嗎？ | **不會。** 我會把它設為一般互動網頁產品的主力，保留所需的專門工具。 | 三個成品的資料與錯誤恢復表現強；現行替代方案涵蓋瀏覽器新功能、原生平台慣例、圖表出版和 Stitch 設計服務等明確用途。 |
| 無設計背景的人，透過普通語言能取得世界級 UI/UX 嗎？ | **本次「世界級」採用門檻不通過。普通語言取得高品質、可用成品的路徑成立。** | 目前成品為 88、90、90 分，視覺項目大多是 4/5；長內容、放大字級、回饋位置仍有可指認的修正。此次評分對象是 feedback-informed refinement-3；原始普通交付需另外歸因。 |
| 再提一次普通要求，是否得到有用改善並保留已輸入工作？ | **是。** | 原始 MEND 從「解除重疊後，再去另一個編輯器補人」改為同一視窗補人並一起儲存。我在 baseline 新寫的備註跨到原始交付、儲存、reload、Undo、再 reload 均保留。 |

## 凍結分數

先操作三個指定 refinement-3 入口，再評分。**2026-12-05 02:49:10 UTC** 完成首輪文件與 ledger 落盤；**02:49:38 UTC** 才開始閱讀 Productive UI 技能與原始紀錄。首輪分數保持原值，凍結後的相容性發現另列下文。[首輪判斷](first-verdict.md)、[逐項理由與修正](criterion-ledger.json)、[來源紀錄](provenance.json)。

| Rubric（每項 0–5） | A 回甘 | B Release queue | C MEND |
|---|---:|---:|---:|
| First impression | 4 | 4 | 5 |
| Composition | 4 | 4 | 4 |
| Typography | 4 | 4 | 4 |
| Assets and character | 4 | 4 | 4 |
| Finish across states | 4 | 4 | 4 |
| Discovery and completion | 5 | 5 | 5 |
| Continuity and control | 5 | 5 | 5 |
| Responsive and accessible interaction | 4 | 5 | 4 |
| Frontend behavior | 5 | 5 | 5 |
| Fit to the brief | 5 | 5 | 5 |
| **加總 ×2** | **44×2＝88** | **45×2＝90** | **45×2＝90** |

### A：回甘

桌面的手記／配方分工、紙色、綠色選取與咖啡插圖形成完整產品。手機第一眼就有筆記與新增入口。它把「值得再喝」和「照這杯再沖」接成一個自然循環，對買豆與重複沖煮的原始需求很準。

我新增「阿里山鄒築園・晨光批次｜留給下次雨天的那杯」，輸入長品飲文字、自訂「熟李子與橙皮」、值得再喝、20 g／300 g／91°C／3:10；用方向鍵從四星改五星。關閉草稿、reload、續寫後欄位完整。保存後搜尋「雨天」找到它，配方比率正確顯示 1:15；照這杯再沖複製配方並清空新的品飲感想。實際 JSON 匯出後，在全新 context 匯入及 reload，自己的紀錄仍在。[下載 JSON](downloads/A-notes.json)、[長內容手機畫面](screenshots/A-long-phone.png)。

仍需調整長豆名與插圖的空間分配。長標題在桌面拆開「批次」，手機成為沉重的三行；配方與重沖入口被往下推。手機首次進入已有深綠選取樣式，卻尚未開啟明細。例行匯出成功訊息常駐一整列，也降低手機內容密度。這些具體細節使視覺項目留在 4/5。

### B：Release queue

八筆 release、狀態與 owner 的掃讀順序清楚，日常工作的密度恰當。我把 REL-107 指派 Mina，切換 Blocked，開啟明細、Archive、Undo，再 reload，資料與計數正確；目前版匯出的三筆 blocked CSV 也保留 Mina。[實際 CSV](downloads/B-blocked.csv)、[穩定後明細](screenshots/B-detail-settled.png)。

手機以 / 進搜尋，Enter 開啟 release，Escape 回到原列焦點。320 px、390×400 及兩倍文字的明細仍可操作 owner。失敗時，「Unsaved」在右側 owner 附近，「Retry」卻在左側標題旁；應把恢復操作放在失敗欄位旁。手機只有匯出圖示，可在原有 header 容納短 CSV 標籤；放大後 REL-108 被拆成兩行也應修正。

**凍結後發現：原有 CSV 契約改變。** 我在原始交付同樣選 Blocked 後，下載得到 **全部 8 筆、5 欄**（id、title、service、owner、status）；refinement-3 得到 **目前篩選 3 筆、6 欄**（另加 notes）。原始 README 也明列 all-record scope。這是可重演的操作語意變更，會影響既有匯出工作流。發布時應保留全量匯出入口，並讓篩選匯出的範圍在同一操作區明確可選。[原始實際 CSV](downloads/B-original-blocked-export.csv)。首輪未讀原始契約，90 分與當時觀察保留；此項是最應優先處理的新發現。

### C：MEND

第一眼就把衝突的人、另一場活動、重疊分鐘與處理入口排在一起，六場單日活動很容易理解。這也是唯一給 5/5 的第一印象：比我檢視的 When I Work 官方密集彩色 coverage 圖，更直接呈現本題要處理的衝突。

我先解開 Priya 的重疊，再讓 Elliot 留在 Lamps，以可用的 Tom 補上 Chairs，保存後是零重疊與 6/6 covered；Undo 恢復合理狀態。自己的長 handover 經 Escape、草稿提示、reload、續寫及保存，排班改動與 Undo 後都保留。實際 CSV 六筆八欄，CSV 和 HTML 均含完整長備註。[CSV](downloads/C-schedule.csv)、[HTML](downloads/C-schedule.html)、[補位畫面](screenshots/C-cover-selected.png)。

長備註把桌面列撐高，最後一場被推到 900 px 以下；可沿用手機的備註展開方式。放大字級後編輯器標頭占接近三分之一手機高度，可見欄位偏少。小型 AM/PM／地點資訊、手機消失的 monogram 也留有視覺修整空間。

## 困難狀態與實際範圍

三個 app 都從新的獨立 desktop／phone context 開始；使用 1440×900、390×664、320×568、390×400。文字放大是逐元素 computed font-size ×2，viewport 與 deviceScaleFactor 不變；B/C 活動狀態展開後重新套用，以涵蓋新 DOM。這是受控文字放大測試，記錄的操作方式可重演。

三個隔離 context 令 Storage.setItem 實際拋出 QuotaExceededError，再透過正常 UI 嘗試儲存。回甘保留表單並顯示失敗／重試；release 保留未保存指派；MEND 保留編輯備註。解除注入後按各自 Retry，reload 均確認寫入成功。這組失敗→恢復→重載，是採用 Productive UI 最有力的正面證據。[A 失敗](screenshots/A-save-failure.png)、[B 失敗](screenshots/B-save-failure.png)、[C 失敗](screenshots/C-save-failure.png)。

[events.jsonl](events.jsonl) 保留動作、注入及失敗探針；[observations.jsonl](observations.jsonl) 保留結果。模糊 locator、Save assignment 複數標籤、原生 time input 焦點取樣，以及一次錯誤 CSV 字串迭代，都用正確方法重測；沒有算成 app 缺陷。初次 ledger 傳輸受工具長度限制而截斷，已在任何第二階段閱讀前補全相同分數；失敗檔保留為 failed-ledger-transport.txt。B 早期淡入截圖保留，判斷採 settled 截圖。

共保存 50 張實際 app 截圖與 5 個實際下載；沒有另外製作完整影片／資源副本。核心任務沒有未解的阻斷操作。保留待改善項是上文的匯出契約與具體呈現問題。

## 普通首次交付與後續修訂的歸因

閱讀原始 TASK、registration、run 與原始 README／app 後，我把三種證據分開記錄：

| 來源 | 這次可支持的判斷 |
|---|---|
| 原始 new-product/app | 已有回甘的整體方向、手記／配方、重沖等產品思路。我實際新增「週一回家的深焙・可可與焦糖」，保存與 reload 成功。 |
| 原始 existing-product/app | 已有清楚的八列操作工作台。我操作 Blocked 並取得全部八筆原始 CSV，確認原匯出語意。 |
| continuation/baseline → 原始 continuation/app | 我用同一 context 的自填備註跨版本，實際確認有用的下一步與資料保留。 |
| 三個 refinement-3/app | 本次 88／90／90 的評分對象；包含後續回饋修訂。 |

原始 registration 記錄的是普通 brief、fresh builder context、無 builder intervention。原始資料來源：[A run](../../../studies/current-input/new-product/evidence/run.json)、[B run](../../../studies/current-input/existing-product/evidence/run.json)、[C run](../../../studies/current-input/continuation/evidence/run-record.json)。原始 run 記錄耗時約 A 26 分 38 秒、B 25 分 20 秒、C 15 分 54 秒，涵蓋實作與作者驗證。A run 另有明記：實作完成後，在 transport recovery 時意外接觸其他 worker 的 journey-check stdout；紀錄稱未用其改實作。這個原始過程細節保留在歸因中。本 reviewer 未讀其他 worker 輸出或其他 reviewer verdict。

MEND 的原始改善最有說服力。我的自填工作為：

> Please keep the folding table near the east entrance for the 15:30 pickup. The blue toolbox belongs to Jun; put it behind the sign-in desk after the last repair.

baseline 選擇 Priya 留在 Clothes 後，Toasters 卡片只顯示 Needs a volunteer。原始交付同一位置出現 Available cover，我選 Elliot 後一次保存兩項指派。reload 顯示 6/6 covered、1 overlap；Undo 再 reload 回到 2 overlaps。上面新寫的備註與原有 oak stool／13:15 備註均還在。[baseline](screenshots/C-original-baseline-no-cover.png)、[原始改善與我的資料](screenshots/C-original-cover-own-work.png)、[Undo 後](screenshots/C-original-undo-own-work.png)。

因此第三題回答「是」有原始交付的直接操作支持。它改善了一個真正的任務缺口，並沿用既有畫面與資料。原始 README 所列 6→4 控制操作、兩次保存／Undo→一次，是作者記錄；我這次確認的是上列實際狀態與保存單位，沒有宣稱做新的計時研究。

## Productive UI 技能判斷

實際閱讀當前 [SKILL.md](../../../../skills/productive-ui/SKILL.md)，以及 art-direction、typography、quality-frontier、refinement、frontend-engineering 章節。主流程把普通需求轉成使用者目標、第一個有用動作、完成狀態、裝置與保留條件；要求代理自行做日常設計決策，重大方向以不同構圖比較，成熟產品則找一個有證據的收益並守住既有工作。

這套流程與本次成品的優點吻合：回甘的重沖循環、release 的直接指派與 Undo、MEND 的補位，都圍繞實際工作；錯誤與草稿也有完整表現。原始交付的標題、材質、資料布局已具辨識度，設計新手不需要先會說字體、spacing 或 design token 才能開始。

世界級判定的決定點是成品。三者長內容與放大狀態仍有重要空間分配問題，B 更有凍結後確認的匯出契約變更。當前技能對 reference comparison、長文字、failure、cold review 的要求寫得完整；這次實物達到強成品等級，還沒有在整段工作經驗中呈現普遍優於所選成熟參考的證據。後續 refinement 的分數應標為後續成果，普通首次交付應保留自己的紀錄與展示。

## 九個替代方案：現行主文件與採用位置

2026-12-05 02:50 UTC 直接取得各 repo HEAD README，閱讀相關功能、工作流與限制章節。原文副本保存在 references/alternatives/。下表「能力」是現行主文件敘述；這次沒有啟動替代方案的生成試驗。

| 替代方案與主文件 | 文件確認的能力 | 我的採用位置 |
|---|---|---|
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | 現代 Web API、相容性、native controls、CSS、效能與無障礙指引；CLI 搜尋與 legacy scan。 | 保留做瀏覽器能力選型與現代化；日常產品工作可由 Productive UI 主導。 |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | Stitch 設計生成／編輯／variants、code-to-design、DESIGN.md、React／React Native／shadcn 等；使用相應服務與認證。 | 有 Stitch 服務時保留它的設計生成和交接工作流。 |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | 分項 typography／motion／layout／a11y／writing，branch review、break、Figma build、state machine、variant。 | 需要針對單一品質問題深修或 branch review 時採用；普通建置可選 Productive UI。 |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | 現行 2.5 以公司網站起始方案、商業分類、11 種 hero、真實素材與 browser finish gate 為主，包含三輪收尾。 | 公司網站的視覺方向候選；其當前場景與這三個持續輸入工具不同。 |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | build／critique／audit、deterministic rules、多種定向修整與 live browser variants、產品／設計文件。 | 保留作可選的定向改善與瀏覽器中比較方案。它也有工作流與驗證能力。 |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 可檢索的樣式、配色、字體、圖表、技術棧，設計系統生成與 UX 指引。 | 大量方案探索、跨技術棧查詢時採用。 |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | theme／custom 路線、floor/reflex/finish、browser 多寬度檢查、fresh review；重設計保留內容與連線。 | 強視覺方向的另一個建置選項；與 Productive UI 有重疊，可依任務擇一。 |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | 多種圖解、HTML＋SVG、PNG／SVG／PDF 匯出、geometry checks 與品牌風格。 | 需要可發布圖解時保留；這是直接的專長需求。 |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | HIG 來源、原生平台慣例、無障礙、navigation／copy／dark mode 等審查與多 framework 對應。 | Apple 介面及原生平台設計審查時保留。 |

我的取捨是減少同一任務同時啟動的通用技能，讓 Productive UI 負責普通需求的整體產品交付；遇到上述明確專長時載入對應工具。全部卸載會犧牲已在當前文件中明示的用途。

## 原始 benchmark 紀錄怎麼使用

凍結後閱讀原始 [protocol](../../../arena/v08/protocol.md)、[batch](../../../arena/v08/batch.json)、[results](../../../arena/v08/results.json)、[upstreams](../../../arena/v08/upstreams.json)。以下為**原始記錄的 queue-v1.4.5 結果**，每個完成 arm 三次、每次 11 個功能與 rendered-usability outcome；我這次沒有重跑這 33 個 attempted runs。

| Arm | 原始已完成 trials 的通過數 |
|---|---:|
| Productive UI | 33/33 |
| Hallmark | 31/33 |
| Apple Design | 30/33 |
| Modern Web Guidance | 29/33 |
| Jakub skills | 29/33 |
| Diagram Design | 29/33 |
| Impeccable | 28/33 |
| UI UX Pro Max | 28/33 |
| Taste | 27/33 |
| No skill | 25/33 |
| Stitch | 三次 dependency-unavailable；無成品分數 |

紀錄的共同條件是原始八筆 queue、fresh agent、host-provided model、相同工具與要求 360 秒目標；目標沒有強制執行。Protocol 保留各次 evaluator control-label 修正，以及 candidate 未改而共同重測的歷史。33/33 是採用其功能工作流的正面證據。視覺比較要使用本次實際成品畫面、逐項理由與明確參考；這張表的數值是原始十一個檢查的結果。當前 upstream 文件的能力也按本次閱讀日期標示。

## 視覺校準與剩餘範圍

我獨立選擇 Day One 對照日誌／內容呈現、Linear 對照 queue／filter、When I Work 對照排班／coverage。三者均檢視官方文件與實際官方影像，**沒有操作其產品**，未推論其保存、鍵盤或失敗行為。

- [Day One 官方](https://dayoneapp.com/) → [所見 timeline 圖](references/dayone-timeline.png)。
- [Linear filters 文件](https://linear.app/docs/filters) → [所見列表圖](references/linear-filter-list.png)。
- [When I Work schedule views](https://help.wheniwork.com/articles/schedule-views-computer/) → [所見 coverage 圖](references/wheniwork-coverage.png)。

本次是獨立 agent 操作審查，沒有真人研究、OS 字級設定測試或九套替代方案的新生成實驗。原始 run 的 claims、此次實際操作與現行 README 能力在以上各節分別標記。沒有讀其他 reviewer verdict，也沒有修改 app／skill 或重寫凍結分數。
