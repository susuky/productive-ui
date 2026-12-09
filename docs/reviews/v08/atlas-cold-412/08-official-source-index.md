# Official source and inspection index — Atlas cold 412

評估日期：2026-12-09。  
Skill 評分與判決封存：[07-skill-assessment-sealed.md](07-skill-assessment-sealed.md)。  
原產品判決：[03-product-verdict-sealed.md](03-product-verdict-sealed.md)。

## 本次證據層次

| 層次 | 本人完成的工作 | 用途 |
| --- | --- | --- |
| 408 產品操作 | 完整 input、真實新增/編輯、冷離線返回、空白接收端完整 transfer、接續與 native export；完整記錄見 04 | 已封存的產品 88.5 與日用/世界級判決 |
| Productive UI 405 | 文件讀取：入口與以下全部 28 份 reference；Skill scripts 未另外執行 | 指令品質 91.3 與採用建議 |
| 九個官方 repo | 官方 README、相關原始 Skill 與 CLI contract 的文件對照 | 能力路線與採用情境比較 |
| 新的安裝 / novice build / 上游 Skill build | 本階段執行次數 0 | 沒有新建置成功或競品勝率資料 |
| 414 作者資料 | 未讀取 | 保持本階段獨立 |

原入口完整路徑：/home/nvidia/ping/productive-ui/skills/productive-ui/SKILL.md。  
[SKILL.md](../../../../skills/productive-ui/SKILL.md) 為 109 行，具有直接普通需求入口及按需 reference 路由。

## Productive UI 文件

以下皆為實際讀過的文件，不以目錄名稱推斷內容。工具傳輸曾使 brand-production / live-design 的一個合併輸出超出 context；沿原 read jobs 逐一完整讀回後才納入評估。frontend-engineering 的尾段亦另行補讀，沒有將截斷輸出當成完整內容。

| Reference | 本次判讀重點 |
| --- | --- |
| [accessibility](../../../../skills/productive-ui/references/accessibility.md) | 實際任務、鍵盤、對比、target、兩種文字放大、rendered audit 與 axe |
| [apple-guidance](../../../../skills/productive-ui/references/apple-guidance.md) | 官方 topic/API 查詢、當前文章、來源快取、native/framework 邊界 |
| [art-direction](../../../../skills/productive-ui/references/art-direction.md) | 主物件、不同構圖、實際素材與 active state |
| [brand-production](../../../../skills/productive-ui/references/brand-production.md) | 原創材料目錄、Hallmark/Commons、intent、production kit、完整 journey |
| [charts](../../../../skills/productive-ui/references/charts.md) | 計量語意、比較問題、missing/zero、相同 scope 與可讀數值 |
| [color](../../../../skills/productive-ui/references/color.md) | 語意色、選取/hover/focus、實際背景對比、既有 palette |
| [design-systems](../../../../skills/productive-ui/references/design-systems.md) | 共用角色、第二個consumer、DTCG、Figma/code owners |
| [diagram-import](../../../../skills/productive-ui/references/diagram-import.md) | 原生全文、ID/關係/群組/所有資料、正式renderer、partial coverage |
| [diagrams](../../../../skills/productive-ui/references/diagrams.md) | 圖式選擇、語意、原生編輯/Undo/重開與出版尺寸 |
| [editorial-diagram](../../../../skills/productive-ui/references/editorial-diagram.md) | 原作者HTML/SVG、不改source的mapping、實際geometry與圖像 |
| [evaluation](../../../../skills/productive-ui/references/evaluation.md) | 固定條件、第一結果、同模型controls、產品與Skill增益證據 |
| [frontend-engineering](../../../../skills/productive-ui/references/frontend-engineering.md) | state ownership、async ack、草稿、native handoff、cold offline與完整輸出 |
| [interaction](../../../../skills/productive-ui/references/interaction.md) | 原生input、Undo/Redo、IME、焦點、return、pending值 |
| [layout](../../../../skills/productive-ui/references/layout.md) | 保護垂直空間、content breakpoints、短phone、200%text、RTL |
| [live-design](../../../../skills/productive-ui/references/live-design.md) | picker、真實CSS替代、literal source proposal、Svelte compiler路線 |
| [measure](../../../../skills/productive-ui/references/measure.md) | 兩種200%text、native zoom分開、geometry/hit targets、matched比較 |
| [motion](../../../../skills/productive-ui/references/motion.md) | 即時state、interrupt/retarget、painted位置、slow motion與reduced motion |
| [platforms](../../../../skills/productive-ui/references/platforms.md) | 瀏覽器/desktop/native路線、Modern Web Guidance、SDK/runtime檢查 |
| [publication-diagrams](../../../../skills/productive-ui/references/publication-diagrams.md) | 上游catalogue、profiles、維護工具、實際SVG/PNG/PDF |
| [quality-frontier](../../../../skills/productive-ui/references/quality-frontier.md) | 普通需求的高價值決定、兩構圖、參考校準、fresh reviewer |
| [reference-examples](../../../../skills/productive-ui/references/reference-examples.md) | 行為與craft參考、指定實際狀態、素材機制 |
| [refinement](../../../../skills/productive-ui/references/refinement.md) | 既有產品一個實際任務、保留優點、完整同資料比較 |
| [review](../../../../skills/productive-ui/references/review.md) | 普通入口、完整flow、scope、第一次失敗、matched評閱 |
| [schedule-networks](../../../../skills/productive-ui/references/schedule-networks.md) | native duration、critical routes、完整ID與native再編輯 |
| [screen-outputs](../../../../skills/productive-ui/references/screen-outputs.md) | capture、controlled React Native、Remotion、完整data/asset交付 |
| [source-auditing](../../../../skills/productive-ui/references/source-auditing.md) | maintained Impeccable CLI、exit codes、實際host hook與schema |
| [stitch-workflow](../../../../skills/productive-ui/references/stitch-workflow.md) | 實際狀態capture、v1/v2服務、observe同job、source回寫 |
| [typography](../../../../skills/productive-ui/references/typography.md) | 真實specimen、字型檔與paint、混合語系、長文與控制項 |

以上章節所連到的作者 studies / reports 沒有打開。章節內的 worked-example 敘述按「文件中描述的範例」閱讀，沒有追加成我親自操作過的證據。

Skill phase 另讀了 repo root README，其中包含安裝入口與歷史評分。歷史評分可見這件事保留在方法紀錄；本次 91.3 由 06 的固定權重與 07 的逐項判斷產生。產品 88.5 已在此前封存，未受這次閱讀影響。

## 九個官方來源

每一列列出實際支撐報告的官方頁面；沒有使用第三方比較榜。

### 1. Modern Web Guidance

- [官方 repo / README](https://github.com/googlechrome/modern-web-guidance)
- 讀取內容：Quickstart、無需安裝的 search/retrieve/legacy-scan、Modern Browser APIs、效能/可及性、targeted guides。
- 用於對照 Productive UI platforms.md 的 on-demand source 路線。

### 2. Stitch Skills

- [官方 repo / README](https://github.com/google-labs-code/stitch-skills)
- [官方 code-to-design Skill](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/code-to-design/SKILL.md)
- 讀取內容：三個plugin家族與各skill角色；code-to-design 的 static HTML、DESIGN.md、upload串接；v1/v2 project與file/canvas路線。
- 用於對照 Productive UI 的 operated state capture 與 connected service / source implementation。

### 3. Jakub Krehel Skills

- [官方 repo / README](https://github.com/jakubkrehel/skills)
- [官方 better-motion Skill](https://github.com/jakubkrehel/skills/blob/main/skills/better-motion/SKILL.md)
- 讀取內容：UI/typography/layout/accessibility/motion 等聚焦技能；頻率、CSS transitions、origin、timing、spring、打斷與慢速檢查。
- 原始 raw URL 一次回報工具讀取錯誤；GitHub HTML 的實際 Skill 內容已成功讀取。未把 raw 讀取失敗解釋為內容不存在。

### 4. Taste Skill

- [官方 repo](https://github.com/Leonxlnx/taste-skill)
- [官方 README](https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/README.md)
- 讀取內容：當前 2.5.1 README 的安裝、公司網站分類、layout/token、照片/產品UI、效果使用、browser checker與gate。
- 引用的是官方描述的公司網站流程；沒有把其自述的品質層級當成本評估實測分數。

### 5. Impeccable

- [官方 repo](https://github.com/pbakaus/impeccable)
- [官方 README](https://raw.githubusercontent.com/pbakaus/impeccable/main/README.md)
- [官方 CLI contract](https://raw.githubusercontent.com/pbakaus/impeccable/main/docs/CLI-CONTRACT.md)
- 讀取內容：操作命令、PRODUCT/DESIGN context、live variants、detector、CLI入口及與host整合的角色。
- 交叉確認 current README 與 Productive UI 對 exit codes 的敘述：0 clean、1 operational failure、2 findings。沒有安裝引擎或啟用hook。

### 6. UI UX Pro Max

- [官方 repo](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- [官方 README](https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/README.md)
- [官方 SKILL.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md)
- 讀取內容：local domain/stack search、design-system、query contract、RTL、tokens、persist/preview與完整JSON輸出。
- 以其可搜尋資料與具體query模式比較；沒有把目錄數量當品質分數。

### 7. Hallmark

- [官方 repo](https://github.com/Nutlope/hallmark)
- [官方 README](https://raw.githubusercontent.com/Nutlope/hallmark/main/README.md)
- 讀取內容：50 themes、三案起點、從訪客工作構圖、真圖像、Floor/Reflex/Finish、fresh-context reviewer與redesign/audit。
- 對照 Productive UI 直接接入維護中的材料、preview、tokens、授權與 Commons 資料路線。

### 8. Diagram Design

- [官方 repo](https://github.com/cathrynlavery/diagram-design)
- [官方 README](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/README.md)
- [官方 SKILL.md](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/SKILL.md)
- 讀取內容：54類、brand/profile、onboarding、type選擇、HTML/SVG、connector與complexity rules、import/export工作方式。
- 對照 Productive UI 的 publication preparation 與保留完整native model的import/edit路線。

### 9. Apple Design Skill

- [官方 repo](https://github.com/dickwu/apple-design-skill)
- [官方 SKILL.md](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md)
- 讀取內容：123份HIG Markdown、review/improvement/build/translation模式、source loading、five lenses、platform/convention/craft與framework翻譯。
- raw README / raw SKILL URL 讀取曾回報工具錯誤；官方 GitHub HTML 實際內容已可讀。採用後者作為對照來源。

## 保留及關閉

本階段只使用 WebCodex read/write/list/task 與 web 讀取，沒有啟動新 managed exec。原 controller 已 completed/exit0，316340/316340 bytes drained，unread false。產品 data / native files / screens / traces 保持原狀，完整索引在 [04-evidence-index.md](04-evidence-index.md)。
