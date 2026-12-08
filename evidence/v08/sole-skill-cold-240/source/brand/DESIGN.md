# 借物所

Direction: Ink lab. Material: grid.

## Product system

Task: 找到工具目前在哪裡，處理借還，並把工具留給下一位鄰居。

Primary object: 社區工具. First action: 登記歸還.

Composition: split. Density: compact. Language: zh-Hant.

Reason: 工具台帳顯示持有人、位置與歸還日期；選定工具的交接順序在旁邊直接操作。

State meanings:
- positive: 可借用
- attention: 待交接
- negative: 已逾期

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
