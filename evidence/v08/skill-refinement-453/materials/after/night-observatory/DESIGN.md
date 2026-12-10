# Reading notes

Direction: Night observatory. Material: stars.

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
Reusable materials: production.css and production.mjs.
Inspect material-preview.html for this collection/detail model. It edits only its in-memory records.
Reload restores the authored examples; wire the real first action to its actual data owner.
Make the available next action and deciding information prominent in the current product state.
Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.
Replay the actual task, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.

## Assets

See ATTRIBUTION.json for each actual asset's creator, origin and license.
