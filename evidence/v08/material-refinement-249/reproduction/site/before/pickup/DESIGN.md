# 雨停取書桌

Direction: Field notes. Material: paper.

## Product system

Task: 找到今天要取書的預留，核對書名、客戶、電話與金額，記為已取並保留紀錄。

Primary object: 預留紀錄. First action: 查看林以安的預留.

Composition: split. Density: compact. Language: zh-Hant.

Reason: 讓預留清單與目前客戶詳情並排，姓名、書名、日期與金額共同支援取書核對。

State meanings:
- positive: 已取書
- attention: 待取書
- negative: 已逾期

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
