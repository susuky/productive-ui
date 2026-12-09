from pathlib import Path
source=Path(__file__).parent/'candidate/source'
path=source/'src/components/CommandPalette.tsx'
text=path.read_text().replace('import { t as uiText, useLocale }','import { t as uiText, useLocale, getFormatLocale }').replace('updated.toLocaleString(undefined,','updated.toLocaleString(getFormatLocale(),')
path.write_text(text)
path=source/'src/components/FormattingMore.tsx'
text=path.read_text()
needle='      const bounds = toolbar.getBoundingClientRect();'
replacement='''      // The narrow toolbar expands in the document flow. Keep the selected
      // text line below its new edge without replacing the editor selection.
      if (getComputedStyle(panel.current).position === "static") {
        panel.current.style.maxHeight = Math.max(88, Math.min(176, (bottom - toolbar.getBoundingClientRect().top) * .36)) + "px";
        const scroller = toolbar.closest<HTMLElement>(".note-workspace");
        const selection = window.getSelection();
        if (scroller && selection?.rangeCount && selection.anchorNode && scroller.contains(selection.anchorNode)) {
          const line = Array.from(selection.getRangeAt(0).getClientRects()).find(box => box.height > 0);
          if (line) {
            const top = toolbar.getBoundingClientRect().bottom + 12;
            const end = Math.min(bottom, scroller.getBoundingClientRect().bottom) - 16;
            if (line.top < top) scroller.scrollTop += line.top - top;
            else if (line.bottom > end) scroller.scrollTop += line.bottom - end;
          }
        }
        return;
      }
      const bounds = toolbar.getBoundingClientRect();'''
assert needle in text
path.write_text(text.replace(needle,replacement))
css='''/* Working controls keep the draft outcome and selected text in view. */
.capture-modal.modal[open] {
  block-size:min(640px,calc(100dvh - 24px));
  max-block-size:calc(100dvh - 24px); overflow:hidden;
}
.capture-modal > .modal-inner {
  display:flex; flex-direction:column; block-size:100%; max-block-size:100%; min-block-size:0;
}
.capture-modal .modal-header,.capture-modal footer { flex:none; }
.capture-modal .capture-dropzone {
  flex:1 1 0%; min-block-size:0; display:flex; flex-direction:column; overflow:auto;
}
.capture-modal .capture-dropzone textarea {
  flex:1 1 0%; field-sizing:fixed; block-size:100%; min-block-size:5rem;
  max-block-size:none; resize:none; overflow:auto; overscroll-behavior:contain;
}
.capture-modal .capture-files { flex:0 1 auto; max-block-size:24%; overflow:auto; overscroll-behavior:contain; }
.capture-modal footer { border-block-start:1px solid var(--border); background:var(--surface); }
.capture-modal footer > .primary-button { min-block-size:44px; }
@container document-editor (max-width:42rem) {
  .kind-document .markdown-formatting.block-formatting:has(.formatting-more[data-open="true"]) { flex-wrap:wrap; }
  .kind-document .block-formatting .formatting-more[data-open="true"] { display:contents; }
  .kind-document .block-formatting .formatting-more[data-open="true"] .formatting-extra {
    position:static; inset:auto; flex:0 0 100%; inline-size:100%;
    display:grid; grid-template-columns:repeat(4,minmax(0,1fr));
    gap:4px; padding:6px 0; border:0; border-block-start:1px solid var(--border);
    border-radius:0; box-shadow:none; background:var(--reading-paper,var(--surface));
    overflow:auto; overscroll-behavior:contain;
  }
  .kind-document .block-formatting .formatting-extra button { min-block-size:52px; padding:4px 1px; gap:3px; }
  .kind-document .block-formatting .formatting-extra .formatting-label { font-size:.75rem; overflow-wrap:anywhere; }
}
'''
(source/'src/working-controls.css').write_text(css)
main=source/'src/main.tsx'
main.write_text(main.read_text()+'\nimport "./working-controls.css";\nimport "./working-composition.css";\n')
A='''/* Prototype A: a compact file index beside a substantial single document. */
@media(min-width:761px) {
 .workspace { --nav-track:max(208px,14em,var(--nav-width)); }
 .notes-pane { background:var(--reading-paper); }
 .notes-pane .note-row { border-block-end:1px solid var(--border); padding-block:18px; }
 .notes-pane .note-row.active { border-inline-start:3px solid var(--accent); background:var(--selected); }
 .note-workspace.kind-document:not(.source-wide) > :is(.document-heading,.editor-region) { max-inline-size:840px; padding-inline:40px; }
 .note-workspace.kind-document > .document-heading { padding-block:32px 14px; }
 .kind-document .document-title { font-family:var(--ui-font); font-size:2.15rem; line-height:1.32; font-weight:650; letter-spacing:-.03em; }
}
.kind-document .bn-editor :is(p,li) { line-height:1.78; }
@media(max-width:760px) {
 .note-workspace.kind-document:not(.source-wide) > :is(.document-heading,.editor-region) { padding-inline:20px; }
 .kind-document .document-title,.kind-document .document-title-field[data-long-title] .document-title { font-family:var(--ui-font); font-size:1.85rem; font-weight:650; line-height:1.35; }
 .note-workspace.kind-document > .document-heading { padding-block:18px 10px; border-block-end:2px solid var(--accent); margin-block-end:10px; }
}
'''
B='''/* Prototype B: the title is the page margin; the full document is the main column. */
.kind-document .document-title { font-family:var(--writing-title); font-weight:600; letter-spacing:-.035em; line-height:1.3; }
.kind-document .bn-editor :is(p,li) { line-height:1.78; }
@media(min-width:1180px) {
 .workspace.list-hidden:not(.has-context-panel) .note-workspace.kind-document:not(.source-wide):not(.is-expense-ledger) {
   display:grid; grid-template-columns:minmax(180px,240px) minmax(0,680px);
   gap:0 52px; align-content:start; justify-content:center; padding:40px 42px 80px;
 }
 .workspace.list-hidden:not(.has-context-panel) .note-workspace.kind-document:not(.source-wide):not(.is-expense-ledger) > .document-heading {
   grid-column:1; grid-row:1; align-self:start; position:sticky; inset-block-start:30px;
   inline-size:100%; max-inline-size:none; padding:8px 0 0; margin:0;
 }
 .workspace.list-hidden:not(.has-context-panel) .note-workspace.kind-document:not(.source-wide):not(.is-expense-ledger) > .editor-region {
   grid-column:2; grid-row:1; inline-size:100%; max-inline-size:none; padding:0; margin:0;
 }
 .workspace.list-hidden:not(.has-context-panel) .note-workspace.kind-document:not(.source-wide):not(.is-expense-ledger) > .document-heading .document-title {
   font-size:2.65rem; line-height:1.38; max-block-size:none; overflow:visible; letter-spacing:-.04em;
 }
 .workspace.list-hidden:not(.has-context-panel) .note-workspace.kind-document:not(.source-wide) > .note-tasks { grid-column:2; }
}
@media(min-width:761px) and (max-width:1179px) {
 .kind-document .document-title { font-size:2.2rem; }
 .note-workspace.kind-document > .document-heading { padding-block:28px 12px; }
}
@media(max-width:760px) {
 .note-workspace.kind-document:not(.source-wide) > :is(.document-heading,.editor-region) { padding-inline:22px; }
 .note-workspace.kind-document > .document-heading { padding-block:20px 12px; }
 .kind-document .document-title,.kind-document .document-title-field[data-long-title] .document-title { font-size:1.9rem; line-height:1.35; letter-spacing:-.035em; }
 .kind-document .block-formatting { margin-block-end:12px; }
}
@media(max-width:360px) {
 .note-workspace.kind-document:not(.source-wide) > :is(.document-heading,.editor-region) { padding-inline:18px; }
 .kind-document .document-title,.kind-document .document-title-field[data-long-title] .document-title { font-size:1.75rem; }
}
'''
for name,value in [('prototype-a.css',A),('prototype-b.css',B)]:
 (Path(__file__).parent/name).write_text(value)
(source/'src/working-composition.css').write_text(A)
print('FIRST_PASS_APPLIED')
