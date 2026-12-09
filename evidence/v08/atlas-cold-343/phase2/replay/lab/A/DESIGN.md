# Harbour Repair Desk

Direction: Carbon workshop. Material: hatch.

## Product system

Task: Find the next repair, check the promised pickup and amount due, correct its rack location, and continue with the next job.

Primary object: Repairs. First action: Open repair.

Composition: split. Density: compact. Language: en.

Reason: Keep customer identity, promised pickup and amount due visible together while the selected job is corrected.

State meanings:
- positive: Ready to collect
- attention: In progress
- negative: Awaiting approval

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Preview labels: {"title": "Customer · item", "meta": "Pickup · rack · note", "value": "Amount due", "state": "Repair state"}.
The preview selects complete supplied records and edits only its in-memory copy. Reload restores the authored examples.
The product's first action remains a design decision; connect it to its real data owner when applying the materials.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
