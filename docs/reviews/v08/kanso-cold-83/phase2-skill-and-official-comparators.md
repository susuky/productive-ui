# Phase 2 — Productive UI 與九個官方技能來源的獨立評估

- Reviewer：kanso-cold-83
- Durable task：76e013aac193445480fbbee1f063140e
- 審查日期：2026-12-06 UTC
- Phase 1 已於 15:05:37.975Z 封存；本報告是在封存後閱讀技能與官方來源形成。
- 產品評分維持 **89/100、願意日常使用、未達預先登記的世界級門檻**。完整依據見 [Phase 1 frozen verdict](phase1-frozen-verdict.md) 與 [結構化 verdict](phase1-frozen-verdict.json)。

## 三個直接答案

| 使用者的問題 | 我的判斷 |
|---|---|
| 我會卸載其他全部 UI skills 嗎？ | **不會全部卸載。會把 Productive UI 設為一般產品工作的唯一預設入口，移除重複的常駐指令；另外保留一個獨立批判工具，以及實際工作需要的專科範本。** |
| 沒有設計背景的人，能靠它直接拿到世界級產品嗎？ | **本輪交付未達這個承諾。** 它已能支撐值得日常使用的筆記產品，但這份 exact integrated build 是 89/100，仍有清楚可見的層級、方向感與手機操作成本。世界級門檻不隨後續閱讀而改動。 |
| 它能自主進化產品體驗嗎？ | **具備完整且具體的自主改進方法；本輪交付的自行收尾強度仍需提高。** 主技能已把觀察、選題、修改與重播納入首次交付；產品中尚存的主要摩擦，正好落在它已明寫的規則內。 |

我的採用方式會是：讓 Productive UI 負責理解目標、選擇方向、實作與驗收；需要第二視角時，啟用獨立 critique；需要某種出版圖稿或品牌網站材料時，再載入那一個專科。普通使用者不必在九套相近的設計方法之間自行判斷誰應先執行。

這個答案同時包含兩個實際觀察：產品已經好到我會留下來寫長文；技能仍應替沒有設計背景的人發現並修掉下一節列出的問題，而不是等使用者指出來。

## 產品證據如何影響這個判斷

Phase 1 使用全新帳戶，經原生 UI 建立三個原創筆記本、七篇完整中英筆記，原始正文共 13,767 字元，最長英文正文 7,065 字元。最後保留 13,902 字元。中段修改、鍵盤與手機原生 Undo/Redo、儲存／重載、標題與深層正文搜尋、標籤、移動、內部連結、新帳戶原生 ZIP 匯入均完成。整個瀏覽器關閉後，以離線狀態進行第一個應用程式導覽，七篇全文仍相符；離線編輯、重載與恢復連線後同步也完成。[完整操作與原生資料](../../../../evidence/v08/kanso-cold-83/observations.jsonl)

桌面 1440×900，以及 390×844、320×568、390×480，皆檢查正常字體與真正逐元素 2 倍文字。放大包含 input、select、textarea 的文字與數值 line-height；root 保持 16px，zoom 保持 1，native appearance、field-sizing、min-width 規則保留。量測等待字體 transition 完成，最終字體與 line-height mismatch 均為零。[方法與修正紀錄](../../../../evidence/v08/kanso-cold-83/method-notes.md)

因此，願意日常使用的原因很具體：長文閱讀和編輯可信，資訊能留下來，也能帶走；手機上縮減為單一工作面後，主要任務仍可操作。扣分集中在反覆使用時的額外成本：

- **找筆記前先讀太多框架。** 已有筆記時，overview 重複頁面身分，搜尋、標題／數量、篩選又分占高度；320px、2 倍文字下，第一篇筆記之前約有 260px 的介面。
- **長文中段缺乏當前筆記身分。** 手機固定 header 保留開啟筆記數、同步與選單；離開標題區後，當前標題或筆記本不在固定區域。
- **預覽有機械截字感。** 完整正文沒有消失，但列表摘要在 “moments. O” 等片段結束，長粗體標題與長摘要又讓列高和視覺重量不均。
- **觸控復原需要反覆開選單。** 更多格式內的 Undo/Redo 都成功；每次執行後選單關閉，使連續恢復與比對增加步驟。
- **放大搜尋辨識成本較高。** 查詢結果正確，但窄螢幕 2 倍字下標題與命中文段都被重度截斷，往往需要進入結果才能辨認完整內容。
- **標籤早期操作出現重試。** 已保存失敗嘗試與成功反證；後來獨立的快速 Done 測試也成功，判定維持間歇性操作摩擦，沒有擴大成必然儲存失敗。

具體重現、截圖、嚴重度與分數已固定在 Phase 1。後續修復應另外保存新版本結果。

## Productive UI 已經具備的能力

閱讀主技能、refinement、quality-frontier，以及互動、藝術方向、平台、Apple、Stitch、品牌、圖稿與 live design 路徑後，我認為它的主要優點是**把設計責任交給執行代理，並把品質判斷綁到完整的使用工作**。

### 1. 替沒有設計背景的人承擔決策

主技能把一般 build、improve、polish 請求視為包含設計責任。代理應判讀真正的工作、選擇內容物件、建立有差異的構圖、比較真實尺寸與縮圖，並自行選擇有理由的方向。例行的字級、間距、版型和實作選擇由代理完成。這可以減少使用者為了得到正常產品，還得先學會設計術語的負擔。[主技能快照](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/SKILL.md) · [藝術方向](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--art-direction.md)

### 2. 把自主進化放進首次交付

技能要求新產品或廣泛改善工作在首次交付內完成真實產品操作，挑出最有影響的改善並實作。成熟產品的 refinement 路徑要求重播完整任務，衡量切換、步驟、定位與恢復成本；新能力、精準度、連續性與情緒感受都是可選改進方向。它也要求保留少量決策紀錄，讓後續迭代理解之前做了什麼與為什麼。[Refinement](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--refinement.md) · [Quality frontier](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--quality-frontier.md)

這份方法適合長期演進。真正的驗收單位是「使用者完成工作後變得如何」，例如在兩篇長文之間切換、搜尋一個片段後繼續寫作、離線出門後回來同步。

### 3. 專項能力已有具體入口

讀到專項文件後，我修正了「保留其他技能是因為 Productive UI 缺少那些功能」的初步假設。它已具備：

| 路徑 | 在這個 repo 看到的具體內容 |
|---|---|
| 現代 Web | 直接使用 Modern Web Guidance 的 search、retrieve、明確授權下的 legacy-scan，配合現行 MDN 與支援瀏覽器範圍。 |
| Apple | 官方 HIG／框架 URL 索引、即時讀取、實際 API availability、平台與框架對應、可操作的 review actions。 |
| Stitch | 真實頁面狀態 capture、HTML／圖片／DESIGN.md、MCP v1/v2 實際 schema、canvas 放置與更新、回到原始程式實作及重載。 |
| 品牌材料 | 原創風格 catalog、tokens／CSS／DESIGN.md 產出、資產來源與授權紀錄、實際圖片取得、桌機／手機裁切。 |
| 圖稿 | draw.io、Excalidraw、Mermaid、PlantUML 的來源、原生 consumer、文字與關係保留、幾何檢查、HTML/SVG/PNG 交付；另有原創 HTML/SVG 圖稿映射。 |
| Live design | 實際頁面 picker、CSS alternatives、明確的 source edits、接受後重載、保存資料與真實操作重播。 |
| Design system | 以語意角色和產品行為維持一致性，並有 DTCG／CSS 與 Figma 決策回到既有元件的路徑。 |

來源：[平台](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--platforms.md)、[Apple](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--apple-guidance.md)、[Stitch](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--stitch-workflow.md)、[品牌](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--brand-production.md)、[圖稿](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--diagram-import.md)、[Live design](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--live-design.md)、[Design system](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--design-systems.md)。

我另外執行兩個唯讀路徑：Apple keyboard-layout-guide 的即時讀取取得 HTTP 200、exit 0，回傳 UIKit 官方文章與來源版本資料；ceramics warm shop catalog query 回傳 Clay shelf、三個查詢詞皆匹配、exit 0。原始 stdout/stderr 均保留。[實際執行結果](../../../../evidence/v08/kanso-cold-83/phase2-executable-probes.json)

## 九個官方來源：採用與保留的理由

以下比較依據是 2026-12-06 實際取回的官方 README 與核心技能入口。表格描述文件與程式入口所承諾的工作方法；產品品質分數來自前述 Kanso 盲測。沒有替九個套件虛構生成作品或勝率。

| 官方來源 | 實際讀到的特色 | 我會如何配置 |
|---|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | 以 search→retrieve 對準實際瀏覽器能力，包含支援範圍與採用條件；另有明確範圍的 legacy scan。 | **可移除重複常駐技能指令，保留官方查詢工具。** Productive UI 已直接路由同一來源，普通產品工作不必維護兩套上層方法。 |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | 設計、程式碼與 utilities 的組合；Stitch MCP 是工作介面。stitch-loop 使用 DESIGN.md、SITE.md 與 next-prompt baton 串接頁面，讀到的 loop 把 Chrome visual verification 列為可選。 | **一般螢幕 capture／variants 可由 Productive UI 作入口。** 經常使用 Stitch 專用 React Native、Remotion 或完整服務工作流時，保留官方配方按需查閱。 |
| [Jakub Krehel skills](https://github.com/jakubkrehel/skills) | 介面、字體、動態與可及性分項精修；AFK 會廣泛找證據、提出新能力、在本機分支實作、嘗試推翻自己的變更並留下報告。 | **保留作第二視角或明確的長時間探索。** AFK 的完整自主探索已具體存在；Productive UI 的價值應體現在平常交付中自然完成這些責任。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 公司網站的版型、字體、照片、真實產品視覺、分類後的效果規則，以及瀏覽器 checker／finish gate；核心流程有強烈的整屏 section 語法。 | **大量品牌／行銷網站工作時保留。** 它的材料與既定構圖語法有獨立價值；一般長文編輯器用 Productive UI 的工作物件與連續操作取向更自然。 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 分 Persuade、Operate、Read、Experience；提供 critique、audit、polish、live、generate 與 rendered detector；有 durable product／design context。 | **我會保留的一個獨立批判入口。** 用它挑戰已完成的畫面或比較 live alternatives；日常實作仍由 Productive UI 主導。 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 搜尋式 design-system 產生與產品、風格、字體、互動及 stack 指引；明確區分整體方向、單一 domain 與 stack 查詢。 | **一般產品工作可移出預設載入。** 需要廣泛產業／風格 catalog 探索時再啟用；catalog 範圍是它有用的資產。 |
| [Hallmark](https://github.com/Nutlope/hallmark) | 主題與材料選擇、首屏 signature、rendered sloplint、fresh-context review；既有產品 redesign 有內容／wiring 保留流程。核心流程讓代理在三個候選主題中選擇。 | **與 Taste 擇一保留作品牌製作專科即可。** 它也把真實畫面與冷評審納入交付，因此這些品質做法已是競爭基本要求。 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | 出版型 HTML/SVG、語意模式、視覺類型、品牌 onboarding、layout／connector checks、匯入與 export；有明確的圖稿製作語法。 | **經常製作簡報或文章圖稿時保留。** Productive UI 已有完整圖稿讀取、保真與 delivery 路徑；Diagram Design 的現成出版型範本和強烈編輯風格仍有實用價值。 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | 先讀適用 HIG references，再按可及性、平台慣例、視覺、互動、文案形成框架對應的具體修正；有 improvement mode。 | **一般 web 專案可移出預設載入。** Productive UI 的官方即時來源路徑已可工作；Apple 平台發行前的第二次規範審查可按需用這份專門 reviewer。 |

官方 README、核心 SKILL、實際 HTTP outcome 與取回路徑，均保存在 [官方來源目錄](../../../../evidence/v08/kanso-cold-83/phase2-official-sources/)；詳見 [README manifest](../../../../evidence/v08/kanso-cold-83/phase2-official-sources/manifest.json)、[核心入口 manifest](../../../../evidence/v08/kanso-cold-83/phase2-official-sources/core-skill-manifest.json)、[Taste 正確入口補讀](../../../../evidence/v08/kanso-cold-83/phase2-official-sources/taste-core-followup.json)。

對我自己的普通 app 工作，實際選擇會是 **Productive UI 預設 + Impeccable 按需 critique**。做品牌網站時，再選 Taste 或 Hallmark；做出版圖稿時，再啟用 Diagram Design。其餘來源可以透過 Productive UI 的按需路徑或明確的官方工作配方使用。

## 沒有設計背景的人離世界級還差在哪裡

最重要的差距是**交付停止點**。本輪使用者無須理解 editor history、同步狀態或資料結構，就能得到可信的書寫流程；但要注意「長文中段不知道自己在哪篇」、「找第一篇筆記前先經過多列 header」，仍得有人真的長時間使用後指出。

主技能已要求合併重複 orientation，將次要功能放回既有控制區，讓選取的物件成為 phone detail 的定位，並在真實資料與完整工作狀態下評估。互動章節也明確要求計入完成後回到工作的全部動作，並保留 Undo/Redo。這些要求對應了本輪最重要的扣分。[互動](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--interaction.md) · [藝術方向](../../../../evidence/v08/kanso-cold-83/phase2-local-sources/references--art-direction.md)

因此，下一個最高價值改善是執行既有要求：在交付前打開完整長文、捲到中間、交替改字與 Undo/Redo、搜尋末段短語，再於 320px／短手機／真 2 倍文字下重新完成。看到問題後，由代理自行決定最小而有用的修正。新手提供使用目的與真實內容即可，設計收尾不應轉交給新手判斷。

本輪觀察單位是既有 Kanso 的指定 integrated build。產品中成熟的離線、協作資料與原生 ZIP 能力，其因果歸屬應使用修改前後的程式與相同工作重播判斷。本報告確認它們在這份整合成品裡仍可使用，並以此支持 daily-use yes。

## 下一次自主改進應交付什麼

| 優先工作 | 從這次證據形成的目標 | 新版本驗收 |
|---|---|---|
| 工作中的筆記身分 | 在長文中段仍知道現在編輯哪篇，固定區域保持精簡。 | 同一長標題、同一中段、相同小螢幕與 2 倍文字，截圖能直接辨認目前筆記；不增加獨立說明列。 |
| Overview 空間與節奏 | 第一個可用物件更早出現，標題、數量、搜尋與篩選不重複爭取高度。 | 保留完整七篇資料，在原 viewport 比較首筆位置、可辨識資訊與連續瀏覽；與原生 compact list 比較。 |
| 摘要與搜尋辨識 | 保留自然的語句邊界，讓命中片段足以辨識與決定是否開啟。 | 同一尾段搜尋、完整原文、相同窄螢幕；檢查可見標題／片段與完整筆記的關係。 |
| 觸控 Undo/Redo | 重複恢復與比對的成本下降，動作留在現有編輯控制。 | 原生按鈕操作中段修改→Undo→Redo→繼續輸入，計入每次重新開選單；存後重載全文相符。 |
| 標籤操作摩擦 | 釐清早期快速輸入重試的實際條件。 | 以已保留的失敗操作重播，區分焦點、選取與存後重載結果，保留成功反證。 |

這些改進全部以已封存的真實資料為基準。成功的新版本應在同一使用工作中讓方向感更強、需要的動作更少、手機內容更容易掃讀，同時保留現在已通過的完整儲存、遷移與冷啟動離線能力。新版本應另開結果，83 的分數與門檻維持原樣。

## 證據與清理

- Phase 1 的原始 verdict、分數與七項具體扣分已永久保留。
- 原創完整 corpus、全部 action／observation、正反截圖、native before/after、兩份原生 ZIP 與兩個自己的 native DB 均保留。
- API tree discovery 曾收到 GitHub 403 rate-limit，改由已取得 README 的實際路徑及官方頁面讀取核心文件；原錯誤已存。
- Taste 首次猜測的 skills/design-taste-frontend/SKILL.md 回傳 404；官方頁面顯示正確目錄 skills/taste-skill，補讀成功，兩次結果皆保留。
- 一次 WebCodex 讀檔請求發生 connection timeout；先用 task_get 確認沒有新 job／pending process，再使用同一 request_id 取得結果。
- 瀏覽器 profile-a、profile-b 已刪；browser runner 與兩個自有服務已結束，23283–23286 均無 listener。
- Root disk POSIX 使用率 **76.50%**；完整 native ZIP 各 101,842 bytes。
- 實際 Kanso source／DB／git／部署及 root 19544 均未修改或停止。

[最終清理紀錄](../../../../evidence/v08/kanso-cold-83/final-cleanup.json) · [瀏覽器清理動作](../../../../evidence/v08/kanso-cold-83/browser-cleanup.json) · [來源閱讀範圍](phase2-source-inspection.md)
