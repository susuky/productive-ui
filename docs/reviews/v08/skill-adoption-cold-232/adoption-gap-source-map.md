# 六項 No 的來源與證據分類

與 `adoption-gap-replay-briefs.md` 一起構成最小輸入→產出報告。所有 GitHub 來源固定精確 commit；本輪競品能力沒有執行實測。

## N1 Taste

**f1 工具實測：** `evidence/v08/skill-adoption-cold-232/runtime/materialize-field-notes.json`，及 `runtime/brand/brand.css`、`design-system.tokens.json`、`material.svg`。

**f1 source：** [materialize 實作](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/design-catalog.py)、[材料工作流](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/brand-production.md)、[motion recipes](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/motion.md)。

**競品 source：** [shipping workflow](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/SKILL.md)、[starter HTML](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/assets/starter.html)、[production CSS](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/assets/system.css)、[hero 選擇器](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/assets/layout/deal.mjs)、[motion 實作](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/assets/motion/motion.js)。

**判斷分類：** f1 materialize 的實際輸出範圍已確認；陶室產品成品與重用成本是下一輪待重播的 source 推論。No 依據現成製作素材／操作的失去，不依風格數。

## N2 Impeccable

**f1 source：** [live-design 工作流](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/live-design.md)、[literal source bridge](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/live-source.mjs)。

**競品 source：** [live 操作契約](https://github.com/pbakaus/impeccable/blob/83b397e2b80126693c406253c856544ce2a81eee/skill/reference/live.md)、[source resolution](https://github.com/pbakaus/impeccable/blob/83b397e2b80126693c406253c856544ce2a81eee/crates/live/src/live_wrap.rs)、[Svelte scaffold 與回寫](https://github.com/pbakaus/impeccable/blob/83b397e2b80126693c406253c856544ce2a81eee/crates/live/src/svelte_component.rs)。

**判斷分類：** 靜態實作比較。f1 對結構變體要求先另建真實 source variants，再提供 literal proposal；競品有可重用 source search／compiler scaffold。兩者的相同訂單場景未在本輪執行。

## N3 UI UX Pro Max

**f1 工具實測：** `runtime/catalog-unseen-medical.json`、`runtime/catalog-ordinary-coffee.json`、`runtime/catalog-supported-repair.json`、`runtime/catalog-native-version.json`。完整前綴皆為 `evidence/v08/skill-adoption-cold-232/`。

**f1 source：** [search／materialize](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/design-catalog.py)、[實際 catalog 欄位](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/data/design-catalog.json)。

**競品 source：** [shipping 工作流](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/ad81b313fe9708039bde40a286605540bab736e9/src/ui-ux-pro-max/templates/base/skill-content.md)、[多域檢索實作](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/ad81b313fe9708039bde40a286605540bab736e9/src/ui-ux-pro-max/scripts/core.py)、[聯合設計系統產出](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/ad81b313fe9708039bde40a286605540bab736e9/src/ui-ux-pro-max/scripts/design_system.py)。

**判斷分類：** f1 搜尋結果有原始執行證據；完整診所 app、跨域產物一致性與製作成本為 source 推論。No 不要求擴大 catalog；可用既有資料與 agent 判斷完成小而一致的產物。

## N4 Hallmark

**f1 工具實測：** 同 N1 的 materialize 原始輸出。

**f1 source：** [Hallmark 公開照片路由](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/brand-production.md)、[照片與材料輸出程式](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/design-catalog.py)。

**競品 source：** [看候選／實作／檢查工作流](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/SKILL.md)、[Dusk surfaces／controls／states／CSS](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/references/themes/dusk.md)。

**判斷分類：** 基本 kit 輸出已實測；材料在完整對帳流程的品質差異為 source 推論。保留理由是完成態材料如何降低臨時組裝成本；照片數與主題數均非門檻。

## N5 Diagram Design

**f1 工具實測：** `runtime/drawio-original-import.json`，原始檔 `runtime/original.drawio`。

**f1 source：** [通用圖型](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/diagrams.md)、[原圖保留](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/diagram-import.md)、[native import 實作](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/read-diagram.py)。

**競品 source：** [排程語意與視覺文法](https://github.com/cathrynlavery/diagram-design/blob/1bb5245b95b6c61cc66e616e13005cb8ded7ad36/skills/diagram-design/references/type-schedule-network.md)、[exact-decimal CPM 與可見結果檢查](https://github.com/cathrynlavery/diagram-design/blob/1bb5245b95b6c61cc66e616e13005cb8ded7ad36/scripts/verify-schedule-network.py)。

**判斷分類：** f1 import 的 ID／geometry／source_text 保留已實測；五活動 CPM 成品尚未重播。競品 `calculate()` 與可見欄位檢查以 source 核實，未採其歷史測試報告。

## N6 Apple

**f1 工具實測：** `runtime/apple-macos-typography.json`、`runtime/apple-macos-typography-id.json`、`runtime/apple-tauri-menus-two.json`。原因與結果封存在 `f1-lookup-findings-sealed.md`。

**f1 source：** [merge／filter／ranking](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/scripts/apple-guidance.py)、[focused index](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/data/apple-guidance.json)、[official topics](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/data/apple-topics.json)、[普通查詢工作流](https://github.com/susuky/productive-ui/blob/f1f5592c365a072e3ba34bb1dac43e32e75aaa1a/skills/productive-ui/references/apple-guidance.md)。

**競品 source：** [Apple topic 與平台審查工作流](https://github.com/dickwu/apple-design-skill/blob/f3379aca87f2c25ce934a121aefc7c1d2e8b0cdb/SKILL.md)。規則的 primary source 為 [Apple Typography](https://developer.apple.com/design/human-interface-guidelines/typography.md)，已閱讀 macOS 小節。

**判斷分類：** 兩種失敗皆已實際重播。候選結果另外保留於 `candidate/results/`，9/9 通過；不改寫 f1 結果。

## 原始 source 封存

- `evidence/v08/skill-adoption-cold-232/source-bundle.json`：初始 71 筆來源。
- `evidence/v08/skill-adoption-cold-232/additional-official-source.json`：Jakub 的 state-machine／break／variant／build-design 四筆。
- `evidence/v08/skill-adoption-cold-232/production-source-evidence.json`：Taste 四份實作、Impeccable 兩份 Rust 實作、Diagram Design 一份計算器。
- `evidence/v08/skill-adoption-cold-232/apple-typography-primary-source.json`：Apple 官方頁的本輪原始讀取。

總計 82 筆固定 GitHub 來源，加上 Apple 官方現行原文。所有比較只使用上述原始 source 與本輪 probes。
