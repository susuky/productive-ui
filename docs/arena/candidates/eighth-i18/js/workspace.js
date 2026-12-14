// The current workspace belongs to this copy of Sqlime. Keep the SQLite image
// separate so that editing a line never has to copy a whole database.
const $ = (selector) => document.querySelector(selector);
const text = (id, value) => { $(id).textContent = value; };
const scratch = () => ({id: 1, name: "Untitled query", sql: "", note: "", untitled: true});

function localStore() {
    return new Promise((resolve, reject) => {
        const root = new URL(".", location.href).pathname;
        const request = indexedDB.open("sqlime-workspace:" + root, 1);
        request.onupgradeneeded = () => request.result.createObjectStore("current");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function download(name, contents, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([contents], {type}));
    a.download = name.replace(/[\\/:*?"<>|]/g, "_");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
}

function encode(bytes) {
    let chars = "";
    for (let i = 0; i < bytes.length; i += 32768) {
        chars += String.fromCharCode(...bytes.subarray(i, i + 32768));
    }
    return btoa(chars);
}

export function parseWorkspace(json) {
    const data = JSON.parse(json);
    if (data?.format !== "sqlime-workspace" || !Array.isArray(data.queries) ||
        !data.queries.some(q => q.id === data.activeQueryId) ||
        !data.queries.every(q => Number.isInteger(q.id) && typeof q.name === "string" &&
            typeof q.note === "string" && typeof q.sql === "string") ||
        typeof data.database?.name !== "string" || typeof data.database.data !== "string") {
        throw Error("Choose a Sqlime workspace JSON file.");
    }
    return {
        name: data.database.name,
        queries: data.queries,
        activeQueryId: data.activeQueryId,
        bytes: Uint8Array.from(atob(data.database.data), ch => ch.charCodeAt(0)),
    };
}

export class Workspace {
    constructor(ui, openFile) {
        this.ui = ui;
        this.queries = [];
        this.bytes = new Uint8Array();
        this.bindActions(openFile);
        this.setupLayout();
    }

    get active() {
        return this.queries.find(query => query.id === this.activeQueryId);
    }

    async restore() {
        try {
            this.store = await localStore();
            return await new Promise((resolve, reject) => {
                const tx = this.store.transaction("current");
                const store = tx.objectStore("current");
                const drafts = store.get("drafts"), bytes = store.get("sqlite");
                tx.oncomplete = () => resolve(drafts.result && {...drafts.result, bytes: bytes.result});
                tx.onabort = () => reject(tx.error);
            });
        } catch {
            this.showStorageProblem();
        }
    }

    // A file opened with the native toolbar replaces the database, while a
    // workspace file brings both its drafts and its database.
    attach(database, restored) {
        this.database = database;
        this.initialSql = restored?.initialSql ?? this.ui.editor.value;
        this.removal = null;
        this.bytes = restored?.bytes || new Uint8Array();
        if (restored) {
            this.queries = restored.queries;
            this.activeQueryId = restored.activeQueryId;
        } else {
            this.queries = [{...scratch(), sql: this.ui.editor.value}];
            this.activeQueryId = 1;
        }
        this.nextId = Math.max(...this.queries.map(q => q.id)) + 1;
        this.resetFilter();
        this.paint();
        this.ui.editor.value = this.active.sql;
        this.focusEditor();
        this.checkpoint();
    }

    get drafts() {
        return {
            name: this.database.name,
            source: location.hash.slice(1),
            initialSql: this.initialSql,
            activeQueryId: this.activeQueryId,
            queries: this.queries,
        };
    }

    // Snapshot committed SQLite pages, including views, indexes and triggers.
    // Do not capture an open transaction as though it had been committed.
    checkpoint() {
        const {db, capi} = this.database;
        this.inTransaction = !capi.sqlite3_get_autocommit(db.pointer);
        if (!this.inTransaction) {
            this.bytes = db.selectValue("PRAGMA main.page_count")
                ? capi.sqlite3_js_db_export(db.pointer, "main")
                : new Uint8Array();
        }
        this.persist(true);
    }

    showStorageProblem() {
        text("#local-state", "Local save failed. Export JSON to keep your work.");
        $("#local-state").classList.add("warning");
    }

    persist(includeDatabase = false) {
        if (!this.store) return;
        const tx = this.store.transaction("current", "readwrite");
        const store = tx.objectStore("current");
        store.put(this.drafts, "drafts");
        if (includeDatabase) store.put(this.bytes, "sqlite");
        tx.oncomplete = () => {
            $("#local-state").classList.remove("warning");
            const state = this.inTransaction ? "Transaction open · saving committed data" : "Saved locally";
            if ($("#local-state").textContent !== state) text("#local-state", state);
        };
        tx.onabort = () => this.showStorageProblem();
    }

    capture() {
        if (!this.active) return;
        this.active.sql = this.ui.editor.value;
    }

    focusEditor() {
        const {editor} = this.ui;
        if (!matchMedia("(pointer: coarse)").matches) editor.focus();
        const range = this.active.selection;
        if (range && editor.firstChild && range.every(n => n >= 0 && n <= editor.firstChild.length)) {
            document.getSelection().setBaseAndExtent(editor.firstChild, range[0], editor.firstChild, range[1]);
        }
        editor.scrollTop = 0;
    }

    exportAll() {
        this.capture();
        const name = this.database.name;
        const file = {
            format: "sqlime-workspace",
            version: 1,
            database: {name, encoding: "base64", data: encode(this.bytes)},
            queries: this.queries,
            activeQueryId: this.activeQueryId,
        };
        download(name + ".workspace.json", JSON.stringify(file, null, 2), "application/json;charset=utf-8");
    }

    setupLayout() {
        const phone = matchMedia("(max-width: 50rem)");
        const adapt = () => {
            const panel = $("#queries");
            if (phone.matches) {
                panel.popover = "auto";
                $("#mobile-tools").append(this.ui.toolbar);
            } else {
                panel.removeAttribute("popover");
                $("#workspace-toggle").before(this.ui.toolbar);
            }
        };
        adapt();
        phone.addEventListener("change", adapt);
    }

    bindActions(openFile) {
        const {editor} = this.ui;
        const menu = $("#workspace-menu");
        $("#export-workspace").onclick = () => {
            menu.hidePopover();
            if (this.active) this.exportAll();
        };
        $("#open-workspace").onclick = () => $("#workspace-file").click();
        $("#workspace-file").onchange = event => {
            const file = event.target.files[0];
            if (file) openFile(file);
            event.target.value = "";
            menu.hidePopover();
        };
        this.ui.toolbar.addEventListener("click", () => menu.hidePopover());
        $("#download-query").onclick = () => {
            download(this.active.name + ".sql", editor.value, "application/sql;charset=utf-8");
        };
        $("#create-query").onclick = () => this.openDialog(this.active.untitled ? "save" : "new");
        $("#edit-query").onclick = () => this.openDialog("edit");
        $("#note-preview").onclick = () => {
            this.openDialog("edit");
            $("#query-note").focus();
        };
        $("#cancel-query").onclick = $("#close-dialog").onclick = () => $("#query-dialog").close();
        $("#query-form").onsubmit = e => {
            e.preventDefault();
            this.submit();
        };
        $("#remove-query").onclick = () => this.remove();
        $("#undo").onclick = () => this.undo();
        $("#dismiss").onclick = () => {
            this.removal = null;
            $("#undo-row").hidden = true;
        };
        $("#close-queries").onclick = () => $("#queries").hidePopover();
        $("#query-search").oninput = () => this.renderList();
        $("#query-name").oninput = e => e.target.setCustomValidity("");
        editor.addEventListener("input", () => {
            if (!this.active) return;
            this.capture();
            delete this.active.selection;
            this.persist();
            const preview = $("#query-list [aria-current] small");
            if (preview) preview.textContent = this.preview(this.active);
        });
        editor.addEventListener("keydown", e => {
            if (e.key === "Escape") $("#execute").focus();
        });
        document.addEventListener("selectionchange", () => {
            const sel = document.getSelection();
            if (!this.active || document.activeElement !== editor || !editor.contains(sel.anchorNode) ||
                !editor.contains(sel.focusNode)) return;
            if (sel.isCollapsed && !this.active.selection) return;
            this.active.selection = editor.selection;
            this.persist();
        });
    }

    openDialog(mode) {
        this.capture();
        this.mode = mode;
        const editing = mode === "edit";
        text("#form-heading", {new: "New query", edit: "Edit query", save: "Save query"}[mode]);
        text("#submit-query", mode === "new" ? "Create" : "Save");
        $("#copy-option").hidden = mode !== "new";
        $("#copy-sql").checked = true;
        $("#query-name").setCustomValidity("");
        $("#query-name").value = editing && !this.active.untitled ? this.active.name : "";
        $("#query-note").value = editing ? this.active.note : "";
        $("#remove-query").hidden = !editing;
        $("#query-dialog").showModal();
        $("#query-name").select();
    }

    submit() {
        const input = $("#query-name");
        const name = input.value.trim();
        if (!name) {
            input.setCustomValidity("Enter a query name.");
            input.reportValidity();
            return;
        }
        const note = $("#query-note").value;
        $("#query-dialog").close();
        if (this.mode === "new") {
            const query = {id: this.nextId++, name, note, sql: $("#copy-sql").checked ? this.active.sql : ""};
            this.queries.push(query);
            this.choose(query.id);
        } else {
            Object.assign(this.active, {name, note, untitled: false});
            this.ui.commandbar.classList.remove("sqlime-disabled");
            this.resetFilter();
            this.paint();
            this.persist();
        }
    }

    remove() {
        $("#query-dialog").close();
        const index = this.queries.indexOf(this.active);
        const [query] = this.queries.splice(index, 1);
        this.removal = {index, query};
        if (!this.queries.length) {
            const empty = {...scratch(), id: this.nextId++};
            this.queries.push(empty);
            this.removal.empty = empty;
        }
        this.choose((this.queries[index] || this.queries[index - 1]).id);
        $("#undo").focus();
    }

    undo() {
        const {query, index, empty} = this.removal;
        if (empty?.untitled && !empty.sql) this.queries.splice(this.queries.indexOf(empty), 1);
        this.queries.splice(index, 0, query);
        this.removal = null;
        this.choose(query.id);
    }

    choose(id) {
        this.capture();
        this.activeQueryId = id;
        this.resetFilter();
        this.paint();
        this.ui.editor.value = this.active.sql;
        this.ui.result.clear();
        this.ui.status.info("Run SQL query to see the results");
        this.ui.commandbar.classList.remove("sqlime-disabled");
        this.focusEditor();
        this.persist();
    }

    resetFilter() {
        $("#query-search").value = "";
    }

    preview(query) {
        return query.note || query.sql || "Empty query";
    }

    renderList() {
        const list = $("#query-list");
        const filter = $("#query-search").value.toLowerCase().trim();
        list.replaceChildren();
        for (const query of this.queries) {
            const {name, note, sql} = query;
            if (filter && ![name, note, sql].some(s => s.toLowerCase().includes(filter))) continue;
            const btn = document.createElement("button");
            const label = document.createElement("span"), preview = document.createElement("small");
            label.textContent = name;
            preview.textContent = this.preview(query);
            btn.append(label, preview);
            btn.title = name;
            btn.setAttribute("aria-label", name);
            if (query === this.active) btn.setAttribute("aria-current", "true");
            btn.onclick = () => {
                if ($("#queries").matches(":popover-open")) $("#queries").hidePopover();
                if (this.active !== query) this.choose(query.id);
                else this.focusEditor();
            };
            list.append(btn);
        }
        if (!list.childElementCount) list.textContent = "No matching queries";
    }

    paint() {
        const {name, note, untitled} = this.active;
        text("#active-title", name);
        text("#mobile-title", name);
        $("#choose-query").setAttribute("aria-label", "Switch queries: " + name);
        text("#note-preview", note);
        $("#note-preview").hidden = !note;
        text("#create-query", untitled ? "Save query" : "+ New query");
        text("#query-count", this.queries.length);
        $("#query-search").hidden = this.queries.length < 3;
        $("#undo-row").hidden = !this.removal;
        if (this.removal) text("#removed", "Removed “" + this.removal.query.name + "”");
        this.renderList();
    }
}
