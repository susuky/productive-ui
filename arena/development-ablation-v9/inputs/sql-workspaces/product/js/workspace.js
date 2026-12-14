// The active draft belongs to Sqlime's editor. Only database operations
// replace the committed SQLite image stored alongside the drafts.
import { MESSAGES } from "./sqlite/db.js";

const byId = id => document.getElementById(id);
const mobile = matchMedia("(max-width: 750px)");
const blank = id => ({ id, name: "", sql: "", note: "" });
const title = query => query.name || "Untitled";
const label = count => count + (count === 1 ? " query" : " queries");

function connect() {
    const directory = new URL(".", location).pathname;
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("sqlime.workspace:" + directory, 1);
        request.onupgradeneeded = () => request.result.createObjectStore("workspace");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}

function download(filename, value, type) {
    const url = URL.createObjectURL(new Blob([value], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename.replace(/[\\/:*?"<>|]/g, "_");
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
}

function encode(bytes) {
    let value = "";
    for (let i = 0; i < bytes.length; i += 32768) {
        value += String.fromCharCode(...bytes.subarray(i, i + 32768));
    }
    return btoa(value);
}

function parseWorkspace(text) {
    const data = JSON.parse(text);
    if (data?.format !== "sqlime" || data.version !== 1 ||
        typeof data.database?.name !== "string" || typeof data.database.base64 !== "string" ||
        !Array.isArray(data.queries) || !data.queries.some(q => q.id === data.currentQueryId) ||
        !data.queries.every(q => Number.isSafeInteger(q.id) && typeof q.name === "string" &&
            typeof q.sql === "string" && typeof q.note === "string") ||
        new Set(data.queries.map(q => q.id)).size !== data.queries.length) {
        throw new Error("Choose a Sqlime workspace JSON file.");
    }
    const bytes = Uint8Array.from(atob(data.database.base64), char => char.charCodeAt(0));
    return { name: data.database.name, bytes, queries: data.queries, currentQueryId: data.currentQueryId };
}

class Workspace {
    constructor(ui, restore) {
        this.ui = ui;
        this.editor = ui.editor;
        this.restore = restore;
        this.writes = 0;
        this.bindControls();
    }

    async read() {
        this.store = await connect();
        return new Promise((resolve, reject) => {
            const tx = this.store.transaction("workspace");
            const row = tx.objectStore("workspace");
            const drafts = row.get("drafts");
            const image = row.get("image");
            tx.oncomplete = () => resolve(drafts.result && { ...drafts.result, bytes: image.result });
            tx.onabort = () => reject(tx.error);
        });
    }

    attach(database, snapshot = null, source = "") {
        this.database = database;
        this.source = source;
        this.queries = snapshot?.queries || [{ ...blank(1), sql: this.editor.value }];
        this.active = this.queries.find(q => q.id === snapshot?.currentQueryId) || this.queries[0];
        this.trash = snapshot?.trash || [];
        this.nextId = Math.max(...this.queries.map(q => q.id), ...this.trash.map(t => t.query.id)) + 1;
        byId("filter").value = "";
        byId("feedback").hidden = true;
        if (snapshot) this.showDraft();
        this.render();
        this.checkpoint();
    }

    capture() {
        if (this.active) this.active.sql = this.editor.value;
    }

    // Keep the last committed image while a transaction spans several runs.
    checkpoint() {
        if (!this.database) return;
        this.capture();
        const { capi, db } = this.database;
        this.inTransaction = !capi.sqlite3_get_autocommit(db.pointer);
        if (!this.inTransaction) this.bytes = capi.sqlite3_js_db_export(db.pointer);
        this.persist(true);
    }

    persist(imageChanged = false) {
        if (!this.active) return;
        const write = ++this.writes;
        const failed = () => {
            if (write !== this.writes) return;
            byId("persistence").textContent = "Not saved";
            this.message("Local save failed. Export your workspace or free up browser storage.", async () => {
                if (!this.store) this.store = await connect();
                this.persist(true);
            });
            this.saveFailed = true;
        };
        if (!this.store) return failed();
        try {
            const tx = this.store.transaction("workspace", "readwrite");
            const row = tx.objectStore("workspace");
            row.put({
                name: this.database.name, source: this.source, queries: this.queries,
                currentQueryId: this.active.id, trash: this.trash,
            }, "drafts");
            if (imageChanged || this.saveFailed) row.put(this.bytes, "image");
            tx.onabort = failed;
            tx.oncomplete = () => {
                if (write !== this.writes) return;
                if (this.saveFailed) byId("feedback").hidden = true;
                this.saveFailed = false;
                byId("persistence").textContent = this.inTransaction
                    ? "Transaction open · commit to save" : "✓ Saved locally";
            };
            byId("persistence").textContent = "Saving…";
        } catch {
            failed();
        }
    }

    message(text, retry) {
        byId("feedback").hidden = false;
        byId("problem").textContent = text;
        byId("retry").hidden = !retry;
        byId("retry").onclick = () => {
            byId("feedback").hidden = true;
            retry();
        };
    }

    rememberPosition() {
        const selection = window.getSelection();
        if (!this.active || !this.editor.contains(selection.anchorNode) ||
            !this.editor.contains(selection.focusNode)) return false;
        const offset = (node, index) => {
            const range = document.createRange();
            range.selectNodeContents(this.editor);
            range.setEnd(node, index);
            return this.editor.plainText(range.cloneContents()).length;
        };
        const start = offset(selection.anchorNode, selection.anchorOffset);
        const end = offset(selection.focusNode, selection.focusOffset);
        const old = this.active.position;
        if (old?.[0] === start && old?.[1] === end) return false;
        this.active.position = [start, end];
        return true;
    }

    showDraft() {
        const { editor, active } = this;
        editor.value = active.sql;
        this.ui.result.clear();
        this.ui.status.info(MESSAGES.invite);
        this.ui.commandbar.classList.remove("sqlime-disabled");
        if (!mobile.matches || active.position?.length) {
            editor.focus();
            if (editor.firstChild && active.position?.length === 2) {
                const [a, b] = active.position.map(x => Math.max(0, Math.min(x, active.sql.length)));
                window.getSelection().setBaseAndExtent(editor.firstChild, a, editor.firstChild, b);
            }
        }
        editor.scrollTop = active.scrollTop || 0;
    }

    select(query) {
        this.capture();
        if (byId("switcher").open) byId("switcher").close();
        if (this.active !== query) {
            this.active = query;
            this.showDraft();
        }
        this.render();
        this.persist();
    }

    renderList() {
        const list = byId("query-list");
        const filter = byId("filter");
        const match = filter.value.toLowerCase().trim();
        const items = this.queries.filter(q =>
            [title(q), q.sql, q.note].some(value => value.toLowerCase().includes(match)));
        byId("count").textContent = match ? items.length + "/" + this.queries.length : this.queries.length;
        filter.hidden = this.queries.length < 2 && !match;
        const rows = items.map(query => {
            const item = document.createElement("button");
            item.className = "draft";
            if (this.active === query) item.setAttribute("aria-current", "true");
            const name = document.createElement("strong");
            name.textContent = title(query);
            const preview = document.createElement("code");
            preview.textContent = query.sql.trim() || "Empty query";
            item.append(name, preview);
            if (query.note) {
                const note = document.createElement("span");
                note.textContent = query.note;
                item.append(note);
            }
            item.onclick = () => this.select(query);
            return item;
        });
        list.replaceChildren(...rows);
        if (!items.length) list.textContent = "No matching queries";
    }

    render() {
        this.renderList();
        const name = title(this.active);
        byId("current-name").textContent = name;
        byId("edit-query").setAttribute("aria-label", name + " · Edit query name and note");
        byId("current-note").hidden = !this.active.note;
        byId("current-note").textContent = this.active.note;
        byId("save-query").textContent = this.active.name ? "Save as" : "Save query";
        const removed = this.trash.at(-1);
        byId("recovery").hidden = !removed;
        byId("removed").textContent = removed ? "Removed “" + title(removed.query) + "”" : "";
    }

    describe(mode) {
        this.capture();
        this.mode = mode;
        const q = this.active;
        byId("form-title").textContent = {
            edit: "Edit query", copy: "Save as new query", name: "Save query", new: "New blank query"
        }[mode];
        byId("query-name").value = mode === "edit" ? q.name : "";
        byId("query-note").value = mode === "new" ? "" : q.note;
        byId("remove-query").hidden = mode !== "edit";
        byId("submit-query").textContent = mode === "edit" ? "Save changes" : "Save";
        byId("properties").showModal();
        byId("query-name").select();
    }

    submit() {
        const name = byId("query-name").value.trim();
        const note = byId("query-note").value;
        if (!name) return byId("query-name").focus();
        byId("properties").close();
        this.capture();
        const create = this.mode === "copy" || (this.mode === "new" &&
            (this.active.sql || this.active.name || this.active.note));
        if (create) {
            const query = this.mode === "copy" ? { ...this.active, id: this.nextId++ } : blank(this.nextId++);
            this.active = query;
            this.queries.push(query);
            if (this.mode === "new") this.showDraft();
        }
        this.active.name = name;
        this.active.note = note;
        this.ui.commandbar.classList.remove("sqlime-disabled");
        this.render();
        this.persist();
    }

    remove() {
        byId("properties").close();
        this.capture();
        const index = this.queries.indexOf(this.active);
        const entry = { query: this.active, index };
        this.trash.push(entry);
        this.queries.splice(index, 1);
        if (!this.queries.length) {
            entry.replacement = this.nextId++;
            this.queries.push(blank(entry.replacement));
        }
        this.select(this.queries[index] || this.queries.at(-1));
        byId("undo-remove").focus();
    }

    undoRemove() {
        this.capture();
        const { index, query, replacement } = this.trash.pop();
        this.queries = this.queries.filter(q => q.id !== replacement || q.name || q.sql || q.note);
        this.queries.splice(index, 0, query);
        this.select(query);
    }

    exportWorkspace() {
        this.capture();
        const data = {
            format: "sqlime", version: 1,
            database: { name: this.database.name, base64: encode(this.bytes) },
            queries: this.queries,
            currentQueryId: this.active.id,
        };
        download(this.database.name + ".sqlime.json", JSON.stringify(data, null, 2), "application/json");
        byId("files").close();
    }

    exportQuery() {
        this.capture();
        download(title(this.active) + ".sql", this.active.sql, "text/plain;charset=utf-8");
        byId("files").close();
    }

    async importWorkspace(file) {
        byId("files").close();
        try {
            const snapshot = parseWorkspace(await file.text());
            if (this.active && (this.active.sql || this.active.name || this.queries.length > 1 || this.database.tables.length || this.database.query) &&
                !confirm("Replace this workspace with “" + snapshot.name + "” and " + label(snapshot.queries.length) + "?")) return;
            await this.restore(snapshot);
            history.pushState(snapshot.name, "", "./");
        } catch {
            this.message("Could not open " + file.name + ". Choose a Sqlime workspace JSON file.", () => byId("json-file").click());
        }
    }

    bindControls() {
        const { editor, ui } = this;
        editor.addEventListener("input", () => {
            if (!this.active) return;
            this.capture();
            this.rememberPosition();
            this.persist();
            this.renderList();
        });
        document.addEventListener("selectionchange", () => {
            if (document.activeElement === editor && this.rememberPosition()) this.persist();
        });
        editor.addEventListener("scroll", () => {
            if (this.active && editor.scrollTop !== this.active.scrollTop) {
                this.active.scrollTop = editor.scrollTop;
                this.persist();
            }
        });
        byId("browse").onclick = () => {
            byId("switcher").append(byId("queries"));
            byId("switcher").showModal();
            byId("query-list").querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
        };
        byId("switcher").onclose = () => byId("rail").append(byId("queries"));
        byId("filter").oninput = () => this.renderList();
        byId("new-query").onclick = () => {
            byId("switcher").close();
            this.describe("new");
        };
        byId("save-query").onclick = () => this.describe(this.active.name ? "copy" : "name");
        byId("edit-query").onclick = byId("current-note").onclick = () => this.describe("edit");
        byId("draft-form").onsubmit = event => { event.preventDefault(); this.submit(); };
        byId("cancel").onclick = () => byId("properties").close();
        byId("remove-query").onclick = () => this.remove();
        byId("undo-remove").onclick = () => this.undoRemove();
        byId("dismiss").onclick = () => { this.trash = []; this.render(); this.persist(); byId("edit-query").focus(); };
        byId("workspace").onclick = () => {
            byId("scope").textContent = this.database.name + " · " + label(this.queries.length) +
                (this.inTransaction ? " · Last commit only" : "");
            if (mobile.matches) byId("mobile-tools").append(ui.toolbar);
            byId("files").showModal();
        };
        byId("files").onclose = () => byId("header-actions").prepend(ui.toolbar);
        byId("files").addEventListener("click", event => {
            if (event.target.closest("tool-bar button")) byId("files").close();
        });
        byId("export-workspace").onclick = () => this.exportWorkspace();
        byId("import-workspace").onclick = () => byId("json-file").click();
        byId("json-file").onchange = event => {
            const [file] = event.target.files;
            if (file) this.importWorkspace(file);
            event.target.value = "";
        };
        byId("export-query").onclick = byId("download").onclick = () => this.exportQuery();
        byId("clear-message").onclick = () => { byId("feedback").hidden = true; };
        document.querySelectorAll("dialog .close, #queries .close").forEach(button => {
            button.onclick = () => button.closest("dialog").close();
        });
        document.querySelectorAll("dialog").forEach(dialog => {
            dialog.addEventListener("click", event => {
                if (event.target !== dialog) return;
                const rect = dialog.getBoundingClientRect();
                if (event.clientX < rect.left || event.clientX > rect.right ||
                    event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
            });
        });
    }
}

export { Workspace };
