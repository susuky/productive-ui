from pathlib import Path
p=Path('site/js/index.js')
s=p.read_text()
s=s.replace('import storage from "./storage.js";','import storage from "./storage.js";\nimport { workspace } from "./workspace.js";')
s=s.replace('let database;', '''let database;
const drafts = workspace(ui, async (name, path) => {
    const next = await manager.init(name, path);
    if (!next) return null;
    useDatabase(next);
    return next;
});

function useDatabase(next) {
    if (database && database !== next) database.db.close();
    database = next;
    document.title = database.meaningfulName || "Sqlime - SQLite Playground";
    ui.name.ready(database.name);
}''')
s=s.replace('const path = new DatabasePath(window.location.hash.slice(1));','''const source = window.location.hash.slice(1);
    try {
        if (await drafts.resume(source)) return;
    } catch {
        ui.status.error("Could not restore this workspace. Open a database or workspace file.");
        return;
    }
    const path = new DatabasePath(source);''')
s=s.replace('    showStarted();','    showStarted();\n    drafts.start(database, location.hash.slice(1));')
s=s.replace('        console.debug(loadedDatabase);\n        database = loadedDatabase;','').replace('            return false;\n        }\n    } catch (exc)', '            return false;\n        }\n        useDatabase(loadedDatabase);\n    } catch (exc)')
s=s.replace('    database.query = database.query || storage.get(database.name);\n\n    document.title = database.meaningfulName || document.title;\n    ui.name.ready(database.name);', '')
s=s.replace('    ui.editor.focus();','    if (!navigator.maxTouchPoints) ui.editor.focus();')
s=s.replace('    storage.set(database.name, sql);','''    try {
        storage.set(database.name, sql);
    } catch {
        // The workspace reports any local write failure separately.
    }''')
s=s.replace('        ui.status.fadeIn();','        ui.status.fadeIn();\n        drafts.snapshot();')
s=s.replace('    document.title = name;', '    document.title = name;\n    drafts.persist();')
s=s.replace('    const reader = new FileReader();','''    if (/\\.json$/i.test(file.name)) {
        drafts.importWorkspace(file);
        return;
    }
    const reader = new FileReader();''')
s=s.replace('file.name.endsWith(".sql")','file.name.toLowerCase().endsWith(".sql")')
s=s.replace('ui.buttons.reset.addEventListener("click", () => {', '''ui.buttons.reset.addEventListener("click", (event) => {
    if (!confirm("Start from scratch? This clears your local database and queries.")) {
        event.preventDefault();
        return;
    }
    drafts.clear();''')
s=s.replace('    execute(event.detail);','    execute(event.detail).catch(() => {});')
s=s.replace('startFromCurrentUrl();\n', 'startFromCurrentUrl();\n')
s=s.rstrip().removesuffix('startFromCurrentUrl();')+'''document.querySelector(".grid").inert = true;
startFromCurrentUrl().finally(() => {
    document.querySelector(".grid").inert = false;
    if (!navigator.maxTouchPoints && database && !ui.editor.contains(getSelection().anchorNode)) {
        ui.editor.focus();
    }
});
'''
p.write_text(s)
p=Path('site/js/components/sqlime-editor.js')
s=p.read_text().replace('this.innerText = newValue;', 'this.textContent = newValue || "";')
p.write_text(s)
p=Path('site/js/controllers/shortcuts.js')
s=p.read_text().replace('        if (!event.ctrlKey', '        if (event.isComposing || event.target.closest?.("dialog")) return;\n        if (!event.ctrlKey')
p.write_text(s)
p=Path('site/index.html')
s=p.read_text().replace('<div class="grid">','<div class="grid" inert>')
p.write_text(s)
