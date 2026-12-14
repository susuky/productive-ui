from pathlib import Path
p=Path("site/js/index.js")
s=Path("input/product/js/index.js").read_text()
s=s.replace('import storage from "./storage.js";', '''import storage from "./storage.js";
import { Workspace, parseWorkspace } from "./workspace.js";''')
s=s.replace("let database;",'''let database;
const workspace = new Workspace(ui, openWorkspaceFile);''')
start=s.index('// startFromCurrentUrl')
end=s.index('// startFromUrl ',start)
s=s[:start]+'''// A source fragment opens a database. Normal visits and returns from
// settings resume the local workspace, with no replay of saved statements.
async function startFromCurrentUrl() {
    const path = new DatabasePath(window.location.hash.slice(1));
    const stored = await workspace.restore();
    const returning = ["reload", "back_forward"].includes(performance.getEntriesByType("navigation")[0]?.type);
    if (stored && (!path.value || (returning && stored.source === path.value))) {
        await loadWorkspace(stored);
        return;
    }
    const success = await start(path.extractName(), path);
    if (success) showStarted();
}

async function loadWorkspace(data) {
    const path = data.bytes.length
        ? new DatabasePath(data.bytes.buffer, "binary")
        : new DatabasePath("");
    if (!await start(data.name, path)) return false;
    workspace.attach(database, data);
    enableCommandBar();
    if (!data.bytes.length && !workspace.active.sql && workspace.active.untitled) showWelcome();
    return true;
}

async function openWorkspaceFile(file) {
    try {
        const data = parseWorkspace(await file.text());
        if (await loadWorkspace(data)) {
            history.pushState(database.name, "", "./");
            workspace.persist();
        }
    } catch (error) {
        ui.status.error("Unable to open this workspace. Choose a Sqlime workspace JSON file.");
    }
}

'''+s[end:]
s=s.replace('''        console.debug(loadedDatabase);
        database = loadedDatabase;
        if (!loadedDatabase) {''','''        if (!loadedDatabase) {''').replace('''            ui.status.error(`Failed to load database from ${path}`);
            return false;
        }''','''            ui.status.error(`Failed to load database from ${path}`);
            return false;
        }
        workspace.capture();
        database?.db.close();
        database = loadedDatabase;''')
s=s.replace('    database.query = database.query || storage.get(database.name);\n\n','')
s=s.replace('    ui.editor.value = database.query;\n    ui.editor.focus();','')
s=s.replace('    sql = sql.trim();', '''    workspace.capture();
    sql = sql.trim();''')
s=s.replace('        ui.status.fadeIn();','''        ui.status.fadeIn();
        if (workspace.database === database) workspace.checkpoint();''')
s=s.replace('    document.title = name;','''    document.title = name;
    if (workspace.active) workspace.persist();''')
start=s.index('function showStarted()')
end=s.index('// showTables',start)
s=s[:start]+'''function showStarted() {
    // Keep personal drafts when the file toolbar changes the database.
    // Only preview a table for a freshly opened source with no existing work.
    if (workspace.active && (!workspace.active.untitled || workspace.active.sql !== workspace.initialSql)) {
        workspace.attach(database, workspace.drafts);
        enableCommandBar();
        return;
    }
    ui.editor.value = database.query || "";
    if (database.query) {
        enableCommandBar();
    } else if (database.tables.length) {
        showTableContent(database.tables[0]);
        enableCommandBar();
    } else {
        showWelcome();
    }
    workspace.attach(database);
}

'''+s[end:]
s=s.replace('    const file = event.detail;','''    const file = event.detail;
    ui.toolbar.file.value = "";
    if (/\\.json$/i.test(file.name)) return openWorkspaceFile(file);''').replace('file.name.endsWith(".sql")','file.name.toLowerCase().endsWith(".sql")')
s=s.replace('''ui.buttons.reset.addEventListener("click", () => {
    storage.remove(DEFAULT_NAME);
});''','''ui.buttons.reset.addEventListener("click", async (event) => {
    event.preventDefault();
    if (database && (workspace.active.sql || !workspace.active.untitled || workspace.bytes.length)) {
        if (!confirm("Start a new database and clear this workspace? Export the workspace first to keep a copy.")) return;
    }
    storage.remove(DEFAULT_NAME);
    if (await start(DEFAULT_NAME, new DatabasePath(""))) {
        history.pushState("", "", "./");
        workspace.queries = [];
        showStarted();
    }
});''')
s=s.replace('    execute(event.detail);','    execute(event.detail).catch(() => {});')
s=s.replace('new ShortcutController(shortcuts).listen(document);','''new ShortcutController(shortcuts).listen(document);
$("#query-dialog").addEventListener("keydown", event => event.stopPropagation());'''.replace('$("#query-dialog")','document.querySelector("#query-dialog")'))
p.write_text(s)
p=Path('site/js/workspace.js')
s=p.read_text().replace('this.database = database;', '''this.database = database;
        this.initialSql = restored?.initialSql ?? this.ui.editor.value;''').replace('            name: this.database.name,','''            name: this.database.name,
            source: location.hash.slice(1),
            initialSql: this.initialSql,''')
p.write_text(s)
