# f1 採用判斷與評分封存

評估對象：`susuky/productive-ui@f1f5592c365a072e3ba34bb1dac43e32e75aaa1a:skills/productive-ui`。
分類：source 工程／採用審查。
本結論在審閱 Apple 候選重播結果前固定。依據是預先封存的 criteria-before-source.md、精確官方 source、本輪 f1 原始 probes。

## 決定

- 採用為日常預設設計工程師 Skill：**Yes**。
- 採用 f1 為唯一 Skill、因此卸載全部九個：**No**。
- 整體評分：**84/100**；預先固定的唯一採用門檻為 85，另有四項硬門檻。
- 獨立普通產品任務的成品／第一印象實測另輪進行；本輪沒有把 source 規則列為已觀察成品。

| 固定評分維度 | 得分／權重 | 主要依據 |
|---|---:|---|
| 產品判斷與自主性 | 18/20 | 普通需求、自選切入點、首輪交付前自主產品改進、同資料比較與鄰接流程 |
| 視覺判斷與第一眼吸引力 | 17/20 | 實質不同雙構圖、真實內容、首屏與 active state、可定位視覺修正；具體素材與成品骨架較薄 |
| 完整互動與可用性 | 14/15 | 草稿、儲存、回復、鍵盤、長內容、手機與兩種文字放大皆進預設驗收 |
| 實作與成品質量 | 13/15 | 真實渲染及 axe、原圖語意、版本化來源；Apple 合併／排名有可重現缺陷 |
| 可重用能力 | 10/15 | 隨附 token/material/helper 有用；領域聯合生成、完成態材料、結構 preview/source mapping 深度有實質差距 |
| 執行、觀察與必要工具 | 8/10 | 十項工具 probe 可執行，錯誤 fixture 可被辨識並通過修正；服務與框架工具需按需組裝 |
| 普通使用者工作流成本 | 4/5 | 使用者不需選模式；廣泛工作需較大的必讀 context 與多個工具路由 |
| **合計** | **84/100** | 不使用歷史分數 |

## 逐項卸載決定

| 官方專案 | 願意卸載 | 足以左右決定的原因與證據類型 |
|---|---|---|
| googlechrome/modern-web-guidance | **Yes** | f1 platforms.md 明列同一 standalone CLI 的 search/retrieve/legacy-scan；保留按需現行平台知識。官方 source 比較。 |
| google-labs-code/stitch-skills | **Yes** | f1 包含現有畫面 capture、DESIGN.md、Stitch provider 路由、variant→source 的工作流；仍使用原本 Stitch 服務。官方 source 比較。 |
| jakubkrehel/skills | **Yes** | 七項日常介面學科、實際 motion recipe、review/refine，以及 agent 自選變體／改進已納入主流程。暫存 state/variant harness 的操作需 agent 按實際 source 建立。官方 source 比較。 |
| Leonxlnx/taste-skill | **No** | 可直接選用的 hero／motion／scene 等 production kit 與配套實作仍有價值。f1 materialize 實測產生基本 token/CSS/SVG；原生視覺／互動資產差距為靜態 source 比較，未判為完整產品任務失敗。 |
| pbakaus/impeccable | **No** | source-aware 結構變體、編譯後 preview 與接受回寫是可重用操作。f1 picker 為 CSS preview，source bridge 需 agent 先提供精確 before/after；結構變體需先各自建好。靜態 source 比較。 |
| nextlevelbuilder/ui-ux-pro-max-skill | **No** | 普通領域輸入到 layout/type/color/motion/stack 聯合設計系統的可執行生成仍有價值。f1 未見醫療查詢 results=[]，咖啡查詢僅 notes 命中；其後完整產品產出未在本輪執行。工具實測＋靜態 source 比較。 |
| Nutlope/hallmark | **No** | 可看、可調、具體到 surfaces/controls/states 的完成態材料與主題 recipe。f1 已取得 Hallmark 公開照片資料路由；主題材料仍由 agent 新組裝。materialize 實測＋官方 Dusk recipe 靜態比較。 |
| cathrynlavery/diagram-design | **No** | 排程網路等專門圖型的語意、計算、視覺文法和 checker 仍有獨特價值。f1 原圖 import 實測通過；專門圖型推導差距為靜態 source 比較。 |
| dickwu/apple-design-skill | **No** | Mac Typography 被 merge/filter 移除；menus 窄讀先回傳兩個子題。三項原始 f1 edge probes 已確認。 |

每項 No 的可執行普通需求、最小輸入→產出與可改變決定的條件，列在完整 source-engineering-adoption-report.md。Apple 候選屬新結果，另存 candidate 文件，f1 表格與評分保留。
