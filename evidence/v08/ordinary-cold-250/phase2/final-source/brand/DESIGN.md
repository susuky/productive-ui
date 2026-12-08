# 榕樹週末課

Direction: Cobalt civic. Material: rules.

## Product system

Task: 看見兩場社區課程的日期與剩餘名額，替居民報名、更正聯絡資料，取消後釋出名額並能回來查閱。

Primary object: 課程. First action: 選課並新增報名.

Composition: split. Density: comfortable. Language: zh-Hant.

Reason: 課程日期成為辨識錨點，名額與課程身份相連；選定課程的報名名冊在旁邊，完成後留在同一場課。

State meanings:
- positive: 開放報名
- attention: 名額將滿
- negative: 已取消

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Preview labels: {"title": "課程名稱", "meta": "日期、時間與地點", "value": "名額", "state": "課程狀態"}.
The preview selects complete supplied records and edits only its in-memory copy. Reload restores the authored examples.
The product's first action remains a design decision; connect it to its real data owner when applying the materials.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
