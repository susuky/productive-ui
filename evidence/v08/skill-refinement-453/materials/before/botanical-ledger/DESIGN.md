# Reading notes

Direction: Botanical ledger. Material: leaves.

## Product system

Task: Open the selected note, correct its wording and resume later.

Primary object: Reading notes. First action: Edit the selected note.

Composition: split. Density: comfortable. Language: en.

Reason: The whole selected note stays beside the collection.

State meanings:
- attention: Draft
- positive: Saved
- negative: Save needs attention

Source values: design-system.tokens.json. Product decisions: design-system.intent.json.
Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.
Preview labels: {"title": "Note", "meta": "Full text", "value": "Observation time", "state": "Save state"}.
The preview selects complete supplied records and edits only its in-memory copy. Reload restores the authored examples.
The product's first action remains a design decision; connect it to its real data owner when applying the materials.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
