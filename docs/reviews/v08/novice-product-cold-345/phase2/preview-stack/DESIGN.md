# 銀鹽領件台

Direction: Ink lab. Material: grid.

## Product system

Task: 找到最近的領件承諾，更正取件安排與尾款，回到原工作單。

Primary object: 領件工作單. First action: 更正領件安排.

Composition: stack. Density: compact. Language: zh-Hant.

Reason: 約定時間、完整安排與欠款放在同一個工作物件。

State meanings:
- positive: 已結清
- attention: 待領件
- negative: 需聯絡

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Preview labels: {"title": "客人與作品", "meta": "領件安排", "value": "待收款", "state": "領件狀態"}.
The preview selects complete supplied records and edits only its in-memory copy. Reload restores the authored examples.
The product's first action remains a design decision; connect it to its real data owner when applying the materials.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
