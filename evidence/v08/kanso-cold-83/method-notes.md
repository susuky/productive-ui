# Measurement method notes

## Text enlargement clarification before stress testing

Every nonroot Element receives twice its own baseline computed font-size and twice its numeric computed line-height. This includes input/select/textarea text. Native control appearance, field-sizing, minimum-size rules and all other CSS stay unchanged. The root remains 16px and browser zoom remains 1. Each tested state starts from a freshly loaded, unmodified page; no repeated multiplication. Before/after values and native control appearance will be recorded.

## Retained failed attempts

- The first exec resource query used an absolute cwd rejected by the connector. The same harmless inspection succeeded with project-relative cwd; no product state changed.
- Notebook empty view had two accessible buttons named 新增筆記. The automation's first unscoped locator was ambiguous. It was corrected to the observed sidebar button; this is a selector failure, not a user-visible blocked action.
- Screenshot 08-populated-home-desktop.png captured a brief loading state. Screenshot 09-populated-home-settled-desktop.png records the settled seven-note view.
- A multiline Playwright keyboard.insertText replaced the selected middle marker with only its first line and omitted the following hard-break text. The complete original note was restored through native clipboard paste. Native multiline clipboard replacement preserved all 3521 characters; a subsequent isolated single-line edit, Undo, Redo, save and reload preserved all 3523 characters exactly. Both failing and successful full bodies remain in evidence. The multiline keyboard injection result will not be misrepresented as a native paste failure.
- The immediate Undo in the restore-then-paste sequence combined rapidly adjacent edit transactions. A separate post-reload single-line edit produced exact Undo/Redo results. No score is based on the rapid restore sequence.
