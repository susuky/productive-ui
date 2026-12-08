# 日結

Direction: Carbon workshop. Material: hatch.

## Product system

Task: 核對待處理交易，查看原因、確認或撤回，再回到下一筆。

Primary object: 交易. First action: 確認這筆.

Composition: split. Density: compact. Language: zh-Hant.

Reason: 已對上與待處理的金額是第一眼；交易與原因並列，選取和回復共享同一套材料。

State meanings:
- positive: 已匹配
- attention: 待確認
- negative: 資料缺漏

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
