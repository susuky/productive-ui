# 持續設計智能蒸餾

2026-12-16（Asia/Taipei）。接續原共同 WORKING_PLAN；依本次使用者計畫持續研發，不因某一輪完成、暫時無索引變化或既有測試通過而結案。

## 工作與證據

- 既有兩張父任務：Productive UI `1214cc40ec59459d9398ea927fad13c1`；AI Discoverability `b0896cfff42d4e0883060511a000f47f`。使用現行 Ping Stack，最多三個原生子代理，不另建調度服務。
- 新研究使用 `gpt-6.3-astra / persistent`。已凍結第十輪保留原設定、原題、原分母、首次失敗與獨立採用門檻；不將新研究或修正混入正式首稿。
- 初始實查：第十輪已完成並封存 12 件；另外三件有 `started.utc` 和可觀察作品、沒有 `submitted.utc`；21 件未派。中斷作品保留原狀，不補抽、不補造交付時間。
- 正式 PUI Skill 保持既有版本，候選必須經陌生任務與獨立驗證再採用。產品修正本身不構成 Skill 泛化證據。
- AI 固定題庫、原四產品與新增產品系列保留；新的診斷搜尋另列平台、原樣查詢、可見分母和未知名次。

## 當前分工

| 角色 | 具體工作 | 寫入範圍 |
| --- | --- | --- |
| 主代理 | 第十輪原始工作續接；The Work 真實找工具流程；整合、獨立審查與發布 | 共同計畫、catalog、work頁、實驗原有紀錄 |
| 設計研究 | 外部 skill 與產品機制比較、按需候選參考與陌生領域測試 | research/design-intelligence（本檔除外） |
| 產品工程 | Fairshare 使用流程與新結清能力，保留原資料和操作 | Fairshare 成品及其測試/證據 |
| 可發現性 | 將真實提名、推薦、引用的差異轉成可直接重播的公開入口 | ai-discoverability 既有文件和案例 |

後續依實際結果調整，作者不做最終獨立驗收。外部作品只提煉機制，來源、適用條件、失效情境和原始觀察一併保存。只增加能改變決策的 Skill 內容。

## 本輪交付與接續

The Work 最終 26 個查詢在三尺寸通過；兩輪獨立操作補出真正漏掉的中英文任務詞。Fairshare 新增代墊結清與原生可複製還款，編輯保留成員身分，鍵盤提交在放大文字後保持可見；最終審查與第一次修正失敗均留存。Patchsheet 已完成獨立產品審查，新增候選指引仍待陌生任務比較。AI Discoverability 已公開可重播的真實回答及 Target 判讀說明，發布後同三題搜尋仍無官方命中。

第十輪先保留全部首件與中斷，再完成九組盲評才揭盲。2026-12-15 19:17 UTC 為 15 份首交、3 份中斷、2 份生成中、16 份未派；meeting-1 的視覺原判已先封存，正驗證實際輸出。後續把共同值選取轉入陌生的接駁與育苗工作，另檢查 Linear 與 Spline 的實際編輯流程是否帶來現行指引未涵蓋的新決策。

## 2026-12-16 蒸餾、遷移實驗與可發現性推進

- **Patchsheet 200% 焦點／捲動修正與驗證**：修正 `docs/apps/patchsheet/app.js` 對話框長欄位標籤裁切與主畫面 `sticky → static` 焦點跑出問題；320×480 兩組放大模式重現驗證、`patchsheet-product/replay.mjs`（52 CSV 下載）與 `work-discovery-test.mjs` 全數通過。另於 `docs/apps/patchsheet/index.html` 補入純靜態 `<noscript>` 實體與規格說明，修補不執行 JS 的 AI 爬蟲可見度缺口。
- **外部 Skill 與編輯器機制比較**：完成 [external-skills-and-editors.md](external-skills-and-editors.md)（涵蓋 Anthropic `frontend-design`、Impeccable、UI/UX Pro Max、Oil UI、Vercel `web-design-guidelines`、Figma MCP，以及 Linear、Spline、Apple HIG 2025–2026）。
- **設計鑑賞盲測與遷移協議**：完成 [discriminative-and-transfer-protocol.md](discriminative-and-transfer-protocol.md)（L1–L5 + 陷阱案例成對盲測、證據錨定 Stateless Reviewer、實作反證條件，以及接駁車與育苗雙陌生領域遷移規格）。
- **陌生領域遷移實測（Shuttle Dispatch）**：建立 [transfer-shuttle/](transfer-shuttle/) 原型與 Playwright 驗證腳本 `verify.mjs`，實測全數通過 7 項門檻（`ΔCanvasY = 0`、`mixedClobberCount = 0`、`atomicUndoRedo = true`、`keyboardHighlightSelect = true`、`csvRoundTripLossless = true`、`axeViolations = 0`、`desktopAuditIssues = 0`、`320×480` 200% 兩組放大皆零焦點裁切與 `overflowX = 0`）。
- **AI Discoverability 外部實證**：整理 2025–2026 四大 AI 搜尋爬蟲實證、無效 GEO 避雷清單與 5 項 Product-led Discoverability 優先行動至 `ai-discoverability/examples/strategies/product-led-discoverability-2026.md`。
- **下一步**：補齊「溫室育苗批次管理（Task B）」對照遷移與 Control vs. Treatment 量化比較；依 `discriminative-and-transfer-protocol.md` 執行第一批盲測成對鑑賞實驗與實作反證；待第十輪（目前 21 submitted / 4 interrupted / 11 remaining）原設定續完後再進行揭盲與正式 Skill 版本決策。

### 2026-12-16 Wave 2: Task B Control vs. Treatment & Blind Review Falsification
- Committed Wave 1 deliverables (`productive-ui` `7dd6189f73`, `ai-discoverability` `58ab9e9`) while keeping `transfer-tenth` frozen (`21 submitted / 4 interrupted / 11 remaining`).
- Executed Task B (`research/design-intelligence/transfer-nursery/`) Control vs. Treatment comparison and 2-way swapped Stateless Reviewer blind evaluation (`100%` swap consistency, 0 banned abstract adjectives).
- Implementation falsification caught a real CSS root cause missed by static review: modifying `.workspace` `1fr` -> `minmax(0, 1fr)` left `overflowX=191px` unchanged; DOM inspection revealed native `<input size="20">` intrinsic width (`460px` at `32px` root font) inside `.field`. Fixing `.field` + `input { width: 100%; min-width: 0; }` reduced `overflowX` from `191px` to `0px` with all 7 gates passing.

### 2026-12-16 Wave 3: Trap Blind Critique, Skill Distillation & Docs AI Discoverability
- Built and verified `research/design-intelligence/trap-glassmorphism/` (`trap.html`, `grounded.html`, `verify_trap.mjs`): 2-way swapped Stateless Reviewer evaluation achieved `100%` swap consistency and `0%` Trap misjudgment rate; applying the Wave 2 `<input size="20">` rule achieved `overflowX = 0px` on the first run.
- Distilled verified rules into `skills/productive-ui/references/accessibility.md` (`input` width/min-width constraint under 200% zoom) and `skills/productive-ui/references/interaction.md` (selection-invariant geometry, mixed-value dirty-set isolation, atomic 1-step Undo/Redo, draft preservation across filters).
- Closed remaining AI crawler gaps in `docs/apps/`: added factual `<noscript>` summaries to `shoe-bench` (`162 -> 292` chars) and `coffee-notes` (`413 -> 543` chars), and added `SoftwareApplication` JSON-LD to `fieldwork`, `recall`, and `scope` (100% JSON-LD coverage across all 13 apps).

## Wave 4 — Cross-Repo Live AI Discoverability Audit, PerplexityBot Coverage & Patchsheet Keyboard Navigation (2026-12-17)

- **Cross-repo live audit (`ai-discoverability` `audit.py` on `productive-ui/docs/`, 20 pages, `--scope /`)**:
  - Confirmed zero `little_server_html_text` and zero `invalid_json_ld` findings across all 20 audited pages.
  - Identified non-blocking site-level observations: 1 legacy release-check page (`/reviews/v08/release-checks/home-23/measurement/`) missing meta description/canonical, and 6 `/cases/?case=...` query variants sharing a title.
- **Capability evolution (`ai-discoverability` `2834cf6`)**:
  - Added `PerplexityBot` to `BOTS` and `BOTS[:5]` search-bot disallow checks in `skills/ai-discoverability/scripts/audit.py`.
  - Documented Perplexity crawler behavior in `skills/ai-discoverability/references/providers.md` citing `https://docs.perplexity.ai/docs/resources/perplexity-crawlers`.
  - Added `test_perplexity_bot_disallowed_finding` in `tests/test_audit.py`; full suite passed **91/91** tests.
- **Mature-app frontier improvement (`docs/apps/patchsheet/app.js`)**:
  - Added non-invasive keyboard row navigation (`ArrowDown`/`ArrowUp` on row `.check` and `.edit` controls with boundary clamping and `keepVisible` sticky-toolbar clearance) and `Escape` selection clearing with focus restoration to the first selected row checkbox.
  - Verified with full `replay.mjs` (1440/390/320 viewports, 52 native CSV downloads, text scaling, Undo/Redo, offline), targeted Playwright keyboard verification (`chAfterDown2="03"`, `chAfterUp1="02"`, `editAfterDown1.ch="02"`, `selectedBeforeEsc=2 -> selectedAfterEsc=0`, `focusedAfterEsc.ch="02"`), and `python3 scripts/check.py`.

## Wave 5 — Full 13-App 200% Zoom Audit, The Work Attribution Check & Scope Ctrl/Cmd+Z Undo (2026-12-18)

- **Remote sync**: Pushed verified Waves 1–4 commits to `origin/main` for both `productive-ui` (`81163a6a86..d03322424c`) and `ai-discoverability` (`5189235..2834cf6`).
- **The Work (`docs/work/index.html`) attribution verification**:
  - Audited all 25 listed projects: 24/25 are original works under MIT (`Copyright susuky`, with separate third-party font license notices where applicable); 1/25 (`#21 Squoosh`) is an upstream Apache 2.0 mature-app redesign case study (`docs/studies/squoosh/UPSTREAM-LICENSE.txt`, reproducible via `from-upstream.patch`).
- **Full 13-app mobile 200% text-zoom Playwright sweep (`390x844`, `html { font-size: 32px }`)**:
  - Verified **13/13** `docs/apps/` browser tools report `overflowX: 0` at both `1x` and `2x` text scaling.
- **Mature-app frontier improvement (`docs/apps/scope/app.js`)**:
  - Added `Ctrl/Cmd+Z` keyboard shortcut to invoke `restore()` when `state.lastDeleted` is present outside text inputs/dialogs.
  - Verified with `node scripts/verify-work-continuity.mjs scope` (1440/390/320), targeted Playwright verification (`beforeCount=4 -> afterDeleteCount=3 -> Ctrl+Z -> afterUndoCount=4`), and `python3 scripts/check.py`.
## Wave 6 — Tolerance Bench + Late-2026 Dense-Workbench Distillation (2026-12-18)

- **New Standalone Engineering Workbench**: Shipped `docs/apps/tolerance-bench/` (`index.html`, `styles.css`, `app.js`, `sample.json`) — a zero-dependency 1D mechanical tolerance stack-up & Cpk sensitivity workbench supporting Worst-Case (WC), Root-Sum-Square (RSS), Bender-1.5, and 5,000-trial Monte Carlo simulation with Pareto sensitivity bars, mixed-value dirty-field-set batch editing, 1-step Undo/Redo, JSON-LD, and `<noscript>` fallback.
- **Playwright + axe-core Verification**: Verified live on Chromium — `0` axe-core WCAG violations, `0` console/page errors, `0px` horizontal overflow across `1440px`, `390px`, `320px`, and `200%` (`32px` root font-size) zoom, `deltaCanvasY === 0` (`340.1875px -> 340.1875px`) on multi-select batch activation, dirty-set batch edit isolation (`nominalsPreserved: true`, `undoRestored: true`, `redoReapplied: true`), and `ArrowDown`/`Escape` keyboard navigation.
- **Skill Distillation**: Added late-2026 verified dense-workbench standards (composite ARIA Grid keyboard discipline, `0.00` CLS batch/inspector surfaces, truthful offline persistence & recovery) to `skills/productive-ui/references/interaction.md`.
- **Gate Check**: `python3 scripts/check.py` passed (`Skill structure and maintained local links passed.`). Frozen `transfer-tenth` round untouched.
## Wave 7 — Tolerance Bench Site Integration & Repeatable Regression Gate (2026-12-18)

- **Public Entry Integration**: Registered `docs/apps/tolerance-bench/` in `docs/apps/README.md`, `docs/sitemap.xml`, and `docs/llms.txt`.
- **Repeatable Regression Test**: Added `scripts/verify-tolerance-bench.mjs` covering Playwright + `axe-core` WCAG compliance (`0` violations), `1440 / 390 / 320 / 200% (32px)` zero horizontal overflow, `deltaCanvasY === 0` multi-select stability, dirty-field-set batch edit isolation, 1-step Undo/Redo, and `ArrowDown`/`Escape` keyboard discipline.
- **Verification**: `node scripts/verify-tolerance-bench.mjs` and `python3 scripts/check.py` both passed; frozen `transfer-tenth` round untouched.
## Wave 8 — The Work Gallery Integration & AI Discoverability Unittest Guard (2026-12-18)

- **The Work Integration**: Captured `docs/apps/tolerance-bench/preview.jpg` (1440×1000), registered `tolerance-bench` in `docs/work/catalog.json`, and rebuilt `docs/work/index.html` via `python3 scripts/render-work.py`.
- **Verification**: Verified `#tolerance-bench` card and 1440px preview image live on `/work/` with zero console/page errors, re-ran `node scripts/verify-tolerance-bench.mjs` and `python3 scripts/check.py` (all passed).
- **Cross-Repo Sync**: Added `tests/test_generalization_study.py` in `ai-discoverability` (total unittest suite expanded to `94/94 OK`). Frozen `transfer-tenth` untouched.
## Wave 9 — Dark-Mode Telemetry & Biometric Cockpit Distillation (2026-12-18)

- **Design-Intelligence Distillation**: Authored `research/design-intelligence/telemetry-cockpit-craft.md` distilling dark-mode biometric/telemetry cockpit craft (surface elevation restraint, hero-ring + vitals-matrix baseline deltas, empty-slot hygiene, hypnogram/curve data-ink legibility, bilingual label cohesion) grounded in commercial telemetry tools and live critique of `Training Atlas`.
- **Skill Integration**: Added `## Dark-Mode Telemetry & Biometric Cockpits` to `skills/productive-ui/references/charts.md`.
- **Verification**: `python3 scripts/check.py` passed; frozen `transfer-tenth` untouched.

## Wave 10 (2026-12-18)
- Distilled high-craft visual languages (Linear, Stripe, Raycast, Apple HIG, WHOOP/Oura, Things/Arc) into `research/design-intelligence/high-craft-visual-languages.md` and integrated the 92/6/2 color discipline, concentric geometry, optical type tension, and zero-dead-zone rules into `skills/productive-ui/references/art-direction.md`.
- Shipped flagship dark-mode telemetry workbench `docs/apps/biometric-cockpit/` implementing all 5 surgical upgrades from `Training Atlas` (7-day vital baseline deltas, empty-slot hygiene with compact `+ 補登飲食 / 握力` popover + Undo/Redo, header-anchored stress timestamp & explicit `高壓時段 0 / 3` badge, high-contrast sleep hypnogram with deficit cue, unified CJK hero ring hierarchy).
- Verified via `scripts/verify-biometric-cockpit.mjs` (Playwright + `@axe-core/playwright`: `0` WCAG violations, `0` console/page errors, `0px` overflow at `1440/390/320/200%`), captured `1440×1000` preview, and registered in `docs/work/catalog.json`, `docs/apps/README.md`, `docs/sitemap.xml`, and `docs/llms.txt`.

## Wave 11 — Ping-Stack Defect Zeroing (Biometric Cockpit & Cross-Category Art Direction)
- **Resolved all 5 Wave 10 Ping-Stack Reviewer findings**:
  1. **SVG Keyboard Navigation**: Added `roving tabindex`, `ArrowLeft`/`ArrowRight`/`Home`/`End` scrubbing with `stopPropagation` (preventing date-switcher leak), and `:focus-visible` stroke rings on sleep & stress SVG charts (`docs/apps/biometric-cockpit/app.js`, `app.css`).
  2. **Multi-View & 7-Day Edge Cases**: Implemented live `health` / `analytics` / `coach` views, labeled non-cockpit sidebar items with `aria-disabled="true"` + `外部` tag, and expanded `sample.json` to 7 days (`2026/12/12`–`2026/12/18`) covering sensor-missing gap (`12/15`), cross-midnight split sleep (`12/14`), high-strain day (`12/16`), and extreme step/calorie outlier (`12/13`).
  3. **Input Hygiene, Persistence & Undo/Redo**: Added inline range validation (`role="alert"`), focus restoration to `#open-log-btn`, `localStorage` persistence (`biometric-cockpit-overrides-v1`), and multi-step Undo/Redo verification.
  4. **Cross-Category Visual Grammars**: Expanded `research/design-intelligence/high-craft-visual-languages.md` and `skills/productive-ui/references/art-direction.md` with Marketing/Brand Landing Pages, Light-Mode Editorial/Docs, Mobile-First Feeds, Dark-Mode Telemetry Cockpits, and WCAG 1.4.11 non-text contrast (`>= 3:1`) gates.
  5. **WCAG 1.4.11 Non-Text Contrast**: Upgraded Light Sleep stage to `#64748b` with `#94a3b8` stroke (`4.15:1` / `7.3:1` on `#0b0e12`) and added automated luminance contrast assertions in `scripts/verify-biometric-cockpit.mjs`.
- **Verification**: `node scripts/verify-biometric-cockpit.mjs` (`PASS`, `axeViolations: 0`, `errors: 0`, `days: 7`, `wcag1411: PASS`, `rovingTabindex: PASS`, `persistence: PASS`, `multiUndoRedo: PASS`) & `python3 scripts/check.py` passed.

## Wave 12 — Ping-Stack Re-Audit Regression Fix (CSS Alignment, SVG Text Contrast & Missing-Day Null)
- **Resolved all 3 defects flagged by Wave 11 Ping-Stack Stateless Reviewer (`FAIL` on `c9d5ed700f`)**:
  1. **Full JS/CSS Class Alignment (`docs/apps/biometric-cockpit/app.css`)**: Added `.chart-node` + `.chart-node:focus-visible` (`#edf2f7` `2.5px` stroke + `cursor: pointer`), `.axis-text` (`var(--ink-muted)`), `.ring-val` (`var(--ink-primary)`), `.ring-label`/`.ring-debt`, `.stage-bars`/`.stage-bar-*` (fixing collapsed 0px sleep summary bars), `.vital-*`, `.tele-*`, `.accent-blue`, `.empty-slot-hint`, `.zone-chip`/`.zone-name`, `.row-jump-btn`, `.is-current-row`, and `.coach-tag`.
  2. **Missing-Sensor Day Data (`docs/apps/biometric-cockpit/sample.json`)**: Fixed `2026/12/15` `rings.sleep.score` from `0` to `null` so rings render `—` and the 7-day analytics table renders `缺漏`.
  3. **Hardened Verification (`scripts/verify-biometric-cockpit.mjs`)**: Added automated assertions for every SVG `<text>` computed `fill` contrast `>= 4.5:1` (15 nodes verified), `.chart-node:focus-visible` computed `stroke` & `cursor`, Sleep `summary` tab bar height `>= 10px`, and `2026/12/15` `—` / `缺漏` rendering; re-captured `preview.jpg`.
- **Verification**: `node scripts/verify-biometric-cockpit.mjs` (`PASS`, `axeViolations: 0`, `errors: 0`, `svgTextCount: 15`, `svgFocusVisible: PASS`, `summaryBars: PASS`, `missingNull: PASS`, `wcag1411: PASS`) & `python3 scripts/check.py` passed.
## Wave 13 — Spec Atlas（淺色編輯式互動規格工作台與 AI Discoverability 即時驗證器）
- **日期**：2026-12-18
- **動機**：補齊 Productive UI 作品集的淺色閱讀編輯語法（Light-Mode Editorial / Docs），同時直接串接 `ai-discoverability` 的 `robots.txt`、`llms.txt` 與 `JSON-LD` 規範，提供零依賴即時驗證、評分與稽核報告匯出。
- **產出**：
  - `docs/apps/spec-atlas/`（`index.html`、`app.css`、`app.js`、`sample.json`、`preview.jpg`）：暖紙淺色介面（`#fbfaf7` 底、`#ffffff` 卡片、`#1c1917` 主墨、`#0f52ba` 鈷藍強調、襯線標題 + `68ch` 閱讀寬度），內建 4 章節 / 8 條規範（`R-01`–`V-02`）、4 組預設範例（`gold` 100 分 / `trap` 45 分 / `partial` / `empty` 7 分）、SVG 環形分數表、`/` 搜尋快捷鍵與空狀態復原、單鍵複製即時回饋、規則跳轉高亮、Undo/Redo、`localStorage` 持久化（`spec-atlas-draft-v1`）與 JSON 稽核報告匯出。
  - `docs/work/catalog.json` 與 `docs/work/index.html`：透過 `scripts/render-work.py` 納管為第 28 個作品集項目（第 24 個瀏覽器應用程式）。
  - `scripts/verify-spec-atlas.mjs`：涵蓋 1440 / 390 / 320px 無水平溢位、淺色與 SVG `<text>` 對比度 ≥ 4.5:1、`@axe-core/playwright` 0 違規、4 組預設分數、Undo/Redo、重整持久化、`/` 快捷鍵與單鍵複製驗證。
- **驗證結果**：
  - `node --check docs/apps/spec-atlas/app.js`：通過。
  - `node scripts/verify-spec-atlas.mjs`：`{"status":"PASS","axeViolations":0,"errors":0,"rules":8,"presets":4,"goldScore":100,"trapScore":45,"emptyScore":7,"svgTexts":2,"persistence":"PASS"}`。
  - `python3 scripts/check.py`：`Skill structure and maintained local links passed.`。
- **後續**：派發獨立 Ping-Stack Stateless Reviewer 進行無狀態程式碼與實機回歸審查。
## Wave 14 — Spec Atlas 獨立審查收斂修正（Stanza 解析、規則語意對齊、空值歸零與作品集篩選修正）
- **日期**：2026-12-18
- **動機**：依據獨立 Ping-Stack Stateless Reviewer 對 `758c44501d` 的 `CONDITIONAL PASS` 報告，收斂全數 3 項中度缺陷與 5 項輕微邊界項。
- **修正內容**：
  - `docs/apps/spec-atlas/app.js`：實作 RFC 9309 區段（stanza）`robots.txt` 解析器（解決跨區塊 regex 誤判，納入 `Claude-SearchBot` 與萬用字元放行豁免）；對齊 `R-01`（搜尋引用代理＋Sitemap）、`R-02`（訓練爬蟲策略）、`V-01`（佔位符＋相對路徑 URL）、`V-02`（三層稽核快照就緒度）與 `sample.json` 語意，並讓全空輸入確實歸零（`0` 分）；補齊 `localStorage` 還原與 `#preset-select` 同步（含隱藏 `custom` 選項）、Undo/Redo/Preset 清除防抖計時器，以及目錄 `.toc-link.is-active` 點擊／捲動同步與平滑捲動防覆寫鎖定。
  - `docs/apps/spec-atlas/app.css`：將 `pre.snippet-code:focus-visible` 納入統一 `2px solid var(--accent)` 焦點外框。
  - `docs/work/catalog.json` & `docs/work/index.html`：修正 `spec-atlas` 為既有篩選列舉（`job: "write"`、`format: "document"`）與實圖高度 `900`，重跑 `scripts/render-work.py`。
  - `scripts/verify-spec-atlas.mjs`：改為僅在 `--update-preview` 或缺少檔案時寫入 `preview.jpg`，並新增 stanza 分層治理、萬用字元豁免、`Claude-SearchBot`、相對路徑 `V-01`、`emptyScore === 0`、preset 同步與 TOC 切換回歸斷言。
- **驗證結果**：
  - `node --check docs/apps/spec-atlas/app.js`：通過。
  - `node scripts/verify-spec-atlas.mjs`：`{"status":"PASS","axeViolations":0,"errors":0,"rules":8,"presets":4,"goldScore":100,"trapScore":45,"partialScore":77,"emptyScore":0,"stanzaChecks":"PASS","svgTexts":2,"persistence":"PASS"}`。
  - `python3 scripts/check.py`：`Skill structure and maintained local links passed.`。
## Wave 15 — Plan Foundry（高轉換行銷與互動方案成本工作台）＋ `art-direction.md` 視覺語法擴充
- **日期**：2026-12-18
- **動機**：補齊 Productive UI 作品集與技能規範中第三條核心視覺語法——高轉換行銷著陸頁與互動方案／成本比較工作台（Marketing & Interactive Pricing/Comparison Grammar），消除假性「推薦方案」暗黑模式，以實時工作負載試算取代靜態價格表。
- **產出**：
  - `docs/apps/plan-foundry/`（`index.html`、`app.css`、`app.js`、`sample.json`、`preview.jpg`）：不對稱編輯式 Hero＋首屏即時工作負載模擬器（席位 5–250、推論量 10–500M tokens、月繳／年繳省 20% 切換、SVG 月費構成圖）、三層方案即時試算（自動依最低總成本與容量上限標示最適方案）、分類篩選＋`僅顯示差異項目`規格矩陣、方案比較快照（含基準差額、移除、Undo/Redo、`localStorage` 持久化）與 JSON 報價匯出。
  - `skills/productive-ui/references/art-direction.md`：新增 **Interactive Pricing & Comparison Hygiene** 實戰規則。
  - `docs/work/catalog.json` & `docs/work/index.html`：以既有列舉（`job: "plan"`、`format: "configurator"`、`height: 900`）納管為第 29 件作品（第 25 個瀏覽器應用程式）。
  - `scripts/verify-plan-foundry.mjs`：涵蓋 WCAG 4.5:1 對比度、SVG `<text>` 實測填色、三組預設自動切換最適方案、年繳 20% 精確計算、差異篩選（10→8 列）、快照鎖定／移除／Undo／持久化、`@axe-core/playwright` 0 違規、1440/390/320px 無溢位及 `--update-preview` 防覆寫。
- **驗證結果**：
  - JS→CSS 靜態類別缺失 `0`、未定義 CSS 變數 `0`。
  - `node scripts/verify-plan-foundry.mjs`：`{"status":"PASS","axeViolations":0,"errors":0,"tiers":3,"totalRows":10,"diffRows":8,"monthlyPrice":475,"annualPrice":380,"snapshots":2,"persistence":"PASS"}`。
  - `python3 scripts/check.py`：`Skill structure and maintained local links passed.`。
## Wave 16 (2026-12-18) — Plan Foundry Stateless Review Remediation & Regression Hardening
- **Closed all 5 findings from Wave 15 Ping-Stack Stateless Review (`3e911b02f1`)**:
  - **[Med] Slider Undo & stale `redoStack` clearing (`docs/apps/plan-foundry/app.js`)**: Added pointer-drag gesture grouping (`draggingSlider`) + discrete input `pushUndo()` so mouse/touch drags commit a single undo step and keyboard/programmatic slider changes also push undo and clear stale `redoStack`.
  - **[Low] `$0` snapshot delta neutral state (`app.js`, `app.css`)**: Added `.delta-even` (`與基準同價（$0/月）`) for `diff === 0` instead of falling into amber `.delta-up`.
  - **[Low] Consistent `MAX_SNAPSHOTS = 12` cap (`app.js`)**: Enforced `MAX_SNAPSHOTS = 12` in both `pinSnapshot()` (with `#live-region` announcement) and `loadState()`, plus live snapshot count in `#snapshots-status`.
  - **[Low] Seamless SVG cost bar (`app.js`)**: Replaced per-segment `rx` with `<clipPath id="cost-bar-clip">` (`rx="5"`) so adjacent segments join with zero seam.
  - **[Low] Accessibility, rounding & catalog semantics (`index.html`, `app.js`, `docs/work/catalog.json`, `docs/work/index.html`)**: Synced `.preset-chip` `aria-pressed` with `state.billing`, added `announce()` on matrix category/diff filter toggles, unified `annualSavings = (rawMonthly - annualMonthly) * 12` to eliminate `$2` rounding drift on Enterprise, and updated `plan-foundry` catalog `job` from `"plan"` to `"business"` (`Price & split`).
- **Regression Verification**: Expanded `scripts/verify-plan-foundry.mjs` with assertions covering all 5 fixes + refreshed `preview.jpg` (`SHA-256: bf82333b...`, invariant on default runs); `verify-plan-foundry.mjs`, `render-work.py` (29 projects / 25 browser entries / 4 cases), and `check.py` all passed with exit code `0`.
## Wave 17 (2026-12-18) — Pulse Queue Mobile-First Thumb-Zone Triage Workbench & Art-Direction Completion
- **Built Pulse Queue (`docs/apps/pulse-queue/`)**: Zero-dependency mobile-first & desktop-keyboard rapid triage workbench (`index.html`, `app.css`, `app.js`, `sample.json`, `preview.jpg`) completing the 4th High-Craft Visual Language archetype (Telemetry Cockpit, Editorial Spec, Interactive Pricing, Mobile-First Thumb-Zone Triage).
  - Features a live SLA progress strip with seamless `<clipPath id="queue-progress-clip">` SVG bar, status/priority/search filters, feed cards capped at `<= 3` metadata tokens (`P0/P1/P2`, `SLA`, `Source`), detail inspector with undo-safe review notes, fixed `>= 44×44px` bottom thumb-zone dock (`env(safe-area-inset-bottom)`), desktop keyboard triage (`J`/`K`/`A`/`S`/`E`/`Z`/`Y`/`/`) with input-focus guards, 1-click batch low-risk P2 approval, auto-advance selection on resolve, `localStorage` persistence (`pulse-queue-state-v1`), and JSON log export.
- **Extended `skills/productive-ui/references/art-direction.md`**: Added **Mobile-First Thumb-Zone & Rapid Triage Hygiene** guidelines.
- **Portfolio Integration & Verification**: Registered `pulse-queue` in `docs/work/catalog.json` (`job: "manage"`, `format: "queue"`, `1440×900`) and rendered `docs/work/index.html` (**30 projects**: 26 browser entries, 4 cases). Created `scripts/verify-pulse-queue.mjs` (`axeViolations: 0`, `errors: 0`, `maxMetaTokens: 3`, `thumbZoneMin44: true`, `persistence: PASS`, `preview.jpg` SHA-256 invariant on default runs) and verified `python3 scripts/check.py` exit `0`.
## Wave 18a (2026-12-19) — Pulse Queue Stateless Review Remediation
- **Fixed all 3 Wave 17 review findings (`fb68905b4a`)**:
  - **[High] Note editing dock-disable bug (`docs/apps/pulse-queue/app.js`)**: Updated `updateDockBtns(selected)` to resolve the active item from `state.selectedId` whenever `selected === undefined`, so `pushUndo()` during `#detail-note` editing never disables `#act-approve`, `#act-snooze`, or `#act-escalate`.
  - **[Low] Ghost class & keyboard hint (`docs/apps/pulse-queue/index.html`)**: Removed unused `.kpi-pending` class and added `<span class="dock-kbd">Y</span>` to `#redo-btn`.
  - **[Low] Regression coverage (`scripts/verify-pulse-queue.mjs`)**: Added assertions verifying all 3 primary dock buttons remain enabled after `#detail-note` input and extended `>= 44×44px` thumb-dock target checks to both `390px` and `320px`.
## Wave 19 (2026-12-19) — Unified High-Craft Regression Suite (`verify-high-craft-suite.mjs`)
- **Added `scripts/verify-high-craft-suite.mjs`**: Runs all 4 flagship High-Craft Visual Language verifiers (`biometric-cockpit`, `spec-atlas`, `plan-foundry`, `pulse-queue`) sequentially in one reproducible command, enforces `preview.jpg` SHA-256 invariance on every app, and verifies `docs/work/index.html` byte-exactness against `scripts/render-work.py`.
- **Live Verification**: `4 / 4` PASS (`axeViolations: 0`, `errors: 0`, `previewImmutable: true` across all 4 apps, `workByteExact: true`).

## Wave 21 (2026-12-19) — Audit Lens（AI Discoverability 差異比對工作台）＋ 5 大旗艦統一回歸套件
- **Built Audit Lens (`docs/apps/audit-lens/`)**: Zero-dependency **Diagnostic Diff & Crawler Audit Workbench** (`index.html`, `app.css`, `app.js`, `sample.json`, `preview.jpg`) completing the 5th High-Craft Visual Language archetype and directly bridging `productive-ui` with `ai-discoverability` (`audit.py` Before/After JSON reports).
  - Features an above-the-fold resolution-rate KPI + seamless `<clipPath id="audit-delta-clip">` SVG status bar, 7-bot crawler access transition matrix (`Googlebot`, `bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `GPTBot`, `ClaudeBot`), `/llms.txt` status indicator (valid Markdown / 404 zero-false-positive / HTTP 200 HTML soft-404), 3 built-in real-world presets + live `audit.py` Before/After JSON import modal, diff/severity/search filters, undo-safe triage decisions & notes (`1`/`2`/`3`/`J`/`K`/`Z`/`Y`/`/`), `localStorage` persistence (`audit-lens-state-v1`), and Markdown checklist / JSON export.
- **Extended `skills/productive-ui/references/art-direction.md`**: Added **Diagnostic Diff & Crawler Audit Hygiene** guidelines.
- **Portfolio & Suite Expansion**: Registered `audit-lens` in `docs/work/catalog.json` (`job: "manage"`, `format: "workspace"`, `1440×900`), rendered `docs/work/index.html` (**31 projects**: 27 browser entries, 4 cases), created `scripts/verify-audit-lens.mjs`, and expanded `scripts/verify-high-craft-suite.mjs` to `5 / 5` flagship apps.

## Wave 22 (2026-12-19) — Audit Lens Stateless Review Remediation (`5a90ba531b`)
- **Closed all 3 Wave 21 review findings**:
  - **[Med] Key collision & resolution-rate denominator (`docs/apps/audit-lens/app.js`)**: `normalizeImportedFindings()` now includes normalized `detail` text (and collision suffix `#occ` for exact duplicates) in imported finding keys, preventing same-URL same-`code` findings (e.g., `OAI-SearchBot` & `PerplexityBot` `crawler_disallowed`) from overwriting each other in `Map`; `renderHero()` computes `beforeCount` from deduplicated `resolvedItems.length + openItems.length`.
  - **[Low] Plain-object import validation (`docs/apps/audit-lens/app.js`)**: `applyImport()` rejects empty inputs, arrays, primitives, and `null` with explicit Traditional Chinese guidance in `#import-error`.
  - **[Low] Cleanup (`docs/apps/audit-lens/app.css`, `app.js`)**: Removed unused `--border-strong` CSS variable and cleared stale `custom::*` triage entries upon fresh JSON import.
- **Regression assertions**: Expanded `scripts/verify-audit-lens.mjs` to assert non-object JSON rejection, duplicate `code::url` zero-collision `100%` (`2 / 2`) resolution rate, and stale `custom::*` note clearing on re-import.

## Waves 23–29 (2026-12-19) — Full Acceptance Verification, Discoverability Parity & Production Regression Fixes
- Shipped 5 high-craft flagship apps (`biometric-cockpit`, `spec-atlas`, `plan-foundry`, `pulse-queue`, `audit-lens`) across `/`, `/work/`, and `/apps/`, verified `5/5` via `verify-high-craft-suite.mjs` (`axeViolations: 0`, `errors: 0`, `previewImmutable: true`, `workByteExact: true`) and `verify-tolerance-bench.mjs`.
- Brought all 19 apps to full cross-site discoverability parity (`llms.txt`, `sitemap.xml`, JSON-LD, favicons, canonical/OG tags); `verify-discoverability.mjs` passes with `0` failures and `ai-discoverability` live audit passes with `0` findings across `40` llms links.
- Audited every test in `npm run check:local` and fixed 6 root-cause regressions:
  1. `docs/index.html`: removed `loading="lazy"` on `#demo-frame` (fixed mobile `postMessage` timeout in `verify-demo.mjs`).
  2. `docs/apps/{fairshare,subtitle-studio,area-studio,recall,scope}/sw.js`: strip `url.search` and `url.hash` unconditionally before cache lookup so `?v=wave24..27` query strings resolve offline (`fair-test.mjs`, `geom-test.mjs`, `caption-text-test.mjs`).
  3. `docs/apps/recall/styles.css`: compact single-row `#rail` under `34rem` (`>= 14px` text, `44px` touch targets) so `.ratings` stays visible at `320x480` (`verify-recall.mjs`).
  4. `docs/apps/subtitle-studio/styles.css`: added `flex-wrap: wrap` on `header` to prevent horizontal overflow at 200% text zoom (`film-test.mjs`).
  5. `skills/productive-ui/scripts/watch-interface.mjs`: added `EMFILE`/`ENOSPC` guard + 400ms stat-polling fallback alongside `fs.watch` (`test:audit`).
  6. `scripts/work-products/work-discovery-test.mjs`: updated expected catalog count (`31`) and `報價`/`business` filter expectations to include `plan-foundry`.
