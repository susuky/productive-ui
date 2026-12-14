from pathlib import Path
path = Path("site/js/index.js")
s=path.read_text().replace('import storage from "./storage.js";', '''import storage from "./storage.js";
import { Queries } from "./components/queries.js";
import { readLocal, importWorkspace, databasePath } from "./workspace.js";''')
s=s.replace('let database;', '''let database;
const queries = new Queries(showDraft, openWorkspace);
const local = readLocal().catch(() => null);''')
s=s.replace('''    const name = path.extractName();
    const success = await start(name, path);''', '''    const saved = queries.session || await local;
    if (saved && (!path.value || path.value === saved.source)) {
        if (queries.session) return;
        await start(saved.name, databasePath(), saved);
        return;
    }
    const name = path.extractName();
    const success = await start(name, path);''',1)
s=s.replace('''    history.pushState(database.name, null, `#${database.path.value}`);
    showStarted();''','''    history.pushState(database.name, null, `#${database.path.value}`);
    showStarted();''')
s=s.replace('async function start(name, path) {','''async function openWorkspace(file) {
    try {
        const { session, path } = await importWorkspace(file);
        if (queries.hasWork && !window.confirm("Replace this workspace with " + file.name + "?")) return;
        if (await start(session.name, path, session)) {
            history.replaceState(null, "", "./");
        }
    } catch (err) {
        ui.status.error("Could not open workspace. Choose a Sqlime workspace JSON file.");
    }
}

async function start(name, path, saved = null) {''')
s=s.replace('''        console.debug(loadedDatabase);
        database = loadedDatabase;
        if (!loadedDatabase) {''','''        if (!loadedDatabase) {''')
s=s.replace('''            return false;
        }
    } catch (exc) {
        ui.status.error(`Failed to load database''','''            return false;
        }
        database?.db.close();
        database = loadedDatabase;
    } catch (exc) {
        ui.status.error(`Failed to load database''')
s=s.replace('''    database.query = database.query || storage.get(database.name);

    document.title = database.meaningfulName || document.title;
    ui.name.ready(database.name);
    ui.status.info(MESSAGES.invite);
    ui.editor.value = database.query;
    ui.editor.focus();''','''    document.title = database.meaningfulName || "Sqlime - SQLite Playground";
    ui.name.ready(database.name);
    ui.status.info(MESSAGES.invite);
    if (saved) {
        queries.open(database, saved, saved.source);
        showDraft();
    } else {
        ui.editor.value = database.query;
    }''')
s=s.replace('''    } finally {
        ui.status.fadeIn();
''','''    } finally {
        if (queries.database === database) {
            // A script can commit changes before a later statement fails.
            queries.persist(true);
        }
        ui.status.fadeIn();
''')
s=s.replace('''    database.name = name;
    storage.set''','''    database.name = name;
    queries.persist();
    storage.set''')
s=s.replace('''function showStarted() {
    if (database.query) {''','''function showStarted() {
    const source = window.location.hash.slice(1);
    // The first table preview is reserved for a fresh database. Never
    // execute a restored draft, including when opening a different file.
    const prior = queries.session;
    if (prior && (prior.queries.length > 1 || queries.current.name || queries.current.note ||
        queries.current.sql !== prior.preview)) {
        queries.open(database, prior, source);
        showDraft();
        return;
    }
    if (database.query) {''')
s=s.replace('''    } else {
        showWelcome();
    }
}

// showTables''','''    } else {
        showWelcome();
    }
    queries.open(database, null, source);
    queries.session.preview = ui.editor.value;
    queries.persist();
}

function showDraft() {
    ui.result.clear();
    ui.commandbar.classList.toggle("sqlime-disabled", !ui.editor.value && !database.tables.length);
    if (ui.editor.value || database.tables.length) {
        ui.status.info(MESSAGES.invite);
    } else {
        showWelcome();
    }
}

// showTables''')
s=s.replace('''    let message = `<p>${MESSAGES.invite}<br>or load the ${demo}.</p>`;
    message += `<p>Click the logo anytime to start from scratch.</p>`;
    if (!github.hasCredentials()) {
        const settings = actionButton("visit", "settings", "settings");
        message += `<p>Visit ${settings} to enable sharing.</p>`;
    }''', '''    let message = `<p>${MESSAGES.invite} or load the ${demo}.</p>`;''')
s=s.replace('''    const file = event.detail;
    const reader''','''    const file = event.detail;
    ui.toolbar.file.value = "";
    if (/\\.json$/i.test(file.name)) {
        openWorkspace(file);
        return;
    }
    const reader''')
s=s.replace('file.name.endsWith(".sql")','file.name.toLowerCase().endsWith(".sql")')
s=s.replace('''ui.buttons.reset.addEventListener("click", () => {
    storage.remove(DEFAULT_NAME);''','''ui.buttons.reset.addEventListener("click", async (event) => {
    event.preventDefault();
    if (queries.hasWork && !window.confirm("Start over with an empty database and no queries? Export your workspace first to keep a copy.")) return;
    storage.remove(DEFAULT_NAME);
    if (await start(DEFAULT_NAME, new DatabasePath(""))) {
        history.replaceState(null, "", "./");
        queries.session = null;
        showStarted();
    }''')
s=s.replace('''    execute(event.detail);''','''    execute(event.detail).catch(() => {});''')
s=s.replace('ui.editor.addEventListener("start",','ui.editor.addEventListener("input",')
s=s.replace('''new ShortcutController(shortcuts).listen(document);''','''new ShortcutController(shortcuts).listen(document.querySelector(".grid"));''')
path.write_text(s)
p=Path("site/js/components/sqlime-editor.js")
s=p.read_text().replace('this.contentEditable = "true";','this.contentEditable = "plaintext-only";')
s=s.replace('''        if (handleIndent(this, event)) return;''','''        if (event.key === "Escape") {
            event.preventDefault();
            document.querySelector("#execute").focus();
            return;
        }
        if (handleIndent(this, event)) return;''')
s=s.replace('''document.execCommand("insertHTML", false, text);''','''document.execCommand("insertText", false, text);''')
s=s.replace('''    if (event.key != "Tab")''','''    if (event.key != "Tab" || event.shiftKey)''').replace('''document.execCommand("insertHTML", false, " ".repeat(TAB_WIDTH));''','''document.execCommand("insertText", false, " ".repeat(TAB_WIDTH));''')
s=s.replace('''        const selectedQuery = window.getSelection().toString().trim();
        return selectedQuery || this.innerText;''','''        const selection = window.getSelection();
        const inside = this.contains(selection.anchorNode) && this.contains(selection.focusNode);
        return (inside && selection.toString().trim()) || this.value;''')
p.write_text(s)
p=Path("site/js/components/toolbar.js")
s=p.read_text().replace('<label title=', '<label role="button" tabindex="0" title=').replace('href="about.html"', 'href="about.html" aria-label="About"')
s=s.replace('''        this.file.addEventListener("change"''','''        this.btnOpenFile.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                this.file.click();
            }
        });
        this.file.addEventListener("change"''')
p.write_text(s)
