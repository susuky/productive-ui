# Tide room

Direction: Field notes. Material: paper.

## Product system

Task: Read complete harbour observations, select another time, correct its note and export the current field log.

Primary object: Field observations. First action: Open an observation.

Composition: feature. Density: comfortable. Language: en.

Reason: A single water-level plot and its complete field note share the same selected observation.

State meanings:
- positive: Recorded
- attention: Review note
- negative: Needs correction

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Preview labels: {"title": "Time · observation", "meta": "Complete field note", "value": "Water level", "state": "Review state"}.
The preview selects complete supplied records and edits only its in-memory copy. Reload restores the authored examples.
The product's first action remains a design decision; connect it to its real data owner when applying the materials.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
