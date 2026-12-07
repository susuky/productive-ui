from pathlib import Path
import shutil,json
A=Path('.artifacts/kanso-evolution-140'); C=A/'candidate'; D=Path('docs/reviews/v08/kanso-evolution-140')
def edit(path,old,new):
 p=C/path
 text=p.read_text()
 assert text.count(old)==1,(path,text.count(old))
 pre=A/'preimages'/path; pre.parent.mkdir(parents=True,exist_ok=True)
 if not pre.exists():shutil.copy2(p,pre)
 p.write_text(text.replace(old,new))
edit('src/components/NoteTabs.tsx',
 '  const currentLocation = location.map(item => item.title).join(" / ");',
 '  const currentLocation = location.map(item => item.title).join(" / ");\n  const currentNotebook = location.find(item => item.id === currentTab?.notebook_id)?.title || location.at(-1)?.title;')
edit('src/components/NoteTabs.tsx',
 '{currentLocation || "筆記"}</span></span>',
 '{currentNotebook || "筆記"}</span></span>')
edit('src/components/NoteSurface.tsx',
 '<div className={"document-title-field" + (clipped ? " is-clipped" : "") + (expanded ? " is-expanded" : "")}>',
 '<div className={"document-title-field" + (clipped ? " is-clipped" : "") + (expanded ? " is-expanded" : "")} data-long-title={Array.from(value).length > 32 || undefined}>')
edit('src/App.tsx',
 '  if (requiresAuth)\n    return (',
 '''  const [chromeRoot, setChromeRoot] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!chromeRoot) return;
    const toolbar = chromeRoot.querySelector<HTMLElement>(".content-toolbar");
    const dock = chromeRoot.querySelector<HTMLElement>(".mobile-dock");
    const measure = () => {
      chromeRoot.style.setProperty("--content-toolbar-size", (toolbar?.offsetHeight || 0) + "px");
      chromeRoot.style.setProperty("--mobile-dock-size", (dock?.offsetHeight || 0) + "px");
    };
    const observer = new ResizeObserver(measure);
    if (toolbar) observer.observe(toolbar);
    if (dock) observer.observe(dock);
    measure();
    return () => observer.disconnect();
  }, [chromeRoot, compact, focusMode, agent, readingCourse, mobileDetail, wideWorkspace, browseOnly, opening]);
  if (requiresAuth)
    return (''')
edit('src/App.tsx',
 '    <div\n      className={\n        "workspace " +',
 '    <div\n      ref={setChromeRoot}\n      className={\n        "workspace " +')
css = '''
/* Full names form a compact index; row actions share its existing edge. */
@media(min-width:761px) {
 .workspace-tree .tree-window .tree-virtual-row { padding-block:5px; }
 .workspace-tree .tree-virtual-row > .notebook-name { display:block; padding-inline-end:0; }
 .workspace-tree .tree-virtual-row > .notebook-name::before { content:""; float:inline-end; inline-size:24px; block-size:24px; }
 .workspace-tree .tree-window .tree-virtual-row > .tree-add-page { display:none; }
 .workspace-tree .tree-virtual-row > .notebook-more:not(.tree-add-page) { position:absolute; inset-inline-end:0; inset-block-start:7px; margin:0; background:var(--sidebar); opacity:0; }
 .workspace-tree .tree-virtual-row:is(:hover,:focus-within) > .notebook-more:not(.tree-add-page) { opacity:1; }
 .notes-pane:not(.search-results) .note-row { padding-inline:0; }
 .notes-pane:not(.search-results):not(.selecting-notes) .note-row .note-open { padding:10px 8px 10px 36px; justify-content:flex-start; }
 .notes-pane:not(.search-results) .note-row-copy { padding-block-end:calc(1.4em + 8px); }
 .notes-pane:not(.search-results) .note-row-copy > p { display:none; }
 .notes-pane:not(.search-results) .note-row > .list-icon-edit { inset-inline-start:6px; inset-block-start:10px; transform:none; inline-size:24px; block-size:24px; }
 .notes-pane:not(.search-results) .note-row-title { font-weight:500; line-height:1.4; }
 .notes-pane:not(.search-results) .note-row-title > span { display:inline; }
 .notes-pane:not(.search-results) .row-star { display:inline; vertical-align:middle; margin-inline-start:4px; }
 .notes-pane:not(.search-results) .note-row.selected .note-row-title { font-weight:650; }
 .notes-pane:not(.search-results) .note-row-meta { position:absolute; inset-inline:36px 36px; inset-block-end:10px; margin:0; }
 .notes-pane:not(.search-results) .note-row > .row-more { inset-inline-end:5px; inset-block-start:auto; inset-block-end:5px; }
 .notes-pane:not(.search-results) .note-row > .note-select { inset-inline:9px auto; inset-block:auto 12px; }
}
.kind-document > .document-heading { padding-block-start:26px; padding-block-end:10px; }
.kind-document .document-heading::after { margin-block-start:12px; }

/* Intrinsic chrome heights keep enlarged text and the last command in view. */
.content-toolbar.has-note, .header-collapsed .content-toolbar.has-note { height:auto; block-size:auto; }
.content-toolbar .mobile-current-identity .mobile-current-notebook { max-block-size:none; overflow:visible; }
.content-toolbar .document-menu > .popover-menu { max-block-size:calc(100dvh - var(--content-toolbar-size, 52px) - var(--mobile-dock-space, 0px) - 16px); }
@media(max-width:760px) {
 .workspace.with-mobile-dock { --mobile-dock-space:var(--mobile-dock-size, calc(58px + env(safe-area-inset-bottom))); }
 .content-toolbar.has-note .mobile-tabs-trigger { height:auto; block-size:auto; }
 .kind-document .document-title-field[data-long-title] .document-title { font-size:1.5rem; line-height:1.25; }
}
@media(max-width:760px) and (max-height:650px) {
 .kind-document .document-title-field[data-long-title] .document-title { font-size:1.125rem; line-height:1.25; }
 .note-primary .kind-document > .document-heading { padding-block:10px 4px; }
 .kind-document .document-heading::after { margin-block-start:8px; }
}
'''
p=C/'src/writing-desk.css'; pre=A/'preimages/src/writing-desk.css'
assert not pre.exists()
pre.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,pre)
p.write_text(p.read_text()+css)
(D/'selected-composition.md').write_text("""# Selected composition
A keeps the full-title three-pane desk. Every title remains complete in the tree, the collection and the editor. The same four baseline rows measured188px each; the settled A study measured126px each (752→504px). The final implementation aligns the icon with the first line and keeps time/actions at the existing row edge; its final measurements are recorded separately.
B used the native navigation-collapse control and a340px full-title index. Its rows measured140px and the manuscript surface grew to1099px; switching project notebooks required opening navigation. A was selected after actual renders by the parent reviewer.
No title or content is shortened. The mobile switcher names the current physical notebook; its existing popover retains every location and complete open-note title. Long manuscript headings keep their serif face, full editable value and natural wrapping with a compact size on short screens.
""")
print(json.dumps({'edited':['src/components/NoteTabs.tsx','src/components/NoteSurface.tsx','src/App.tsx','src/writing-desk.css'],'preimages':str(A/'preimages')},ensure_ascii=False))
