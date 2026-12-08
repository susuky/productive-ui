# 小樹兒牙

Direction: Cobalt civic. Material: rules.

## Product system

Task: 查看今日預約和可用時段，新增或改期後回到同一份名單。

Primary object: 預約. First action: 新增預約.

Composition: stack. Density: compact. Language: zh-Hant.

Reason: 時間、姓名、醫師和到診狀態一起掃讀；加號時段在名單旁，表單沿用相同狀態語意。

State meanings:
- positive: 已到／看診中
- attention: 預約
- negative: 資料缺漏

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
