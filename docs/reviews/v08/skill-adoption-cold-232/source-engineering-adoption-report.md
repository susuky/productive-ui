# Productive UI f1：source 工程／採用審查

**評估版本：susuky/productive-ui main `f1f5592c365a072e3ba34bb1dac43e32e75aaa1a` 的 `skills/productive-ui`。**

## 採用決定

**我願意採用 Productive UI 作為日常預設的設計工程師 Skill：Yes。以 f1 作唯一安裝的 Skill、因此卸載題列九個專案：No。整體評分為 84/100。**

它最有價值的設計，是把產品判斷、視覺選擇、實作與實際使用串成普通需求的預設流程。使用者說「做這個」或「讓它更好」，agent 就要選擇方向、完成主要旅程，再於首次交付前自主做一次有觀察根據的產品改進。這個起點適合沒有設計背景的工程師。[核心工作流](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/SKILL.md)

我會卸載 **Modern Web Guidance、Stitch Skills、Jakub 的日常介面設計 collection**；保留 **Taste、Impeccable、UI UX Pro Max、Hallmark、Diagram Design、Apple Design Skill** 的專項能力。保留原因集中在可重用製作材料、領域設計系統、結構變體預覽、圖型語意計算，以及 f1 已重播確認的 Apple lookup 缺陷。具體判斷見下表與後續逐項說明。

| 專案 | 願意因 f1 卸載 | 決定因素 |
|---|---|---|
| googlechrome/modern-web-guidance | **Yes** | 已接入同一 standalone CLI，可按需取回現行平台知識 |
| google-labs-code/stitch-skills | **Yes** | capture、design context、provider 操作與生成後實作已在 shipping 路由中 |
| jakubkrehel/skills | **Yes** | 日常介面學科與 motion/review/refine 可由統一流程承接，自主選擇更符合目標使用者 |
| Leonxlnx/taste-skill | **No** | 可直接製作的 hero、markup、CSS、motion 等材料仍有實際重用價值 |
| pbakaus/impeccable | **No** | source-aware 結構候選、編譯預覽與接受回寫深度 |
| nextlevelbuilder/ui-ux-pro-max-skill | **No** | 普通領域輸入到多域一致設計系統的可執行產物 |
| Nutlope/hallmark | **No** | 材料從第一眼延伸到 surfaces、controls、selected/error 等狀態的具體 recipe |
| cathrynlavery/diagram-design | **No** | 專門圖型的語意、計算、可見標記與 checker |
| dickwu/apple-design-skill | **No** | Mac Typography 被略過，Menus 窄讀先取兩個子題；兩者已實測 |

本輪先寫判準再讀來源。允許讀取的 README 全文意外包含歷史評分，因此這輪標為 **source 工程／採用審查**；曝光記錄在 `exposure.md`。報告的證據是精確 shipping source、九個官方 repo 與本輪新執行的 probes。f1 分數先行封存在 `f1-adoption-verdict-sealed.md`；Apple 新候選獨立驗收。

## 1. 預先固定的判準與最低門檻

完整原稿在 `criteria-before-source.md`。唯一採用的最低門檻是 **85/100**，並通過四項要求：普通需求可自動啟動；預設有具體視覺選擇與修正；可交付並觀察真實主要旅程；單一安裝的能力與必要工具足以承擔承諾。

| 維度 | 得分／權重 | 形成此分數的具體原因 |
|---|---:|---|
| 產品判斷與自主性 | **18/20** | 主任務、下一個決定、完整結果、重要性與重複頻率構成實際決策順序；首輪交付包含自主改進。問題選擇與產品效益主要仍由當次 agent 推導 |
| 視覺判斷與第一眼吸引力 | **17/20** | 兩個真實構圖、同內容與視窗、正常尺寸與縮圖比較、外部參照、active state 與修正表都進入流程；可直接拿來製作的完整材料較薄 |
| 完整互動與可用性 | **14/15** | 選取、草稿、儲存、回復、長內容、手機、鍵盤與兩種文字放大有具體操作要求；本輪完成獨立工具 fixture，產品級旅程另需普通任務重播 |
| 實作與成品質量 | **13/15** | 真實渲染與 axe 接合、native import 保留語意、版本化官方路由有價值；Apple merge/filter/ranking 有已確認缺陷 |
| 可重用能力 | **10/15** | tokens、material、capture、audit、import 與 source helper 可使用；領域聯合生成、完成態材料和結構 preview 仍由當次 agent 大量組裝 |
| 執行、觀察與必要工具 | **8/10** | 十項首輪 probes 可執行，破損／修正畫面能得到有意義不同結果；完整任務需按框架與服務組裝工具環境 |
| 普通使用者工作流成本 | **4/5** | 使用者不需選模式或命令，局部修正可縮小範圍；廣泛任務的必讀 context 與工具路由較大 |
| **合計** | **84/100** | 按固定權重評估 f1 |

四項要求的本輪狀態如下：

| 要求 | 狀態 | 依據與影響 |
|---|---|---|
| A 普通需求自動啟動 | **通過 source 審查** | description 與 core 明定普通 build/improve/polish，agent 自己選進入點與設計方向 |
| B 具體視覺選擇、產品判斷與修正 | **通過 source 審查** | 雙構圖、真實內容、active state、repair table、自主產品 pass 皆為預設 |
| C 普通產品成品與實際旅程 | **本輪未完成產品級驗收** | 已操作獨立渲染 fixture 與 CLI；本輪沒有產生新產品的首屏／完整旅程。重播需求已寫好，供新 context 執行 |
| D 單一安裝與工具能力 | **常見 Web 工作符合；九項專長覆蓋未達門檻** | Python/Node/Playwright/axe 與外部服務路徑清楚；材料、聯合生成、結構預覽與圖型計算的重用差距見逐項證據 |

這些結果讓日常預設採用有充分理由；唯一 Skill 的採用門檻在 f1 尚未達到。

## 2. 普通使用者實際得到的流程

以「幫我做社區維修的收件頁面，志工能看待處理工作並接手」為例，f1 指示 agent 先讀實際專案、資料、現有畫面與工具；把需求轉成使用者目標、下一個決定、第一個動作、完成結果與要保留的工作。對既有產品，先做其主要任務，再找摩擦。對新產品，直接推導合理受眾與第一條旅程。[入口與 brief](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/SKILL.md)

接著 agent 要替收件物件決定構圖、字體、材料和密度。廣泛工作先讀 art direction 與 typography；把相同維修案件放進兩種真正不同的構圖，在相同視窗比較，選出目的、識別性與下一步最清楚的方向。它明列 operational workspace、reading、creation、monitoring 等不同工作形態，因此以密集工作內容作為視覺主角是合法的強方向。[Art direction](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/art-direction.md)、[Typography](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/typography.md)

選定方向後，做一條完整旅程：看待辦→開啟案件→接手→更新→重開看結果。草稿、長標題、失敗、selected state 與手機版要在這條旅程中成立。核心還要求首次交付前自行找出一項有後果的重複工作或需要記憶的資訊，實作一個改善，再用同一資料比較。這是最值得保留的產品判斷：它把「主動改進」排進第一次交付的工作，而非等使用者追問。[Build one complete slice／Evolve within the delivery](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/SKILL.md)、[Refinement](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/refinement.md)

完成後以真實控制操作、刷新或重開、鍵盤、窄版及放大字級重播；Web 預設做 rendered audit 和 axe，並另做第一印象及實際畫面參照比較。使用者應收到可工作的 preview、完成的任務、具體改進與實際驗收結果。[Accessibility](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/accessibility.md)、[Measurement](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/measure.md)、[Quality frontier](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/quality-frontier.md)

這套工作流對非設計師的主要好處，是決策成本留在 agent。它也保留成熟產品已建立的識別性、selection、draft、reading position，避免每次「更好」都重設風格。其產品判斷品質高於只給風格禁令、尺寸表或審美名詞的做法。

## 3. 工具真的產出了什麼

首輪 runner 為 `run-source-probes.py`，使用 `git show` 從精確 f1 抽出明確 shipping 檔案，再執行獨立資料與畫面。原始輸出均在 `evidence/v08/skill-adoption-cold-232/runtime/`。測試過程沒有使用既有產品。

| probe | 實際觀察 | 實務意義 |
|---|---|---|
| `coffee beans tasting notes mobile` | 唯一候選 field-notes，只命中 notes；其餘四詞 unmatched | 工具能誠實指出缺詞，對咖啡、品飲與行動使用的適配仍由 agent 推導 |
| `community repair intake volunteer` | cobalt-civic，四個詞全命中 | 已知工作內容有可直接選用的候選 |
| `pediatric orthodontics appointments reassurance` | results=[]，四詞 unmatched | 普通新領域輸入未得到設計候選 |
| React Native 0.88 路由 | 回傳官方 versions 與 accessibility 閱讀步驟 | 版本導向有用；後續仍需讀取該版本真正的規則 |
| field-notes materialize | 產出 tokens JSON、CSS、brand.css、material.svg、DESIGN.md、ATTRIBUTION.json | 材料可以實際寫入專案；其主要內容是 primitives |
| Flutter widgets 即時原文 | HTTP 200，53,945 字元 Markdown；Flutter／WidgetKit 邊界 | 官方即時閱讀與 framework route 實際可用 |
| Tauri/Mac menus，limit 1 | 第一項 context-menus | 主題排序會影響有限閱讀預算 |
| 自寫 draw.io import | 兩節點、一關係的 ID、座標、source_text 保留 | 原圖讀取具體可用 |
| 破損 rendered fixture | exit 2；control-name、target-size、axe button-name、axe label | 量測與獨立 axe engine 能發現刻意置入的缺陷 |
| 修正後相同 fixture | exit 0；findings=[]；axe 14 passes、0 violations、0 incomplete | 同一畫面修正有可重現驗收結果 |

品牌材料輸出的 `brand.css` 包含材料背景、display/body 字體、action/focus 與 rule 等基礎。header、卡片、selection、hero crop、完整 content composition 和互動材料需要 agent 把它們組成產品。這個產物邊界直接影響「卸載現成材料 Skill」的成本。[materialize 實作](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/design-catalog.py)

自動稽核的價值也很明確：可指認與修正控制項名稱、點擊範圍、可及性等具體問題。首屏是否令人想用、整個產品的閱讀節奏是否成立，f1 交由實際看圖與外部參照選擇；本輪沒有把 audit 通過計入已觀察的第一眼優勝。

### Apple 額外三個 probes

`run-lookup-edge-probes.py` 確認：

- `typography --platform Mac --framework Tauri`：exit 2、空結果。
- `--id typography --platform Mac --framework Tauri`：exit 2、空結果。
- shipping reference 展示的 `menus --framework Tauri --limit 2`：Context menus、Dock menus。

原因是 focused typography 限 ios/ipados；合併時先用所有 focused id 去重，通用 Typography 被略過，Mac filter 再移除 focused entry。Menus 的主題與子題詞項分數相同時，字母順序把子題排到前面。[lookup／merge source](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/apple-guidance.py)、[focused data](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/data/apple-guidance.json)、[shipping 命令](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/apple-guidance.md)

Apple 的現行 [Typography 原文](https://developer.apple.com/design/human-interface-guidelines/typography.md) 確有 macOS 小節。它列明 Mac 系統字體與平台文字行為，因此這是可定位的路由缺陷。詳見 `f1-lookup-findings-sealed.md`。

## 4. 九個官方專案：逐項決定與改判條件

### 4.1 Modern Web Guidance — Yes

官方 Skill 的核心操作是先針對瀏覽器能力 search，再 retrieve 指定 guide，讀其 Baseline／相容性條件，最後對照 source 與實際行為。Navigation drawer 的內容具體到 scroll-snap、drawer/dialog/popover 的選擇與支援範圍。[官方入口](https://github.com/googlechrome/modern-web-guidance/blob/583b65a74d801452949eee62242c1e432b804b1e/skills/modern-web-guidance/SKILL.md)、[navigation drawer guide](https://github.com/googlechrome/modern-web-guidance/blob/583b65a74d801452949eee62242c1e432b804b1e/skills/modern-web-guidance/guides/ui-components/navigation-drawer.md)

f1 的 platforms.md 已明列同一 standalone CLI 的 `search`、`retrieve` 與 `legacy-scan`。使用者卸載這個 Skill 後，agent 仍可透過原 CLI 取得現行專項知識；兼容性問題與 legacy 改造會明確觸發該路由。原專案要求每項 Web 工作先查，f1 採有平台決策時按需查，對一般產品迭代成本更合適。[現行 Web guidance 路由](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/platforms.md)

**會改變我決定的具體情況：** 在普通「這個選單手機不好用」任務中，f1 選用了需要該 guide 檢查的瀏覽器能力，卻持續跳過平台路由，造成支援瀏覽器失效。應以該任務的實際 runtime 比對決定，而非增補條文數。本輪判斷依官方 source 接合，未另執行 CLI 線上下載。

### 4.2 Stitch Skills — Yes

官方核心包括生成與編輯、code-to-design、design system 操作，以及帶下一頁 baton 的 stitch-loop。它需要實際 Stitch 服務與 MCP 操作，輸出設計後還要落實到產品。[Generate design](https://github.com/google-labs-code/stitch-skills/blob/7a82e1be1659aa5c1f3d99fdb5b4b34f4664e71a/plugins/stitch-design/skills/generate-design/SKILL.md)、[Code to design](https://github.com/google-labs-code/stitch-skills/blob/7a82e1be1659aa5c1f3d99fdb5b4b34f4664e71a/plugins/stitch-design/skills/code-to-design/SKILL.md)、[Stitch loop](https://github.com/google-labs-code/stitch-skills/blob/7a82e1be1659aa5c1f3d99fdb5b4b34f4664e71a/plugins/stitch-utilities/skills/stitch-loop/SKILL.md)

f1 明列 provider v1/v2 分支、目前畫面的 capture 與 assets、DESIGN.md、canvas 插入與更新、生成候選比較、source 重建，以及 React Native／Remotion 的實際輸出路由。capture 的處理包含 computed styles、目前表單值、canvas、pseudo 與本地資產資料；這使既有產品進設計畫布的路徑具體。[Stitch workflow](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/stitch-workflow.md)、[capture 實作](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/capture-design.mjs)、[screen outputs](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/screen-outputs.md)

卸載的是 Skill 包；Stitch 的服務連線與帳號仍是同一工具依賴。**改判條件：** 對一個現有頁面 capture→畫布調整→source 更新→重開，若 f1 遺失目前表單／資產或產生重複 canvas screen，保留專項工具的價值會增加。本輪以實作與官方操作契約比較，沒有使用實際 Stitch 帳號執行寫入。

### 4.3 Jakub Skills — Yes

其七個主題將 motion、type、color、layout、writing、accessibility 和 UI craft 組成 ranked review；motion 提供具體時間、移動、shared layout、drag 等 recipe。額外 state-machine／break／variant 可以建立暫存場景、同頁變體與資料狀態工作台。[Better interface](https://github.com/jakubkrehel/skills/blob/102958398bc713f27ac352d84c0d3efce0544e95/skills/better-interface/SKILL.md)、[Better motion](https://github.com/jakubkrehel/skills/blob/102958398bc713f27ac352d84c0d3efce0544e95/skills/better-motion/SKILL.md)、[State machine](https://github.com/jakubkrehel/skills/blob/102958398bc713f27ac352d84c0d3efce0544e95/skills/state-machine/SKILL.md)、[Variants](https://github.com/jakubkrehel/skills/blob/102958398bc713f27ac352d84c0d3efce0544e95/skills/variant/SKILL.md)

f1 已把主要學科與作用明確的 motion recipes 放入日常實作，而且要求 agent 自己選出較好的構圖、實作改善，再測鄰接狀態。對沒有設計背景的使用者，我偏好這個統一入口。Jakub 的變體工作流在預設下由使用者選方向；f1 的普通自主工作由 agent 承擔決策。[Motion](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/motion.md)、[Review](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/review.md)、[Refinement](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/refinement.md)

我仍承認暫存 state switcher、單頁 hostile scenarios、Figma 精確對齊是好操作；f1 的 agent 要按實際元件建立這些場景。**改判條件：** 實際普通迭代反覆漏掉 source 已存在的權限／loading／mixed states，或 motion 的打斷、focus、layout settle 表現較差。此時應加回相應專項工作台，而非把七個學科重新全部安裝。這一項 Yes 是對題設的日常設計工程師角色作判斷。

### 4.4 Taste Skill — No

Taste 的可重用價值在 production kit：starter markup、完整 system CSS、hero 選擇程式、motion layer 等確實在官方 source 中。motion 實作有 hero entrance、tab indicator、number animation、loop pause 與 reduced-motion 分支；hero dealer 依網站類型、已有媒材和使用歷史選擇合適骨架。[starter](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/assets/starter.html)、[system CSS](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/assets/system.css)、[hero dealer](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/assets/layout/deal.mjs)、[motion 實作](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/assets/motion/motion.js)

f1 可以指導 agent 自製優秀網站；本輪 materialize 產物提供 primitives，完整製作材料由 agent 再組裝。保留 Taste 的理由是我已擁有可直接修改、再次套用內容的製作資產。其固定 section 節奏、強制某些特效與色彩偏好也會限制產品判斷，所以我會把 Productive UI 留作日常預設，Taste 用在需要那些材料的製作任務。[shipping 規則](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/SKILL.md)、[f1 kit 輸出](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/design-catalog.py)

**普通重播需求：** 「做一個陶藝工作室網站，能看作品、選課並保存報名草稿，手機好用，有窯房和手作質感。」**最小輸出：** 內容完整的首屏、可保存選課區、可重用圖片裁切／type／selection／動效材料，換第二門課仍成立。**f1 證據分類：** kit 輸出已實測；整個陶室產品的品質與製作成本為 source 推論。**改判條件：** 這個小任務產出可以再次套用的材料與完整旅程，通過手機、reduced motion、重開草稿；不要求新增風格目錄數。

### 4.5 Impeccable — No

最有決定性的差距是結構變體的操作。官方 live-wrap 會查找選取元素的 source；Svelte 路徑調用專案 compiler，建立 AST／prop contract、真正的 component variants，並在接受時恢復原表達式、整理 CSS 與回寫。這些都有可讀的 Rust 實作。[Live 工作流](https://github.com/pbakaus/impeccable/blob/83b397e2b80126693c406253c856544ce2a81eee/skill/reference/live.md)、[source resolution](https://github.com/pbakaus/impeccable/blob/83b397e2b80126693c406253c856544ce2a81eee/crates/live/src/live_wrap.rs)、[component scaffold／accept](https://github.com/pbakaus/impeccable/blob/83b397e2b80126693c406253c856544ce2a81eee/crates/live/src/svelte_component.rs)

f1 的 live picker 用 CSS variants，source bridge 接受 agent 已映射好的 literal `before/after` 編輯；遇到結構變更，reference 明確要求先各自 build/render source variants。這是小而明確的 helper，操作成本與具備結構候選引擎的工具有差距。[f1 live route](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/live-design.md)、[source bridge](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/live-source.mjs)

**普通重播需求：** 「把這個訂單清單的緊湊一列與摘要加詳情兩種做法放在目前頁面給我比較；選中後留下來，搜尋、選中訂單、未填完備註都保留。」**最小輸出：** 在帶 each/if 的既有 Svelte 元件中切換真正結構候選，Accept 回寫，再重開並進行第二輪。**證據分類：** 靜態 source 比較，兩個完整產品場景均未在本輪執行。**改判條件：** 形成可再用的選取→結構預覽→接受回寫路徑，跑通這個小例子；支援一個實際框架即可形成有意義進展。

### 4.6 UI UX Pro Max — No

官方 design_system.py 串接多個設計域與規則約束，從產品分類帶入 layout、color、typography 等選擇，處理 app shell、字體 script、暗亮傾向與輸出持續使用的系統。core.py 的檢索與生成程式構成實際可呼叫能力。[design system 生成實作](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/ad81b313fe9708039bde40a286605540bab736e9/src/ui-ux-pro-max/scripts/design_system.py)、[多域檢索](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/ad81b313fe9708039bde40a286605540bab736e9/src/ui-ux-pro-max/scripts/core.py)、[shipping 指令](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/ad81b313fe9708039bde40a286605540bab736e9/src/ui-ux-pro-max/templates/base/skill-content.md)

f1 搜尋在已知「社區維修」需求可精確命中，咖啡只匹配 notes，兒童矯正預約回傳空候選。它的品牌 kit 可以輸出 token，但整個領域中的 type、layout、status semantics、motion 與 stack 要靠當次 agent 再聯合推導。我保留競品的理由是這種小型可執行設計系統生產能力，與 catalog 風格數無關。[搜尋與 materialize](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/design-catalog.py)、[實際欄位](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/data/design-catalog.json)

**普通重播需求：** 「做兒童牙科櫃台預約畫面，一眼看今天誰快到、哪位醫師能加預約，能改期，中日文姓名放得下，安心而且資訊密集。」**最小輸出：** 用兩醫師六預約形成 coherent app layout、CJK type、語意狀態、空檔與 selected/error 設計，保存到可重用 design-system 檔，再套到醫師空檔區。**證據分類：** 搜尋實測＋聯合生成的 source 比較；完整診所任務未執行。**改判條件：** 相同普通輸入能產生這組互相一致、可渲染且可持續使用的產物。既有資料加上清楚的 agent 決策也可達標。

### 4.7 Hallmark — No

f1 已支援 Hallmark 公開 Commons 照片 metadata 的檢索、來源與 attribution；這部分整合值得肯定。保留 Hallmark 的原因在其主題材料：以 Dusk 為例，surface、type、glass／well、兩種 signal 的職責、selected records、controls 與 CSS 都能直接落到成品。[f1 的照片路由](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/brand-production.md)、[Dusk 實作 recipe](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/references/themes/dusk.md)

f1 brand.css 輸出基本 primitives 後，這些材料關係仍要每次自行構成。Hallmark 讓人先看真實候選，再把材料與頁面結構結合，還有持續到完整頁面的檢查；代價是其 intake 和既定審美流程較重。對普通工程師，我會使用 Productive UI 自主決定整體工作，保留 Hallmark 的完成態材料作製作能力。[shipping 工作流](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/SKILL.md)、[f1 材料輸出](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/design-catalog.py)

**普通重播需求：** 「做每日對帳工具，打開就知道已對上的金額和待處理項目，點一筆看原因並確認，安靜有質感，晚上舒服。」**最小輸出：** 同一材料貫穿總覽、selected row、pending、focus、hover、確認與撤回；換入長備註與負值仍成立。**證據分類：** f1 materialize 已實測；對帳成品為 source 推論。**改判條件：** 一套可再次使用的材料，配合兩個真實構圖與完整工作狀態重播即可，不以照片或主題數作門檻。

### 4.8 Diagram Design — No

f1 的原圖讀取和保持 native data 很有價值；本輪 draw.io 的 IDs、geometry、完整 source_text 實測成立。它也有通用圖型選擇、可及性與 editorial geometry。[圖型路由](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/diagrams.md)、[native 原圖工作流](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/diagram-import.md)、[import 實作](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/read-diagram.py)

專門圖型則包含額外的語意與計算。例如官方 Schedule network 明定 finish-to-start DAG、ES/EF/LS/LF/total float、所有相同長度的 critical branches，checker 用 Decimal 計算並核對可見標記。這是圖表完成品質的實際程序。[排程圖文法](https://github.com/cathrynlavery/diagram-design/blob/1bb5245b95b6c61cc66e616e13005cb8ded7ad36/skills/diagram-design/references/type-schedule-network.md)、[CPM 與可見結果 checker](https://github.com/cathrynlavery/diagram-design/blob/1bb5245b95b6c61cc66e616e13005cb8ded7ad36/scripts/verify-schedule-network.py)

**普通重播需求：** 「把專案排程整理給客戶，保留工期與依賴，讓人看出哪些延誤影響完工，兩條同樣關鍵的路徑都標出，留下可編輯圖與圖片。」**最小輸入：** A=2；A 後 B=3/C=3/E=2；三者後 D=1。**最小輸出：** 完工 6、兩條關鍵路徑 A-B-D/A-C-D、E float 1；把 E 改成 3 會出現第三條關鍵分支。**證據分類：** native import 已實測，五活動專項成品為 source 推論。**改判條件：** 原圖保留、正確計算、可見標記與一次 native 編輯都通過；無需追平圖型數。

### 4.9 Apple Design Skill — No，且有已驗收候選

官方 Apple Skill 以 HIG topic corpus、platform lenses、跨平台慣例與具名 audit 流程工作。f1 的 live official Markdown、focused review actions、framework routes 是更容易維護現行來源的方向；Flutter widgets 的即時讀取已通過。[官方 Apple Skill](https://github.com/dickwu/apple-design-skill/blob/f3379aca87f2c25ce934a121aefc7c1d2e8b0cdb/SKILL.md)、[f1 Apple workflow](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/apple-guidance.md)

f1 現在的兩個 lookup 問題會直接切掉普通 Mac 文字排版的入口，以及讓有限閱讀的 Menus 任務先讀子題，因此這一列是明確 No。**普通重播需求：** 「這個 Tauri Mac app 文字不太像原生，選單也順一下，依目前 Apple 指引檢查，保留兩個視窗的工作內容。」**最小輸出：** Typography macOS 段落、Menus 主題優先、Tauri native boundary 與 focused-window replay。

最小候選只改 `apple-guidance.py` 的適用性去重與 exact-topic 排序，沿用現有三份資料。九個 baseline/candidate 重播全部通過：

- Mac Typography query 與 stable id 都從空結果改為正確官方主題。
- Menus 前兩項改為 Menus、Context menus。
- iPhone focused Dynamic Type 內容原樣保留。
- UIKit keyboard API 在錯誤平台／框架仍排除。
- Context menus、The menu bar 精確查詢維持正確。

**候選修正採用：Yes。** 整合成新的 shipping 版本後，我願把這項 Apple lookup 覆蓋改判 Yes。f1 的原始分數與 Apple No 按封存結果保留。完整候選、patch、runner、原始結果與驗收在 `apple-candidate-handoff.md` 及 `evidence/v08/skill-adoption-cold-232/candidate/`。

## 5. 必要工具與單一安裝的實際成本

| 工作 | 實際需要 | 判斷 |
|---|---|---|
| 一般介面設計與實作 | 能讀寫 source 的 agent、專案正常 build/preview、可觀察瀏覽器 | 屬設計工程師工作環境核心；source 指示 early setup |
| Catalog、Apple lookup、基本原圖讀取 | Python 3；Apple live article／圖片取得另需網路 | 本輪 Python probes 可執行 |
| Web audit／capture／picker | Node、Playwright 與 Chromium；獨立可及性稽核另需 @axe-core/playwright | f1 有 standalone CLI 與使用現有 authenticated page 的路徑；本輪 Chrome/axe 渲染通過 |
| 現行 Web platform 知識 | Modern Web Guidance standalone CLI；原專案 quickstart 的 Node 22 與網路 | 可在 Productive UI 中按需使用；不需保留其 Skill 安裝 |
| Stitch | 可用的 Stitch 服務／MCP／帳號與 provider schema | f1 與官方 Skill 都依賴此服務 |
| 複雜 native diagram／影片／原生平台 | 該格式或框架的 parser/compiler/runtime、真正裝置或模擬器 | 隨任務載入，具體輸出需用其實際 runtime 操作 |
| 照片與原創影像 | 既有授權資產、來源檢索下載；合適時使用 image-generation 工具 | f1 有來源與本地下載路徑，agent 仍要看實際媒材選構圖 |

來源：[audit 依賴與 authenticated state](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/accessibility.md)、[CLI runtime resolution](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/audit-page.mjs)、[native parser 路由](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/diagram-import.md)、[影片與 Native 輸出](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/screen-outputs.md)、[Modern Web Guidance quickstart](https://github.com/googlechrome/modern-web-guidance/blob/583b65a74d801452949eee62242c1e432b804b1e/README.md)。

這些依賴有清楚的用途。主要成本發生在 agent 的第一次環境準備與多個 source 路由之間。Productive UI 已把必要角色整合進一個入口；要讓唯一安裝的體驗更有把握，最有效的後續工作是完成六個可重播任務中的小產物與工具鏈，而不是繼續擴充專長名稱。

## 6. 下一輪最有決定力的驗收

六個完整普通 prompt、固定資料、最小輸出、實測／推論分類與改判條件已封存在：

- `adoption-gap-replay-briefs.md`
- `adoption-gap-source-map.md`

其中 Apple 已完成最小修正與九案驗收。其餘五項的產品級測試應記錄實際工作產物：陶室的第二份內容重用、訂單的第二輪結構接受、預約畫面的相鄰區域套用、對帳各狀態材料、排程工期變更。這些操作會直接回答「卸載競品後要付出多少重建成本」。

對第一眼吸引力，最有決定力的是全新 context 用普通需求產生的實際首屏與 active state，再請沒有讀過實作診斷的人選擇更想使用的版本。source 審查已確認 f1 把這件事放進預設工作；下一輪記錄結果即可判斷這個設計意圖能多穩定地轉成成品。

## 7. 來源閱讀與封存清單

九個官方 repo 均以精確 commit 讀取，沒有把動態首頁宣傳或既有評分當採用證據。

| 官方 repo | 固定 commit |
|---|---|
| googlechrome/modern-web-guidance | `583b65a74d801452949eee62242c1e432b804b1e` |
| google-labs-code/stitch-skills | `7a82e1be1659aa5c1f3d99fdb5b4b34f4664e71a` |
| jakubkrehel/skills | `102958398bc713f27ac352d84c0d3efce0544e95` |
| Leonxlnx/taste-skill | `952435f63acece7d2fcb4b4d3c1786c1c43603e0` |
| pbakaus/impeccable | `83b397e2b80126693c406253c856544ce2a81eee` |
| nextlevelbuilder/ui-ux-pro-max-skill | `ad81b313fe9708039bde40a286605540bab736e9` |
| Nutlope/hallmark | `04977e15f3dfd6ee4b74c887dac3eb52665d6c92` |
| cathrynlavery/diagram-design | `1bb5245b95b6c61cc66e616e13005cb8ded7ad36` |
| dickwu/apple-design-skill | `f3379aca87f2c25ce934a121aefc7c1d2e8b0cdb` |

已封存 **82 筆 GitHub source**：目標 41 筆（含 README 安裝／入口必要摘錄），競品 41 筆。核心入口與主要決策 chapters 逐段閱讀；較大的程式以決定性函式和資料結構定位，例如 materialize、Apple merge/lookup、UI UX Pro Max generate、Impeccable scaffold/accept、Diagram CPM calculate。原始完整檔案或已取用摘錄保留於 evidence。Apple Typography 現行官方原文另存。

| 封存檔 | 內容 |
|---|---|
| `source-bundle.json` | 初始 71 筆原始 GitHub source |
| `additional-official-source.json` | Jakub state-machine、break、variant、build-design |
| `production-source-evidence.json` | Taste CSS/HTML/dealer/motion、Impeccable Rust source、Diagram CPM checker |
| `apple-typography-primary-source.json` | 本輪 Apple 官方頁查讀 |
| `runtime/` | f1 原始 argv、returncode、stdout、stderr、資料與渲染 fixtures |
| `candidate/` | Apple 候選完整檔、source.patch、獨立九案對照原始結果 |

上述 evidence 的共同根目錄為 `evidence/v08/skill-adoption-cold-232/`。所有報告與 runners 的共同根目錄為 `docs/reviews/v08/skill-adoption-cold-232/`。

來源讀取與候選驗收已完成，沒有剩餘工具 blocker。本輪沒有改寫 canonical shipping source，也沒有修改任何既有產品。這份 source 工程採用結論以 **84/100、日常預設 Yes、全部九項卸載 No** 封存。
