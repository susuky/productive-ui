# Productive UI 285：獨立採用評估

## 判斷

**我會把候選 productive-ui 285 作為主要、且唯一安裝的通用 UI/UX 設計 Skill。綜合評分 8.84/10。**

它已在一份沒有設計術語的普通需求下，完成可用的 Cue Desk 演出場館工作台，並自主改善日常工作成本。我會日用這個改進後的工作台。這次完成品為 **8.6/10**，未達預先封存的世界級門檻 9.0；「沒有設計背景的人以普通需求得到世界級成品」在這次實驗的判斷為 **否**。

鞋店產品的 **8.90/10** 已在讀候選 Skill 之前封存，本階段沒有改寫其分數、結果、原始輸入或證據。

## 先凍結的方法與範圍

評估方式見 SKILL-RUBRIC-FROZEN.md，封存後才讀：

docs/reviews/v08/skill-refinement-285/candidate-skill/SKILL.md

實作只使用這個設計 Skill。Webcodex 是遠端工作引擎；Node、原生 Chrome、Playwright CDP 與候選 Skill 內建的文字放大及 rendered audit helper 用於實作與驗證。九個替代來源用於採用比較，沒有安裝或套用另一個設計 Skill。

普通需求為：

> 幫我做一個小型演出場館每天會用的演出工作台。我想記下每一場的時間流程、誰負責、上台前還有哪些事沒完成，現場拿手機就能勾掉完成的工作。每場有很多細節，關掉後要能接著做，也能把資料交給下一班。外觀和操作由妳決定。

整個過程沒有要求使用者選字體、配色、布局、元件或實作方式。完整自訂原始資料在 app source 外保存；所有工作資料變更均經可見原生 UI，沒有 localStorage/IndexedDB state 注入或縮短資料。

## 固定權重的評分

| 面向 | 權重 | 分數 | 實際依據 |
| --- | ---: | ---: | --- |
| 新手負擔與啟動清晰度 | 15% | 9.5 | 一段普通需求足以完成，設計與技術判斷由 agent 負責，沒有使用者設計決策回合。 |
| 第一版與改善版的成品品質 | 30% | 8.4 | 第一可用版本 7.8；改善後 8.6。工作畫面清楚，入口與手機上方框架仍可更精準。 |
| 自主改善的實際任務收益 | 20% | 9.0 | 同資料與 320px 條件下，第一個上台前未完成工作的勾選位置從 y=1704.67 移到 y=555.17；加入真正可讀的完整交班單，修正 no-op 與 filter 後新增工作的可見性。 |
| 工程、可及性與工作連續性 | 20% | 8.7 | 真正 quota 失敗、整個 Chrome 關閉、server 停止、斷線首導航、完整 native transfer 與 transfer 後新工作均有原始證據。首次失敗保留。 |
| 對九個官方方案的採用與路由 | 15% | 9.0 | 通用設計入口及官方平台、Stitch、品牌材料、出版圖引擎等 reference 路由明確，實際案例不需另一個設計 Skill。 |
| **加權總分** | **100%** | **8.84** | 原始加權 8.835，四捨五入至兩位。 |

「唯一 Skill」依凍結規則，指它有核心 app 設計、既有產品改善及常見視覺溝通的可操作路徑，且實際案例不需要第二個設計 Skill。必要的維護中引擎及官方文件仍由其 references 路由。

## 做出什麼

Cue Desk 以時間軸作為主要工作表示：場次、時間、責任人、上台前條件、完整交代與完成勾選在同一項工作內。深色緊湊頁首、訊號黃主要動作、時間欄與細分隔線形成一致語言；完整中文長標題正常換行。

可完成：

- 新增與編輯場次、時間流程、責任人及完整交代。
- 手機直接完成工作，撤回該狀態並保留後來修正的其他欄位。
- 關閉編輯器、重開頁面、關閉整個瀏覽器後接續草稿。
- 在全部、未完成、上台前工作之間切換。
- 下載完整原生 JSON，匯入真正空白的另一個工作區。
- 下載含所有場次、已完成/未完成工作、完整交代、歷史與未儲存修改的 Markdown 交班單。
- 沒有伺服器或網路連線時接續既有工作及新增工作。

起始原始資料是 2 場、11 項工作與 1 份未完成修改。第一版原生結果有 3 場、12 項工作。最後原生結果是 **4 場、15 項工作、1 份未完成修改，12,656 bytes**；完整檔案見 evidence/v08/novice-cold-286/skill-case/final-native-export.json。

## 第一版與自主改善

第一版先完成新增場次、工作、修改、完成、Undo、草稿接續、真正下載等端到端流程，再保存 source 與原生結果。source 在 skill-case/first/；first-work-native.json 保留當時的完整工作。它的首次 no-op 問題也留在這份版本中。

我比較兩種完整資料構圖：固定場次欄＋連續時間軸，以及橫向場次列＋三欄工作卡。兩者都包含原始長內容和常用修改表單。時間軸讓流程順序保持一條可追蹤的線，卡片版在逐項工作時需要來回掃讀；因此選擇時間軸。原始完整圖及後來用原圖做的 360px 縮圖檢視都保留，沒有重畫或修圖。

實際操作外部參照是候選 Skill 指向的 [Vesper 工作範例](https://oil-ui-gallery.vercel.app/works/vesper/live/index.html)：使用 Needs attention 篩選並開啟 Lumina AI 明細。我的工藝基準是比較數值的對齊與選定物件的連續上下文；本案要增加的實用價值是讓每個 cue 的時間、責任與完成動作在一起，並保留草稿與交班工作。

第一版手機進入既有演出時，先讀到三項已完成工作。最先要處理的上台前工作在 y=1704.67。改善版在現有流程工具列加入篩選，同樣輸入、320×720 viewport、頁首位置，點一下「上台前 2」後，該勾選出現在 y=555.17，少了 **1,149.5px 的前置內容**。我沒有把這個幾何差異寫成沒有量測的速度百分比。

交班單是第二項實用改進。它由當前完整資料生成，可直接閱讀，也保留 native JSON 供下一班繼續編輯。原生匯入到空白 profile 後，立即匯出逐欄一致，再新增第四場及一項真正新工作。

## 首次失敗與重跑

| 首次觀察 | 保留證據 | 修正或最後結果 |
| --- | --- | --- |
| 不改場次直接 Save 仍新增歷史；物件欄位插入順序被當成差異。 | 15-first-noop-failure.png、first/ source、first-work-native.json | 用業務欄位值比較；unchanged Save 與 edit-then-revert 的歷史均維持 2→2，draft/Undo 不增加。 |
| 第一版已完成標題對比約 4.18，checkbox 22px。 | first-audit-320.json | 改善文字色與 checkbox；實際 touch label 為 44×44。 |
| 真實 200% root-fixed 文字讓長原檔名造成 126px 頁面 overflow。 | improved-200-fixed-before-wrap-audit.json、30-improved-text200-fixed.png | 完整字串允許換行；保留完整內容，最終兩模式 audit 均無此問題。 |
| root-scaling 模式下 checkbox 被 flex 壓到 20.94px，footer 動作換成兩列。 | improved-200-root-final.json、32 圖 | 保留 checkbox 尺寸並調整 footer 按鈕內距；重跑無相關 finding。 |
| mobile default 缺可見 h1 且標題層級跳階。 | improved-default-audit.json | 調整標題語意；最終 default 與 active 的 axe violations 均為 0。 |
| 「上台前」filter 中新增一般工作後，資料已存但新工作不在當前清單，焦點目標消失。 | 42、43 圖、new-task-filter-failure 事件 | 儲存後若新增/修正項目不符合目前 filter，切回可見完整清單並將焦點落在該工作編輯控制。45 圖保留重跑。 |
| 關閉 Chrome、停止 server 後第一次離線返回用到首次安裝的舊介面快取；第一次修正又在 worker 尚未完成切換時關閉。 | 38、40 圖、sw-first-offline-failure.js、相關 events | 使用明確 release 與更新後資產快取；觀察新 controller，最後真正斷線返回新版介面。fresh transfer profile 另外等待 activated，再關閉重開。 |
| 原初 close helper 斷開 CDP 後送 SIGTERM，最近的 view 與 t7 草稿在一次重開中不一致。 | offline-first-replay-native.json、offline-returned-native.json | 保留失敗；從原生保留資料透過 UI 恢復完整修改，改用 Browser.close 並確認 exit0/port refused。兩次完整正常關閉的逐欄比對一致。 |

這些原始證據沒有被後來的成功圖覆蓋。A/B 凍結來源已交付中立 fresh reviewer 入口，交付時不包含本人的自評或改進原因。

## 實際驗證結果

**完整內容及資料。** 沒有刪短原始筆記。既有資料、後來新增的場次/工作、原始歷史與未完成修改均在原生輸出中。最終新工作有另外保存的完整輸入 transfer-new-work-input.json。

**真正儲存失敗。** 透過可見匯入控制提供完整的大型原生檔案，觸發實際 localStorage quota failure。錯誤訊息出現在匯入對話框，失敗前後的原生工作逐欄一致。原始大型輸入保留為 failed-write-full-input.json。畫面建議「下載資料後再試一次」對解除容量不足的指引仍不夠準確，這是完成品的剩餘問題之一。

**200% 文字。** 使用候選的 text-enlargement helper，分別測 root 固定 16px 與 root 16→32px；所有元素先讀原始字級再放大，沒有 CSS zoom。最終 active 兩模式 complete=true、字級與外觀量測完整、rendered audit 無 findings。保存後新 DOM 的 added/disconnected 狀態曾被明確記錄，之後重建放大量測。

**鍵盤與組字。** 在 200% 編輯中由負責人欄位經 5 個 Tab 到 Save，再 Enter 成功。以 Chrome 原生 composition 輸入「林」後 Enter，編輯對話框仍開啟，內容保留。不是直接注入提交後的 state。

**觸控。** 對實際可見 44×44 label 發送原生 touchStart/touchEnd；未完成數 5→4、上台前 2→1，原項目移出 filter 後焦點在當前 filter 控制。

**畫面與 audit。** Desktop 1440、390、320、390×480 short active，以及最終兩種 200% active 圖均保留。最終 default/active：候選 rendered audit findings=0、獨立 axe violations=0；完整事件中無 pageerror。

**離線。** 自有 HTTP server 確實停止且探測 ECONNREFUSED。新 Chrome 在第一次產品導航之前設 offline；同一頁 bypass service worker 的 no-store uncached fetch 記錄 ERR_INTERNET_DISCONNECTED。真實 navigator.onLine 在本環境回傳 true，沒有覆寫。

**原生交班及後續工作。** 所有下載使用 Browser.setDownloadBehavior，保存 completed.filePath 的真實 bytes，沒有 Download.saveAs。空白 profile 匯入後立即匯出的完整值一致；新增第四場與工作，Browser.close exit0，再停止 server，離線首次導航後完整值再次一致。

## 為何還不是世界級

第一個空白工作區仍用兩塊空白區域重複解釋起點。手機的場次標題、返回、日期、編輯與交代框架佔了較多首屏；任務被篩出後可直接勾選，但開啟前的資訊密度仍能提高。完整交代方便核對，在長流程中也使每個項目偏高。容量錯誤的建議行動還不夠直接。

我認為這是值得日用、清晰且能接續工作的 8.6 分產品。最好的部分是每日操作、完整內容與交班連續性；世界級所需的第一屏構圖與整段工作節奏，仍有可具體指出的差距。

## 九個官方方案與可重跑交付

詳細採用表、直接官方來源及選擇條件見 OFFICIAL-ADOPTION-COMPARISON.md。九個來源均已直接讀取並保留完整 README。

主要交付：

- skill-case/REVIEWER-START.md：不含自評的中立 A/B 入口。
- skill-case/review-source/a/、b/：只讀凍結來源。
- skill-case/first/、improved/：第一可用版與改善版。
- evidence/v08/novice-cold-286/skill-case/original-input.json：完整普通既有工作。
- first-work-native.json、handoff-source-native.json、handoff-roundtrip-native.json、final-native-export.json：實際原生結果。
- complete-handoff.md、final-handoff.md：實際下載的可讀交班單。
- events.jsonl、observations.json、final-audits.json：全部操作、首次失敗與最終量測。
- 01–59 原始 PNG/TXT：真實瀏覽器畫面與完整可見文字。
- SKILL-REPRODUCE.md：中立操作、關閉方法與驗證重跑。

本評分在 fresh reviewer 回傳任何判斷前封存。後續獨立評語應另存，保留此版本與先前鞋店產品結果。
