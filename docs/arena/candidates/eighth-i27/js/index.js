// SQL Playground page

import { committedImage, readWorkspace, writeWorkspace } from "./workspace.js";
import { setupDrafts } from "./drafts.js";
import github from "./github.js";
import manager from "./sqlite/manager.js";
import storage from "./storage.js";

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
    s: () => save().catch(() => {}),
    "/": () => showTables().catch(() => {}),
};

const DEMO_URL = "#demo.db";

let database;

// for testing purposes
window.app = {
    actions: actions,
    github: github,
    ui: ui,
};

const playground = document.querySelector("#playground");
const sync = document.querySelector("#sync");
const drafts = setupDrafts(ui, persist, restore, snapshot);
let image = new Uint8Array();
let saving;
let transactionOpen = false;

function snapshot() {
    return { ...drafts.data(), name: database.name, image };
}

function savedLabel() {
    sync.textContent = transactionOpen ? "Transaction open" : "Saved locally";
}

function persist(withDatabase = false) {
    if (!database || !drafts.data()) return;
    if (withDatabase) {
        const bytes = committedImage(database);
        transactionOpen = bytes === null;
        if (bytes) image = bytes;
    }
    const { image: bytes, ...draft } = snapshot();
    const write = writeWorkspace(draft, withDatabase ? bytes : null);
    saving = write;
    write.then(() => {
        if (saving === write) savedLabel();
    }, () => {
        sync.textContent = "Local save failed";
    });
}

// Restore a serialized database without running any editor text.
async function restore({ name, queries, current, image }) {
    const path = image.length ? new DatabasePath(image.buffer, "binary") : new DatabasePath("");
    const next = await manager.init(name, path);
    activate(next);
    drafts.load({ queries, current });
    persist(true);
    history.replaceState(null, "", location.pathname + location.search);
    if (!queries[current].sql && !next.tables.length) showWelcome();
}

function activate(next) {
    database?.db.close();
    database = next;
    image = new Uint8Array();
    document.title = database.meaningfulName || "Sqlime - SQLite Playground";
    ui.name.ready(database.name);
    playground.inert = false;
    ui.result.clear();
    ui.status.info(MESSAGES.invite);
}

async function startFromCurrentUrl() {
    const path = new DatabasePath(window.location.hash.slice(1));
    const previous = await readWorkspace().catch(() => null);
    if (previous && path.type === "empty") {
        await restore(previous);
        return;
    }
    if (previous && !drafts.data()) {
        drafts.load({ queries: previous.queries, current: previous.current });
    }
    await start(path.extractName(), path);
}

async function startFromUrl(url) {
    const path = new DatabasePath(url);
    await start(path.extractName(), path);
}

async function startFromFile(file, contents, fileType) {
    await start(file.name, new DatabasePath(contents, fileType));
}

async function start(name, path, reset = false) {
    ui.status.info(MESSAGES.loading);
    let next;
    try {
        next = await manager.init(name, path);
        if (!next) throw new Error("No database");
    } catch (exc) {
        if (!database) {
            activate(await manager.init("", new DatabasePath("")));
            drafts.start("");
            image = new Uint8Array();
        }
        showError("Failed to load database from " + path + " — " + exc);
        return;
    }
    const existing = drafts.data();
    const keep = existing && !reset && (existing.queries.length > 1 ||
        existing.queries.some(q => !q.untitled || q.note || (q.sql && !q.preview)));
    activate(next);
    // The plain entry reopens the saved working copy, including local edits.
    history.replaceState(null, "", location.pathname + location.search);
    if (keep) persist(true);
    else showStarted();
    if (!matchMedia("(pointer: coarse)").matches) ui.editor.focus();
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
        persist(true);
        ui.status.fadeIn();
    }
}

// openUrl loads database from local or remote url
function openUrl() {
    const url = prompt("Enter database file URL:", "fixtures/workshop.sql");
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
    persist(true);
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
    persist();
}

// showStarted shows the result of successful database load
function showStarted() {
    if (!database.query && database.tables.length) {
        showTableContent(database.tables[0]);
    } else {
        drafts.start(database.query);
        persist(true);
        if (!database.query) showWelcome();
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
    const ident = /^[a-z_][a-z0-9_]*$/i.test(table) ? table : '"' + table.replaceAll('"', '""') + '"';
    const query = QUERIES.tableContent.replace("{}", () => ident);
    drafts.start(query, true);
    execute(query).catch(() => {});
}

// loadDemo loads demo database
function loadDemo() {
    return startFromUrl(DEMO_URL.slice(1));
}

// showWelcome show the welcome message
function showWelcome() {
    const demo = actionButton("loadDemo", "demo database");
    let message = `<p>Open a database, try <a class="sqlime-link" href="#fixtures/workshop.sqlite">workshop.sqlite</a> or load the ${demo}.</p>`;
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
    const err = exc.toString().split("\n")[0].replaceAll("&", "&amp;").replaceAll("<", "&lt;");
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
function renameDatabase() {
    changeName(ui.name.value.trim() || database.name);
}
ui.name.addEventListener("change", renameDatabase);
ui.name.addEventListener("blur", renameDatabase);

// Toolbar 'open file' button click
ui.toolbar.addEventListener("open-file", (event) => {
    const file = event.detail;
    ui.toolbar.file.value = "";
    if (/\.json$/i.test(file.name)) {
        drafts.openJSON(file);
        return;
    }
    drafts.closeFiles();
    const reader = new FileReader();
    const fileType = /\.sql$/i.test(file.name) ? "sql" : "binary";
    reader.onload = function () {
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
    drafts.closeFiles();
    openUrl();
});

// Toolbar 'reset' button click
ui.buttons.reset.addEventListener("click", (event) => {
    event.preventDefault();
    if (!confirm("Start from scratch? This clears the database and all query drafts.")) return;
    storage.remove(DEFAULT_NAME);
    start("", new DatabasePath(""), true);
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

startFromCurrentUrl();
