from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
A=R/'.artifacts/actual-refinement-379/after/candidate/source'
D=R/'docs/reviews/v08/actual-refinement-379'
app=A/'src/App.tsx'
text=app.read_text()
old='<div className="version-preview">\n                    <h3>{version.title || active.title}</h3>\n                    <FeatureBoundary key={version.id} label={uiText("版本預覽")} fallback={<Loading />}>\n                      <VersionContent'
new='<div className="version-preview">\n                    <FeatureBoundary key={version.id} label={uiText("版本預覽")} fallback={<Loading />}>\n                      <div className="version-reading" tabIndex={0} role="region" aria-label={uiText("版本預覽")}>\n                      <h3>{version.title || active.title}</h3>\n                      <VersionContent'
assert text.count(old)==1
text=text.replace(old,new,1)
old='currentContent={version.current_content ?? active.content}\n                        notes={allNotes}\n                      />\n                    <button'
new='currentContent={version.current_content ?? active.content}\n                        notes={allNotes}\n                      />\n                      </div>\n                    <button'
assert text.count(old)==1
app.write_text(text.replace(old,new,1))
version=A/'src/components/VersionContent.tsx'
text=version.read_text()
old='node.scrollTop = change ? change.getBoundingClientRect().top - node.getBoundingClientRect().top + node.scrollTop - 32 : 0;'
new='const reading = node.closest<HTMLElement>(".version-reading") || node;\n    reading.scrollTop = change ? change.getBoundingClientRect().top - reading.getBoundingClientRect().top + reading.scrollTop - 32 : 0;'
assert text.count(old)==1
version.write_text(text.replace(old,new,1))
controls=A/'src/writer-controls.css'
text=controls.read_text()
old='> :not(pre):not(.version-document):not(.version-diff):not(.version-grid-wrap):not(.version-elements)'
assert text.count(old)==1
text=text.replace(old,old+':not(.version-reading)',1)
text+="""

/* Format tools follow the width of their document pane. */
.kind-document .editor-region { container-type:inline-size; container-name:document-editor; }
@container document-editor (max-width:42rem) {
 .kind-document .markdown-formatting.block-formatting:has(.formatting-more) { flex-wrap:nowrap; overflow:visible; }
 .kind-document .block-formatting .formatting-more-trigger { display:grid; margin-inline-start:auto; }
 .kind-document .block-formatting .formatting-more .formatting-extra { display:none; }
 .kind-document .block-formatting .formatting-more[data-open="true"] .formatting-extra {
  position:absolute; inset:100% 0 auto; z-index:55; display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr)); gap:4px; padding:8px;
  overflow-y:auto; overscroll-behavior:contain; background:var(--surface);
  border:1px solid var(--border); border-radius:9px; box-shadow:var(--shadow-sm);
 }
 .kind-document .block-formatting .formatting-more[data-open="true"] .formatting-extra[data-placement="above"] { inset:auto 0 100%; }
 .kind-document .block-formatting .formatting-extra .markdown-tool-separator { display:none; }
 .kind-document .block-formatting .formatting-extra button {
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  inline-size:100%; block-size:auto; min-block-size:52px; gap:4px; padding:6px 3px;
 }
 .kind-document .block-formatting .formatting-extra button::after { content:none; }
 .kind-document .block-formatting .formatting-extra .formatting-label { display:block; font-size:.875rem; line-height:1.3; text-align:center; }
}
@container document-editor (max-width:22rem) {
 .kind-document .markdown-formatting.block-formatting { gap:2px; }
 .kind-document .block-formatting > button,
 .kind-document .block-formatting .formatting-more-trigger { inline-size:40px; min-inline-size:40px; block-size:44px; flex:0 0 40px; }
 .kind-document .block-formatting > .writing-insert-trigger { inline-size:40px; min-inline-size:40px; flex:0 0 40px; padding-inline:0; white-space:nowrap; }
 .kind-document .block-formatting > .writing-insert-trigger > span { display:none; }
 .kind-document .block-formatting .paragraph-style-control { flex:0 0 auto; }
 .kind-document .block-formatting .paragraph-style-control > select { inline-size:52px; min-inline-size:52px; max-inline-size:52px; padding-inline:3px; }
}
@container document-editor (max-width:17rem) {
 .kind-document .block-formatting .paragraph-style-control > svg { display:block; inset-inline-start:12px; }
 .kind-document .block-formatting .paragraph-style-control > select { font-size:0; padding-inline:28px 3px; }
}

/* The complete title and version contents share one reading scroll area. */
.history-panel .version-preview > .version-reading {
 flex:1 1 0%; min-block-size:0; overflow:auto; overscroll-behavior:contain;
 padding-inline-end:3px; scrollbar-width:thin;
}
.history-panel .version-reading > h3 {
 font-size:1.125rem; line-height:1.5; margin:0 0 12px;
 color:var(--reading-ink); overflow-wrap:anywhere;
}
.history-panel .version-reading > :is(pre,.version-document,.version-diff,.version-grid-wrap,.version-elements) {
 max-block-size:none; block-size:auto; overflow:visible; margin-block:12px;
}
.history-panel .version-reading > .version-document { font-size:1rem; line-height:1.7; overflow-wrap:anywhere; }
.history-panel .version-reading > .version-grid-wrap { overflow-x:auto; }
.history-panel .version-preview > .primary-button { margin-block-start:10px; }
"""
controls.write_text(text)
print('Changed App.tsx, VersionContent.tsx and writer-controls.css',flush=True)
