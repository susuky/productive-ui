# 雨停取書桌

Direction: Field notes. Material: paper.

## Product system

Task: 找到今天要取書的預留，核對書名、客戶、電話與金額，記為已取並保留紀錄。

Primary object: 預留紀錄. First action: 查看林以安的預留.

Composition: stack. Density: compact. Language: zh-Hant.

Reason: 將預留清單與目前客戶詳情排成單一閱讀順序，優先保留每筆完整文字與窄螢幕閱讀寬度。

State meanings:
- positive: 已取書
- attention: 待取書
- negative: 已逾期

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Preview labels: {"title": "名稱", "meta": "詳細資訊", "value": "數值", "state": "狀態"}.
The preview selects complete supplied records and edits only its in-memory copy. Reload restores the authored examples.
The product's first action remains a design decision; connect it to its real data owner when applying the materials.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
