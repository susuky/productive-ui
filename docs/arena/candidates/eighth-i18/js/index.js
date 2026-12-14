// SQL Playground page

import github from "./github.js";
import manager from "./sqlite/manager.js";
import storage from "./storage.js";
import { Workspace, parseWorkspace } from "./workspace.js";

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
        ui.toolbar.btnOpenFile.click();
    },
    u: openUrl,
    s: save,
    "/": showTables,
};

const DEMO_URL = "#demo.db";

let database;
const workspace = new Workspace(ui, openWorkspaceFile);

// for testing purposes
window.app = {
    actions: actions,
    github: github,
    ui: ui,
};

// A source fragment opens a database. Normal visits and returns from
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
    showStarted();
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
    showStarted();
}

// start loads existing database or creates a new one
// using specified database path
async function start(name, path) {
    ui.result.clear();
    ui.status.info(MESSAGES.loading);

    try {
        const loadedDatabase = await manager.init(name, path);
        if (!loadedDatabase) {
            ui.status.error(`Failed to load database from ${path}`);
            return false;
        }
        workspace.capture();
        database?.db.close();
        database = loadedDatabase;
    } catch (exc) {
        ui.status.error(`Failed to load database from ${path}: ${exc}`);
        return false;
    }

    document.title = database.meaningfulName || document.title;
    ui.name.ready(database.name);
    ui.status.info(MESSAGES.invite);


    return true;
}

// executeCurrent runs the current SQL query
function executeCurrent() {
    return execute(ui.editor.query);
}

// execute runs SQL query on the database
// and shows results
function execute(sql) {
    workspace.capture();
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
        ui.status.fadeIn();
        if (workspace.database === database) workspace.checkpoint();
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
    if (workspace.active) workspace.persist();
}

// showStarted shows the result of successful database load
function showStarted() {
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
        ui.status.success(`${result.values.length} rows, took ${elapsed} ms`);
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
    ui.toolbar.file.value = "";
    if (/\.json$/i.test(file.name)) return openWorkspaceFile(file);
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
    openUrl();
});

// Toolbar 'reset' button click
ui.buttons.reset.addEventListener("click", async (event) => {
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
document.querySelector("#query-dialog").addEventListener("keydown", event => event.stopPropagation());

startFromCurrentUrl();
