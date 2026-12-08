# 土間陶室

Direction: Clay shelf. Material: grain.

## Product system

Task: 看作品、選一堂課、保存報名草稿，回來繼續安排。

Primary object: 課程. First action: 選一堂課.

Composition: feature. Density: comfortable. Language: zh-Hant.

Reason: 泥土與真實手作影像領先；課名、時長、費用和名額放在同一個可選物件。

State meanings:
- positive: 草稿已儲存
- attention: 尚有名額
- negative: 需要重試

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Preview labels: {"title": "課程名稱", "meta": "課程時間 · 人數", "value": "課程費用", "state": "課程狀態"}.
The preview selects complete supplied records and edits only its in-memory copy. Reload restores the authored examples.
The product's first action remains a design decision; connect it to its real data owner when applying the materials.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
