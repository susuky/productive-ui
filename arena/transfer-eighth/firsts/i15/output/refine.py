from pathlib import Path
p=Path("site/css/workspace.css")
s=p.read_text().replace('.desktop, .header h1 > span { display:none }','.desktop { display:none }').replace('font-size:0; display:flex; align-items:center; flex:1','font-size:0; flex:1')
s=s.replace('.toolbar .button--small { margin:0; height:2.75rem; justify-content:center; border:0; background:var(--wash); font-size:.9rem; text-transform:capitalize }', '.toolbar .button--small { margin:0; height:2.75rem; justify-content:center; border:0; background:var(--wash); font-size:.9rem }')
s=s.replace('.db-name { font-size:.95rem; max-width:calc(100% - 2rem); min-width:0 }','.db-name { font-size:.95rem; max-width:calc(100% - 2rem); min-width:0; padding:.5rem .375rem }')
s=s.replace('    .form-actions .ws-button { padding-inline:.625rem }','''    .form-actions .ws-button { padding-inline:.625rem }
    .form-actions { position:sticky; bottom:-.25rem; background:var(--sqlime-surface) }
    #details { scroll-padding-bottom:3.25rem }''')
p.write_text(s)
p=Path("site/index.html")
s=p.read_text().replace("initial-scale=1.0","initial-scale=1.0, interactive-widget=resizes-content")
s=s.replace('aria-keyshortcuts="Control+Enter Meta+Enter"','aria-keyshortcuts="Control+Enter Meta+Enter" title="Run with Ctrl/⌘ + Enter · Esc to reach Run · Shift + Tab to leave the editor"')
p.write_text(s)
p=Path("site/js/index.js")
s=p.read_text().replace('''    "/": showTables,''','''    "/": () => showTables().catch(() => {}),''')
s=s.replace('''    showStarted();
}

// startFromUrl''','''    showStarted(saved);
}

// startFromUrl''')
s=s.replace('''function showStarted() {''','''function showStarted(prior = queries.session) {''')
s=s.replace('''    const prior = queries.session;
    if (prior && (prior.queries.length > 1 || queries.current.name || queries.current.note ||
        queries.current.sql !== prior.preview))''','''    const active = prior?.queries.find(q => q.id === prior.currentId);
    if (active && (prior.queries.length > 1 || active.name || active.note ||
        active.sql !== prior.preview))''')
s=s.replace('''// start loads existing database or creates a new one
// using specified database path
async function openWorkspace''','''// Open a portable workspace through the same binary database loader.
async function openWorkspace''')
s=s.replace('''async function start(name,''','''// start loads existing database or creates a new one
// using specified database path
async function start(name,''')
s=s.replace('''new ShortcutController(shortcuts).listen(document.querySelector(".grid"));''','''new ShortcutController(shortcuts).listen(document);''')
p.write_text(s)
p=Path("site/js/controllers/shortcuts.js")
s=p.read_text().replace('''        if (!event.ctrlKey && !event.metaKey) {''','''        if (event.target.closest?.("dialog")) return;
        if (!event.ctrlKey && !event.metaKey) {''')
p.write_text(s)
p=Path("site/js/components/toolbar.js")
s=p.read_text().replace('    open file <','    Open file <').replace('>open url<','>Open URL<').replace('    settings\n','    Settings\n')
p.write_text(s)
