# Skill160 — native edit transactions and the first Save

Two existing guidance chapters now carry concrete failures observed during Training Atlas153 and ordinary156. The entry SKILL.md and runtime tooling are unchanged.

## What the guidance changes

The keyboard section starts with an explicitly saved field and checks the complete text after one Undo, Redo, Save and Reload. It includes multiline insertion, selected-range replacement and a new edit after Undo. It calls out unnecessary value/defaultValue and adjacent status writes when those writes split native editing transactions.

The frontend chapter requires explicit Save to read the latest field value. When an observed navigation interruption can end an asynchronous write, the existing recoverable edit intent remains until commitment and restores the complete draft with its real pending state.

The same chapter now checks the first Save through pointer down, field blur, pointer up and click. In the actual bookshop observation, blur feedback moved the button after pointer down and the final click reached a DIV. The fix lets the completion action own its feedback while typing preserves native transactions.

## Basis and verification

Training Atlas153 retains the original character-level Undo failure, the React defaultValue observation, the complete53-character native phrase replay, and actual middle editing2854→Undo2785→Redo2854→Save/Reload2854. It also retains the original immediate-save tail loss and three complete2785-character recovery replays using the existing edit-intent path.

Ordinary156 retains its original one-character and multiline history failures, blank native-field baselines, complete saved→first-insertion values, pointer event trace, source stages and corrected first-click result. Its full native/whole-browser lifecycle is recorded with that implementation.

The source changes total1,210 added bytes across the existing interaction and frontend references. Full preimages, postimages and [the patch](shipping-guidance.patch) preserve the exact change. Existing repository/shipping checks accompany release publication. No new history framework, backup mechanism or validation layer was introduced by this guidance update.
