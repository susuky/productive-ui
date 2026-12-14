// SQL Playground page

import github from "./github.js";
import manager from "./sqlite/manager.js";
import storage from "./storage.js";
import { Workspace } from "./workspace.js";

import { actionButton } from "./components/action-button.js";
import { ActionController } from "./controllers/actions.js";
import { ShortcutController } from "./controllers/shortcuts.js";
import { DatabasePath } from "./db-path.js";
import { DEFAULT_NAME, MESSAGES, QUERIES } from "./sqlite/db.js";

const ui = {
    buttons: {
        reset: document.querySelector("#reset"),
        execute: document.querySelector("#execute"),
        save: document.querySelector("#save"),
        showTables: document.querySelector("#show-tables"),
    },
    name: document.querySelector("#db-name"),
    toolbar: document.querySelector("#toolbar"),
    commandbar: document.querySelector("#commandbar"),
    editor: document.querySelector("#editor"),
    status: document.querySelector("#status"),
    result: document.querySelector("#result"),
};

const actions = {
    executeCurrent: executeCurrent,
    loadDemo: loadDemo,
    save: save,
    showTables: showTables,
    showTable: showTable,
    visit: visit,
};

const shortcuts = {
    o: () => {
        ui.toolbar.file.click();
    },
    u: openUrl,
    s: save,
    "/": showTables,
};

const DEMO_URL = "#demo.db";

let database;
const workspace = new Workspace(ui, openWorkspace);

// for testing purposes
window.app = {
    actions: actions,
    github: github,
    ui: ui,
};

// startFromCurrentUrl loads existing database or creates a new one
// using current window location as database path
async function startFromCurrentUrl(saved) {
    if (saved && (!location.hash || location.hash === saved.state.source)) {
        return restore(saved);
    }
    const path = new DatabasePath(window.location.hash.slice(1));
    const name = path.extractName();
    await start(name, path, saved?.state);
}

// startFromUrl loads existing database
// from specified url
async function startFromUrl(url) {
    const path = new DatabasePath(url);
    const name = path.extractName();
    const success = await start(name, path);
    if (!success) {
        return;
    }
    history.pushState(database.name, null, `#${database.path.value}`);
}

// startFromFile loads existing database
// from binary or sql file
async function startFromFile(file, contents, fileType) {
    const path = new DatabasePath(contents, fileType);
    const name = file.name;
    const success = await start(name, path);
    if (!success) {
        return;
    }
    history.pushState(database.name, null, "./");
}

// Restore the database image without executing any of the SQL in the drafts.
async function restore(saved) {
    const path = saved.image.length ? new DatabasePath(saved.image.buffer, "binary") : new DatabasePath("");
    const loaded = await manager.init(saved.state.name, path);
    if (!loaded) throw new Error("Could not load workspace database");
    document.querySelector("#manage").close();
    database = loaded;
    document.title = database.meaningfulName || "Sqlime - SQLite Playground";
    ui.name.ready(database.name);
    workspace.connect(database, saved.state.source, saved);
    if (!saved.image.length) showWelcome();
}

async function openWorkspace(saved) {
    await restore(saved);
    history.replaceState(database.name, "", "./");
}

async function start(name, path, previous = workspace.state) {
    ui.result.clear();
    ui.status.info(MESSAGES.loading);

    try {
        const loadedDatabase = await manager.init(name, path);

        if (!loadedDatabase) {
            ui.status.error(`Failed to load database from ${path}`);
            return false;
        }
        database = loadedDatabase;
    } catch (exc) {
        ui.status.error(`Failed to load database from ${path}: ${exc}`);
        return false;
    }

    // Keep existing query text when choosing a different SQLite file.
    const keep = previous?.queries.some(q => q.name || q.sql || q.note);
    const source = path.toHash();
    const preview = source && source !== previous?.source;
    const cached = !preview && !database.query && !keep && storage.get(database.name);

    document.title = database.meaningfulName || document.title;
    ui.name.ready(database.name);
    ui.status.info(MESSAGES.invite);
    if (!preview && (keep || cached)) {
        const state = keep ? previous : { queries: [{ name: "", note: "", sql: cached }], current: 0 };
        Object.assign(state, { name: database.name, source });
        workspace.connect(database, source, { state });
    } else {
        ui.editor.value = database.query;
        if (!workspace.narrow.matches) ui.editor.focus();
        showStarted();
        workspace.connect(database, source, null, keep ? previous.queries : []);
    }

    return true;
}

// executeCurrent runs the current SQL query
function executeCurrent() {
    return execute(ui.editor.query);
}

// execute runs SQL query on the database
// and shows results
function execute(sql) {
    sql = sql.trim();
    storage.set(database.name, sql);
    if (!sql) {
        ui.status.info(MESSAGES.invite);
        ui.result.clear();
        return Promise.resolve();
    }
    try {
        ui.status.fadeOut();
        ui.status.info(MESSAGES.executing);
        const started = performance.now();
        const result = database.execute(sql);
        const elapsed = Math.round(performance.now() - started);
        showResult(result, elapsed);
        return Promise.resolve();
    } catch (exc) {
        showError(exc);
        return Promise.reject(exc);
    } finally {
        workspace.snapshot(database);
        ui.status.fadeIn();
    }
}

// openUrl loads database from local or remote url
function openUrl() {
    const url = prompt("Enter database file URL:", "https://path/to/database");
    if (!url) {
        return;
    }
    startFromUrl(url);
}

// save persists database state and current query
// to remote storage
async function save() {
    const query = ui.editor.value.trim();
    storage.set(database.name, query);
    if (!github.hasCredentials()) {
        return visit("settings");
    }
    ui.status.info("Saving...");
    ui.result.clear();
    try {
        const savedDatabase = await manager.save(database, query);
        if (!savedDatabase) {
            ui.status.error(`Failed to save database to ${github.name}`);
            return Promise.reject();
        }
        database = savedDatabase;
    } catch (exc) {
        showError(`Failed to save database to ${github.name}: ${exc}`);
        return Promise.reject(exc);
    }
    changeName(database.name);
    showSaved(database);
    return Promise.resolve();
}

// changeName changes database name
function changeName(name) {
    if (name == ui.name.value && name == database.name) {
        return;
    }
    storage.remove(database.name);
    database.name = name;
    storage.set(name, database.query);
    ui.name.value = name;
    document.title = name;
    workspace.renameDatabase(name);
}

// showStarted shows the result of successful database load
function showStarted() {
    if (database.query) {
        execute(database.query);
        enableCommandBar();
    } else if (database.tables.length) {
        showTableContent(database.tables[0]);
        enableCommandBar();
    } else {
        showWelcome();
    }
}

// showTables shows all database tables
function showTables() {
    const tables = database.gatherTables();
    if (!tables.length) {
        ui.status.info("Database is empty");
        return Promise.reject();
    }
    ui.status.info(`${tables.length} tables:`);
    ui.result.printTables(tables);
    return Promise.resolve();
}

// showTable shows specific database table
function showTable(table) {
    const result = database.getTableInfo(table);
    const all = actionButton("showTables", "tables");
    ui.status.info(`${all} / ${table}:`);
    ui.result.print(result);
    return Promise.resolve();
}

// showTableContent select data from specified table
function showTableContent(table) {
    const query = QUERIES.tableContent.replace("{}", table);
    ui.editor.value = query;
    execute(query);
}

// loadDemo loads demo database
function loadDemo() {
    window.location.assign(DEMO_URL);
    return Promise.resolve();
}

// showWelcome show the welcome message
function showWelcome() {
    const demo = actionButton("loadDemo", "demo database");
    let message = `<p>${MESSAGES.invite}<br>or load the ${demo}.</p>`;
    message += `<p>Click the logo anytime to start from scratch.</p>`;
    if (!github.hasCredentials()) {
        const settings = actionButton("visit", "settings", "settings");
        message += `<p>Visit ${settings} to enable sharing.</p>`;
    }
    const functions = `<a href="https://sqlite.org/lang_corefunc.html" class="sqlime-link" target="_blank">Functions</a>`;
    const about = actionButton("visit", "About", "about");
    message += `<p>${functions} • ${about}</p>`;
    ui.status.info(message);
}

// showResult shows results and timing
// of the SQL query execution
function showResult(result, elapsed) {
    if (result && result.values.length) {
        ui.status.success(`${result.values.length} ${result.values.length === 1 ? "row" : "rows"}, took ${elapsed} ms`);
        ui.result.print(result);
    } else {
        ui.status.success(`0 rows, took ${elapsed} ms`);
        ui.result.print("");
    }
}

// showError shows an error occured
// during SQL query execution
function showError(exc) {
    const err = exc.toString().split("\n")[0];
    ui.result.clear();
    ui.status.error(err);
}

// showSaved shows saved database information
function showSaved(database) {
    history.pushState(database.id, null, database.path.toHash());
    const shareUrl = `<copy-on-click href="${window.location}" class="button">
        copy share link</copy-on-click>`;

    const gistUrl = `<a href="${github.getUrl(database.id)}" target="_blank">gist</a>`;
    let message = `<p>✓ Saved as ${gistUrl}</p>`;
    message += `<p>${shareUrl}</p>`;
    ui.status.info(message);
}

// enableCommandBar enables all buttons
// in the command bar
function enableCommandBar() {
    ui.commandbar.classList.remove("sqlime-disabled");
}

function visit(page) {
    window.location.assign(`${page}.html`);
    return Promise.resolve();
}

// User changed database name
ui.name.addEventListener("change", (event) => {
    changeName(event.target.value);
});

// Toolbar 'open file' button click
ui.toolbar.addEventListener("open-file", (event) => {
    const file = event.detail;
    if (/\.json$/i.test(file.name)) return workspace.import(file);
    document.querySelector("#manage").close();
    const reader = new FileReader();
    const fileType = file.name.toLowerCase().endsWith(".sql") ? "sql" : "binary";
    reader.onload = function () {
        event.target.value = "";
        startFromFile(file, reader.result, fileType);
    };
    if (fileType == "sql") {
        reader.readAsText(file);
    } else {
        reader.readAsArrayBuffer(file);
    }
});

// Toolbar 'open url' button click
ui.toolbar.addEventListener("open-url", () => {
    document.querySelector("#manage").close();
    openUrl();
});

// Toolbar 'reset' button click
ui.buttons.reset.addEventListener("click", async (event) => {
    event.preventDefault();
    if (workspace.hasWork && !confirm("Start from scratch and clear the local database and queries?")) return;
    storage.remove(DEFAULT_NAME);
    history.replaceState(null, "", "./");
    await start("", new DatabasePath(""), null);
});

// Navigate back to previous database
window.addEventListener("popstate", () => {
    startFromCurrentUrl();
});

// SQL editor 'execute' event
ui.editor.addEventListener("execute", (event) => {
    execute(event.detail).catch(() => {});
});

// SQL editor 'started typing' event
ui.editor.addEventListener("start", (event) => {
    enableCommandBar();
});

// Handle user actions
new ActionController(actions).listen(ui.commandbar, ui.status, ui.result);
new ShortcutController(shortcuts).listen(document);

const grid = document.querySelector(".grid");
grid.inert = true;
try {
    const saved = await workspace.open();
    grid.inert = false;
    await startFromCurrentUrl(saved);
} catch (error) {
    ui.status.error("Could not open workspace: " + error.message);
} finally {
    grid.inert = false;
}
