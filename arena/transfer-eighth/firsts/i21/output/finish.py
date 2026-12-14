from pathlib import Path
p=Path('site/css/workspace.css');s=p.read_text().replace('#copy { width: 1.15em; height: 1.15em;', '#copy { width: max(24px, 1.15em); height: max(24px, 1.15em);')
s=s.replace('    .header h1 { display: flex; align-items: center; gap: 2px; flex: 1 1 145px; min-width: 0; }', '''    .header h1 { flex: 1 1 145px; min-width: 0; white-space: nowrap; }
    .header h1 span {
        display: inline-block;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
    }''').replace('    .header h1 span, #desktop-tools,', '    #desktop-tools,')
s=s.replace('    .db-name { font: bold .9rem/1.25 var(--sqlime-sans); padding: .3em 0; }','    .db-name { max-width: calc(100% - 48px); white-space: normal; font: bold .9rem/1.25 var(--sqlime-sans); padding: .3em 0; }')
s=s.replace('    .header-logo { min-height: 42px; min-width: 32px; width: 32px; }','    .header-logo { min-height: 42px; min-width: 28px; width: 28px; }')
s=s.replace('    #mobile-title { color: var(--sqlime-text); }','    #mobile-title { color: var(--sqlime-text); min-width: 0; }')
s=s.replace('    .annotation { padding: 0 .65rem; font-size: 1rem; }','    .annotation { padding: 0 .65rem; font-size: 1rem; }\n    .draft small { white-space: normal; overflow-wrap: anywhere; }')
s=s.replace('.draft small.with-note {', '.draft small.with-note {')
p.write_text(s)
p=Path('site/js/workspace.js');s=p.read_text().replace('    function snapshot() {','''    // A different database opened from the native file toolbar becomes the
    // target for the current drafts. No statement runs during that change.
    function useDatabase(database) {
        if (!current || !(current.name || current.note || data.queries.length > 1)) return false;
        db = database;
        changedDB = true;
        openTransaction = false;
        renderQuery(true);
        persist();
        return true;
    }

    function snapshot() {''')
s=s.replace('return { attach, restore, executed, persist, importFile,','return { attach, restore, executed, persist, importFile, useDatabase,')
s=s.replace('        el("create").disabled = el("phone-create").disabled = false;', '''        el("create").disabled = el("phone-create").disabled = false;
        for (const button of document.querySelectorAll("#query-actions button, #switcher, #more")) {
            button.disabled = false;
        }''')
s=s.replace('    layout();\n    phone.addEventListener', '''    for (const button of document.querySelectorAll("#query-actions button, #switcher, #more")) {
        button.disabled = true;
    }
    layout();
    phone.addEventListener''')
p.write_text(s)
p=Path('site/js/index.js');s=p.read_text().replace('    workspace.attach(db, data);\n    enableCommandBar();','''    workspace.attach(db, data);
    if (!db.tables.length && !data.queries.some(q => q.name || q.sql || q.note)) {
        showWelcome();
        ui.commandbar.classList.add("sqlime-disabled");
    } else {
        enableCommandBar();
    }''')
s=s.replace('    showStarted();\n    if (location.hash) history.replaceState({ workspace: location.hash }, "", location.href);\n}', '''    if (!workspace.useDatabase(database)) showStarted();
    if (location.hash) history.replaceState({ workspace: location.hash }, "", location.href);
}''')
s=s.replace('    history.pushState(database.name, null, "./");\n    if (!workspace.useDatabase(database)) showStarted();\n    if (location.hash) history.replaceState({ workspace: location.hash }, "", location.href);','''    history.pushState(database.name, null, "./");
    if (!workspace.useDatabase(database)) showStarted();''')
p.write_text(s)
p=Path('output/compat.mjs');s=p.read_text().replace('window!==top && !location.hash','window!==top && location.protocol==="http:" && !location.hash')
p.write_text(s)
