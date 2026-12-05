# 回甘 design decisions

Task: keep a coffee journal and bring an archived cup back without losing its recipe or tasting note.

Use warm paper, serif bean names and forest actions. Keep the existing note identity, saved work, ratings, recipe and Undo semantics. The archive action lives beside its note in the same row.

Values: master.tokens.json. Page exception: pages/archive.tokens.json gives archived rows 24px vertical padding; the journal remains at 20px. The override changes no color, text content or stored record.

Figma: https://www.figma.com/design/jJAad3vKLOx6EpJ5dznh64?node-id=8-36

Component: 回甘 / Archived note (6:131) maps to the existing noteMarkup(n) and archiveNote(id) in ../app/app.js. Reuse .primary, the original data model and the existing Undo callback. Keep the note-opening button and Restore as sibling controls.

Fonts: Figma uses Noto Sans TC and Noto Serif TC. The web stack retains the installed Noto Sans CJK TC / Noto Serif CJK TC fallbacks; paired rendered samples record the actual platform font result.

Source: Design Tokens Community Group 2025.10 format and color modules, https://www.designtokens.org/tr/2025.10/format/ and https://www.designtokens.org/tr/2025.10/color/ .
