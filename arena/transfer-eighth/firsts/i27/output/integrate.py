from pathlib import Path
p=Path('site/js/index.js')
s=p.read_text()
s=s.replace('import github', '''import { committedImage, readWorkspace, writeWorkspace } from "./workspace.js";
import { setupDrafts } from "./drafts.js";
import github''',1)
a=s.index('// startFromCurrentUrl')
b=s.index('// executeCurrent')
s=s[:a]+'''const playground = document.querySelector("#playground");
const sync = document.querySelector("#sync");
const drafts = setupDrafts(ui, persist, restore, snapshot);
let image;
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
    document.title = database.meaningfulName || "Sqlime - SQLite Playground";
    ui.name.ready(database.name);
    playground.inert = false;
    ui.result.clear();
    ui.status.info(MESSAGES.invite);
}

async function startFromCurrentUrl() {
    const path = new DatabasePath(window.location.hash.slice(1));
    if (path.type === "empty") {
        const previous = await readWorkspace().catch(() => null);
        if (previous) {
            await restore(previous);
            return;
        }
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
        existing.queries.some(q => !q.untitled || q.note || q.sql));
    activate(next);
    // The plain entry reopens the saved working copy, including local edits.
    history.replaceState(null, "", location.pathname + location.search);
    if (!keep) {
        drafts.start(next.query);
        showStarted();
    }
    persist(true);
    if (!matchMedia("(pointer: coarse)").matches) ui.editor.focus();
}

'''+s[b:]
s=s.replace('        ui.status.fadeIn();','        persist(true);\n        ui.status.fadeIn();')
s=s.replace('    ui.name.value = name;\n    document.title = name;', '''    ui.name.value = name;
    document.title = name;
    persist();''')
s=s.replace('    showSaved(database);','    showSaved(database);\n    persist(true);')
s=s.replace('''    if (database.query) {
        execute(database.query);
        enableCommandBar();''','''    if (database.query) {
        enableCommandBar();''')
s=s.replace('''    const query = QUERIES.tableContent.replace("{}", table);
    ui.editor.value = query;
    execute(query);''','''    const ident = /^[a-z_][a-z0-9_]*$/i.test(table) ? table : '"' + table.replaceAll('"', '""') + '"';
    const query = QUERIES.tableContent.replace("{}", () => ident);
    ui.editor.value = query;
    drafts.data().queries[0].sql = query;
    execute(query).catch(() => {});''')
s=s.replace('''    window.location.assign(DEMO_URL);
    return Promise.resolve();''','''    return startFromUrl(DEMO_URL.slice(1));''')
s=s.replace('    changeName(event.target.value);','    changeName(event.target.value.trim() || database.name);')
s=s.replace('''    const reader = new FileReader();
    const fileType = file.name.endsWith(".sql") ? "sql" : "binary";''','''    ui.toolbar.file.value = "";
    if (/\\.json$/i.test(file.name)) {
        drafts.openJSON(file);
        return;
    }
    drafts.closeFiles();
    const reader = new FileReader();
    const fileType = /\\.sql$/i.test(file.name) ? "sql" : "binary";''')
s=s.replace('''        event.target.value = "";
        startFromFile''','''        startFromFile''')
s=s.replace('''ui.toolbar.addEventListener("open-url", () => {
    openUrl();''','''ui.toolbar.addEventListener("open-url", () => {
    drafts.closeFiles();
    openUrl();''')
s=s.replace('''ui.buttons.reset.addEventListener("click", () => {
    storage.remove(DEFAULT_NAME);''','''ui.buttons.reset.addEventListener("click", (event) => {
    event.preventDefault();
    if (!confirm("Start from scratch? This clears the database and all query drafts.")) return;
    storage.remove(DEFAULT_NAME);
    start("", new DatabasePath(""), true);''')
s=s.replace('    execute(event.detail);','    execute(event.detail).catch(() => {});')
s=s.replace('    "/": showTables,','    "/": () => showTables().catch(() => {}),')
s=s.replace('    s: save,','    s: () => save().catch(() => {}),')
s=s.replace('''    let message = `<p>${MESSAGES.invite}<br>or load the ${demo}.</p>`;
    message += `<p>Click the logo anytime to start from scratch.</p>`;
    if (!github.hasCredentials()) {
        const settings = actionButton("visit", "settings", "settings");
        message += `<p>Visit ${settings} to enable sharing.</p>`;
    }''','''    let message = `<p>Open a database, try <a class="sqlime-link" href="#fixtures/workshop.sqlite">workshop.sqlite</a> or load the ${demo}.</p>`;''')
s=s.replace('''    const err = exc.toString().split("\\n")[0];''','''    const err = exc.toString().split("\\n")[0].replaceAll("&", "&amp;").replaceAll("<", "&lt;");''')
p.write_text(s)
p=Path('site/js/drafts.js')
s=p.read_text().replace('ui, persist, restore)', 'ui, persist, restore, snapshot)').replace('    const snapshot = () => persist("snapshot");\n','')
p.write_text(s)
p=Path('site/js/components/sqlime-editor.js')
s=p.read_text().replace('    onKeydown(event) {','''    onKeydown(event) {
        if (event.key === "Escape") {
            event.preventDefault();
            document.querySelector("#execute").focus();
            return;
        }''').replace('event.key != "Tab"','event.key != "Tab" || event.shiftKey').replace('document.execCommand("insertHTML",','document.execCommand("insertText",').replace('''        const selectedQuery = window.getSelection().toString().trim();''','''        const selection = window.getSelection();
        const selectedQuery = this.contains(selection.anchorNode) && this.contains(selection.focusNode)
            ? selection.toString().trim() : "";''')
p.write_text(s)
p=Path('site/js/components/toolbar.js')
s=p.read_text().replace('<label title=', '<label role="button" tabindex="0" title=').replace('href="about.html"', 'href="about.html" aria-label="About"').replace('    listen() {','''    listen() {
        this.btnOpenFile.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                this.file.click();
            }
        });''')
p.write_text(s)
p=Path('site/js/components/command-bar.js')
s=p.read_text().replace('    run\n','    run\n').replace('    </svg>\n</button>','    </svg><kbd>Ctrl ↵</kbd>\n</button>',1).replace('</button>`;','''</button>
<span id="leave-editor">Tab to indent · Esc for controls</span>
<span class="version">SQLite 3.54.1</span>`;''')
p.write_text(s)
p=Path('site/js/controllers/shortcuts.js')
s=p.read_text().replace('''        if (!event.ctrlKey''','''        if (document.querySelector("dialog[open]")) return;
        if (!event.ctrlKey''')
p.write_text(s)
