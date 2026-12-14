from pathlib import Path
p=Path('site/js/index.js')
s=p.read_text().replace('import storage from "./storage.js";','''import storage from "./storage.js";
import { Workspace, databaseBytes } from "./workspace.js";''')
s=s.replace('let database;', '''let database;
const workspace = new Workspace(ui, async (data) => {
    await resume(data);
    history.pushState(database.name, null, "./");
});''')
s=s.replace('''    const path = new DatabasePath(window.location.hash.slice(1));''','''    const source = window.location.hash.slice(1);
    try {
        const saved = workspace.stored();
        if (saved && (!source || source === saved.source)) {
            await resume(saved);
            return;
        }
    } catch (error) {
        ui.status.error("Could not reopen the saved workspace. Open a database or workspace file.");
        return;
    }
    const path = new DatabasePath(source);''')
a=s.index('// start loads existing database')
b=s.index('// executeCurrent runs')
s=s[:a]+'''// Open the saved SQLite image directly. A stored draft may contain a
// partially written statement or a mutation, so never execute it on load.
async function resume(data) {
    const path = new DatabasePath(databaseBytes(data));
    const loaded = await manager.init(data.database.name, path);
    if (!loaded) throw new Error("Cannot open database");
    activate(loaded);
    workspace.open(database, data);
    ui.result.clear();
    if (database.tables.length || ui.editor.value || data.queries.length) {
        enableCommandBar();
    } else {
        showWelcome();
    }
    focusEditor();
}

function focusEditor() {
    if (!matchMedia("(pointer: coarse)").matches) ui.editor.focus();
}

function activate(loaded) {
    database?.db.close();
    database = loaded;
    document.title = database.meaningfulName || "Sqlime - SQLite Playground";
    ui.name.ready(database.name);
    ui.status.info(MESSAGES.invite);
}

// start loads an explicit source, or creates a new database.
async function start(name, path) {
    ui.status.info(MESSAGES.loading);
    try {
        const loaded = await manager.init(name, path);
        if (!loaded) {
            ui.status.error(`Failed to load database from ${path}`);
            return false;
        }
        activate(loaded);
    } catch (exc) {
        ui.status.error(`Failed to load database from ${path}: ${exc}`);
        return false;
    }
    ui.result.clear();
    workspace.open(database, null, path.toHash().slice(1));
    focusEditor();
    return true;
}

'''+s[b:]
s=s.replace('''    } finally {
        ui.status.fadeIn();''','''    } finally {
        workspace.committed(database);
        workspace.updatePreview();
        ui.status.fadeIn();''')
s=s.replace('''    storage.set(name, database.query);''','''    workspace.renameDatabase(name);
    storage.set(name, ui.editor.value);''')
s=s.replace('''    let message = `<p>${MESSAGES.invite}<br>or load the ${demo}.</p>`;
    message += `<p>Click the logo anytime to start from scratch.</p>`;''','''    let message = `<p>Open <a class="sqlime-link" href="#fixtures/workshop.sqlite">workshop.sqlite</a>,
        <a class="sqlime-link" href="#fixtures/workshop.sql">workshop.sql</a> or the ${demo}.</p>`;''')
s=s.replace('''    const file = event.detail;''','''    workspace.files.close();
    const file = event.detail;
    if (/\\.json$/i.test(file.name)) {
        workspace.importFile(file);
        return;
    }''')
s=s.replace('''const fileType = file.name.endsWith(".sql")''','''const fileType = file.name.toLowerCase().endsWith(".sql")''')
s=s.replace('''ui.toolbar.addEventListener("open-url", () => {
    openUrl();''','''ui.toolbar.addEventListener("open-url", () => {
    workspace.files.close();
    openUrl();''')
s=s.replace('''ui.buttons.reset.addEventListener("click", () => {
    storage.remove(DEFAULT_NAME);
});''','''ui.buttons.reset.addEventListener("click", async (event) => {
    event.preventDefault();
    storage.remove(DEFAULT_NAME);
    if (await start("", new DatabasePath(""))) {
        history.pushState(database.name, null, "./");
        showStarted();
    }
});''')
s=s.replace('''    execute(event.detail);''','''    execute(event.detail).catch(() => {});''')
s=s.replace('''ui.editor.addEventListener("start",''','''ui.editor.addEventListener("input",''')
p.write_text(s)
