// Sqlime workspaces use the editor itself as the working copy.
// The active query is an index, so renaming never changes its identity.
const $ = (selector) => document.querySelector(selector);
const blank = () => ({ name: "", sql: "", note: "" });
const title = (query) => query.name || "Untitled";

function encode(bytes) {
    let text = "";
    for (let i = 0; i < bytes.length; i += 32768) {
        text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    }
    return btoa(text);
}

function download(filename, type, text) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = filename.replace(/[\\/:*?"<>|]/g, "_");
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function readWorkspace(text) {
    const { format, database, queries, current } = JSON.parse(text);
    if (format !== "sqlime-workspace-v1" || typeof database?.name !== "string" ||
        typeof database?.base64 !== "string" || !Array.isArray(queries) ||
        !Number.isInteger(current) || !queries[current] || !queries.every(q =>
            typeof q?.name === "string" && typeof q.note === "string" && typeof q.sql === "string"
        )) throw new Error("Invalid workspace");
    const image = Uint8Array.from(atob(database.base64), c => c.charCodeAt(0));
    return { state: { name: database.name, queries, current, source: "" }, image };
}

export class Workspace {
    constructor(ui, onOpen) {
        this.ui = ui;
        this.onOpen = onOpen;
        this.narrow = matchMedia("(max-width: 840px)");
        this.layout();
        this.narrow.addEventListener("change", () => this.layout());
        this.listen();
    }

    // The SQLite image and editor state share one transaction on commits.
    // Ordinary typing only updates the lightweight editor state.
    async open() {
        try {
            this.storage = await new Promise((resolve, reject) => {
                const name = "sqlime.workspace:" + new URL("./", location.href).pathname;
                const request = indexedDB.open(name, 1);
                request.onupgradeneeded = () => request.result.createObjectStore("work");
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
            return await new Promise((resolve, reject) => {
                const tx = this.storage.transaction("work");
                const store = tx.objectStore("work");
                const saved = store.get("state");
                const image = store.get("image");
                tx.oncomplete = () => resolve(saved.result && { state: saved.result, image: image.result });
                tx.onabort = () => reject(tx.error);
            });
        } catch {
            this.feedback("Local save unavailable", true);
        }
    }

    feedback(message, error = false) {
        const badge = $("#save-state");
        if (badge.textContent !== message) badge.textContent = message;
        badge.classList.toggle("error", error);
    }

    persist(withDatabase = false) {
        if (!this.storage) return;
        const tx = this.storage.transaction("work", "readwrite");
        const store = tx.objectStore("work");
        store.put(this.state, "state");
        if (withDatabase) store.put(this.image, "image");
        tx.oncomplete = () => {
            if (this.lastWrite === tx) {
                this.feedback(this.inTransaction ? "Uncommitted changes" : "Saved locally");
            }
        };
        tx.onabort = () => this.feedback("Local save failed", true);
        this.lastWrite = tx;
        tx.commit();
    }

    // Keep the last committed image during a multi-step transaction.
    // The binary image preserves views and other schema objects as well as rows.
    snapshot(db) {
        if (db !== this.db) return;
        this.capture();
        this.inTransaction = !db.capi.sqlite3_get_autocommit(db.db.pointer);
        if (this.inTransaction) return this.persist();
        this.image = db.db.selectValue("PRAGMA page_count")
            ? db.capi.sqlite3_js_db_export(db.db.pointer)
            : new Uint8Array();
        this.persist(true);
    }

    get active() {
        return this.state.queries[this.state.current];
    }

    get hasWork() {
        return this.state && (this.state.queries.length > 1 || this.active.sql ||
            this.active.name || this.active.note || this.state.removed || this.image?.length);
    }

    // An explicit database change keeps existing drafts with their exact contents.
    connect(db, source, saved, retained = []) {
        const previous = this.db;
        this.db = db;
        if (saved) {
            this.state = saved.state;
            this.image = saved.image;
            this.inTransaction = false;
            this.display();
            if (saved.image) this.persist(true);
            else this.snapshot(db);
        } else {
            const query = { ...blank(), sql: this.ui.editor.value };
            this.state = { queries: [...retained, query], current: retained.length, source, name: db.name };
            this.draw();
            this.snapshot(db);
        }
        previous?.db.close();
    }

    renameDatabase(name) {
        this.state.name = name;
        this.persist();
    }

    capture() {
        if (!this.state) return;
        const sql = this.ui.editor.value;
        if (sql !== this.active.sql) {
            this.active.sql = sql;
            delete this.active.selection;
        }
    }

    // Keep a selected SQL fragment with its draft, without treating selection as an edit.
    rememberSelection() {
        const selection = getSelection();
        const editor = this.ui.editor;
        if (!this.state || !editor.contains(selection.anchorNode) || !editor.contains(selection.focusNode)) return;
        const item = this.active;
        if (selection.isCollapsed) {
            if (!item.selection) return;
            delete item.selection;
        } else {
            const range = selection.getRangeAt(0);
            const before = range.cloneRange();
            before.selectNodeContents(editor);
            before.setEnd(range.startContainer, range.startOffset);
            const part = selection.toString();
            const start = item.sql.indexOf(part, before.toString().length);
            if (start < 0 || !part) return;
            item.selection = [start, start + part.length];
        }
        this.persist();
    }

    draw() {
        $("#query-name").textContent = title(this.active);
        $("#current").title = this.narrow.matches ? "Switch query" : "Edit query name and note";
        $("#current").setAttribute("aria-label", (this.narrow.matches ? "Queries, current " : "Edit query, ") + title(this.active));
        $("#count").textContent = this.state.queries.length;
        $("#save-query").textContent = this.active.name ? "Save as…" : "Save query";
        $("#note").hidden = !this.active.note;
        $("#note").textContent = this.active.note;
        $("#note").title = this.active.note;
        $("#restore").hidden = !this.state.removed;
        if (this.state.removed) $("#restore span").textContent = "Removed “" + title(this.state.removed.query) + "”";
        const drafts = $("#drafts");
        drafts.replaceChildren();
        this.state.queries.forEach((query, index) => {
            const button = document.createElement("button");
            button.className = "draft";
            button.title = title(query);
            button.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2h8l4 4v12H4z M11 2v5h5M7 11h6M7 14h4"/></svg><span><strong></strong></span>';
            button.querySelector("strong").textContent = title(query);
            if (query.note) {
                const note = document.createElement("small");
                note.textContent = query.note;
                button.querySelector("span").append(note);
            }
            if (this.state.current === index) button.setAttribute("aria-current", "true");
            button.addEventListener("click", () => {
                $("#chooser").close();
                this.capture();
                this.state.current = index;
                this.display();
                this.persist();
            });
            drafts.append(button);
        });
        this.reveal();
    }

    reveal() {
        const selected = $("#drafts [aria-current]");
        if (selected && selected.offsetWidth) selected.scrollIntoView({ block: "nearest" });
    }

    display() {
        const { editor, result, status, commandbar } = this.ui;
        this.draw();
        result.clear();
        status.info("Run SQL query to see the results");
        commandbar.classList.remove("sqlime-disabled");
        editor.textContent = this.active.sql;
        editor.scrollTop = 0;
        if (!this.narrow.matches) editor.focus();
        const range = this.active.selection;
        if (Array.isArray(range) && editor.firstChild && Number.isInteger(range[0]) &&
            Number.isInteger(range[1]) && range[0] >= 0 && range[0] <= range[1] &&
            range[1] <= this.active.sql.length) {
            getSelection().setBaseAndExtent(editor.firstChild, range[0], editor.firstChild, range[1]);
        }
    }

    add(query) {
        this.state.current = this.state.queries.push(query) - 1;
    }

    remove() {
        const index = this.state.current;
        const [query] = this.state.queries.splice(index, 1);
        const empty = !this.state.queries.length;
        this.state.removed = { query, index, empty };
        if (empty) this.add(blank());
        else this.state.current = Math.min(index, this.state.queries.length - 1);
        this.display();
        this.persist();
    }

    undo() {
        const { query, index, empty } = this.state.removed;
        const first = this.state.queries[0];
        if (empty && !first.name && !first.note && !first.sql) this.state.queries.shift();
        this.state.queries.splice(index, 0, query);
        this.state.current = index;
        delete this.state.removed;
        this.display();
        this.persist();
    }

    edit(mode) {
        this.mode = mode;
        const name = $("#name-input");
        name.setCustomValidity("");
        name.value = mode === "edit" ? this.active.name : "";
        $("#note-input").value = mode === "new" ? "" : this.active.note;
        const copying = mode === "save" && this.active.name;
        $("#form-title").textContent = mode === "new" ? "New blank query"
            : mode === "edit" ? "Edit query" : copying ? "Save as new query" : "Save query";
        $("#properties .primary").textContent = mode === "new" ? "Create query"
            : mode === "edit" ? "Save changes" : copying ? "Save copy" : "Save query";
        $("#properties").showModal();
        name.select();
    }

    saveProperties() {
        const field = $("#name-input");
        const name = field.value.trim();
        const create = this.mode === "new" || (this.mode === "save" && this.active.name);
        const taken = this.state.queries.some((q, i) => q.name === name && (create || i !== this.state.current));
        if (!name || taken) {
            field.setCustomValidity(!name ? "Enter a query name." : "Choose a different query name.");
            field.reportValidity();
            return;
        }
        this.capture();
        const note = $("#note-input").value;
        $("#properties").close();
        if (create) this.add(this.mode === "new" ? blank() : { ...this.active });
        Object.assign(this.active, { name, note });
        if (this.mode === "new") this.display();
        else this.draw();
        this.persist();
    }

    action(action) {
        $("#actions").close();
        $("#chooser").close();
        this.capture();
        switch (action) {
            case "remove": return this.remove();
            case "sql": return download(title(this.active) + ".sql", "text/plain;charset=utf-8", this.active.sql);
            default: this.edit(action);
        }
    }

    export() {
        this.capture();
        const { name, queries, current } = this.state;
        const file = {
            format: "sqlime-workspace-v1",
            database: { name, base64: encode(this.image) },
            queries,
            current,
        };
        download(name + ".workspace.json", "application/json;charset=utf-8", JSON.stringify(file, null, 2));
        $("#manage").close();
    }

    async import(file) {
        if (!file) return;
        const error = $("#import-error");
        error.hidden = true;
        try {
            const data = readWorkspace(await file.text());
            if (this.hasWork && !confirm("Replace the current database and queries with this workspace?")) return;
            await this.onOpen(data);
            $("#manage").close();
        } catch {
            if (!$("#manage").open) $("#manage").showModal();
            error.textContent = "Could not open this file. Choose a Sqlime workspace JSON file.";
            error.hidden = false;
        }
    }

    layout() {
        if (this.narrow.matches) {
            $("#toolbar-slot").append(this.ui.toolbar);
            $("#query-slot").append($("#queries"));
        } else {
            $("#chooser").close();
            $("#files").prepend(this.ui.toolbar);
            $("#rail").append($("#queries"));
        }
        if (this.state) this.draw();
    }

    listen() {
        const editor = this.ui.editor;
        editor.addEventListener("input", () => {
            if (!this.state) return;
            this.capture();
            this.persist();
        });
        // Tab indents SQL. Escape and Shift+Tab let keyboard users leave the editor.
        editor.addEventListener("keydown", event => {
            if (event.key === "Escape") $("#save-query").focus();
        });
        document.addEventListener("selectionchange", () => this.rememberSelection());
        $("#current").onclick = () => {
            if (!this.narrow.matches) return this.edit("edit");
            $("#chooser").showModal();
            this.reveal();
        };
        $("#more").onclick = () => {
            $("#action-title").textContent = title(this.active);
            $("#actions").showModal();
        };
        $("#workspace").onclick = () => {
            const n = this.state.queries.length;
            const state = this.inTransaction ? "Last committed data" : $("#save-state").textContent;
            $("#summary").textContent = this.state.name + " · " + n + (n === 1 ? " query" : " queries") +
                (state ? " · " + state : "");
            $("#import-error").hidden = true;
            $("#manage").showModal();
        };
        $("#export").onclick = () => this.export();
        $("#import").onclick = () => $("#workspace-file").click();
        $("#workspace-file").onchange = event => {
            this.import(event.target.files[0]);
            event.target.value = "";
        };
        for (const button of document.querySelectorAll("[data-query]")) {
            button.onclick = () => this.action(button.dataset.query);
        }
        $("#undo").onclick = () => this.undo();
        $("#name-input").oninput = event => event.target.setCustomValidity("");
        $("#query-form").onsubmit = event => {
            event.preventDefault();
            this.saveProperties();
        };
        for (const button of document.querySelectorAll(".dismiss, [data-cancel]")) {
            button.onclick = () => button.closest("dialog").close();
        }
    }
}
