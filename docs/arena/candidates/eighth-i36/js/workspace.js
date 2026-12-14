// Local workspaces hold the editable text, including the scratch buffer, and
// the last committed SQLite image. Only the native editor owns live SQL.
const storageKey = "sqlime.workspace:" + new URL(".", location.href).pathname;
const format = "sqlime-workspace-v1";
const $ = (selector) => document.querySelector(selector);
const phone = matchMedia("(max-width: 48rem)");

function readWorkspace(json) {
    const data = JSON.parse(json);
    if (data?.format !== format || !Array.isArray(data.queries) ||
        typeof data.scratch !== "string" || typeof data.database?.name !== "string" ||
        typeof data.database.sqliteBase64 !== "string" ||
        !data.queries.every(q => Number.isSafeInteger(q?.id) && q.id > 0 &&
            typeof q.name === "string" && q.name.trim() &&
            typeof q.sql === "string" && typeof q.note === "string") ||
        (data.activeId !== 0 && !data.queries.some(q => q.id === data.activeId))) {
        throw new Error("Choose a Sqlime workspace JSON file.");
    }
    return data;
}

function databaseBytes(data) {
    const base64 = data.database.sqliteBase64;
    return base64 ? Uint8Array.from(atob(base64), c => c.charCodeAt(0)).buffer : null;
}

function databaseImage(database) {
    if (!database.db.selectValue("PRAGMA page_count")) return "";
    const bytes = database.capi.sqlite3_js_db_export(database.db.pointer);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 32768) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
    }
    return btoa(binary);
}

function download(filename, text, type) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = filename.replace(/[\\/:*?"<>|]/g, "_");
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

class Workspace {
    constructor(ui, onImport) {
        this.ui = ui;
        this.list = $("#query-list");
        this.dialog = $("#query-dialog");
        this.name = $("#query-name");
        this.note = $("#query-description");
        this.picker = $("#queries");
        this.files = $("#file-dialog");

        const layout = () => {
            const prefix = phone.matches ? "#mobile-" : "#desktop-";
            if (!phone.matches) {
                this.picker.close();
                this.files.close();
            }
            $(prefix + "list").append(this.list);
            $(prefix + "tools").append(ui.toolbar);
            $(prefix + "transfer").append($("#transfer"));
        };
        layout();
        phone.addEventListener("change", layout);

        $("#files").onclick = () => this.files.showModal();
        $("#switch-query").onclick = () => {
            this.picker.showModal();
            this.list.querySelector("[aria-current]")?.focus();
        };
        ui.editor.addEventListener("leave", () => {
            ui.buttons.execute.focus();
        });
        this.list.addEventListener("keydown", event => {
            const next = event.key === "ArrowDown" ? event.target.nextElementSibling :
                event.key === "ArrowUp" ? event.target.previousElementSibling : null;
            if (next) {
                event.preventDefault();
                next.focus();
            }
        });
        document.querySelectorAll("[data-close]").forEach(button => {
            button.onclick = () => button.closest("dialog").close();
        });
        document.querySelectorAll("[data-new]").forEach(button => {
            button.onclick = () => this.edit(true);
        });
        $("#edit-query").onclick = () => this.edit(false);
        this.name.oninput = () => this.name.setCustomValidity("");
        $("#copy-current").onchange = () => this.showKeepOption();
        $("#query-form").onsubmit = event => {
            event.preventDefault();
            this.submit();
        };
        $("#remove-query").onclick = () => this.remove();
        $("#undo").onclick = () => this.undo();
        $("#dismiss").onclick = () => $("#notice").hidden = true;
        ui.editor.addEventListener("input", () => {
            if (!this.data) return;
            this.capture();
            this.updatePreview();
            this.persist();
        });
        $("#download-sql").onclick = () => {
            const name = this.active?.name || "Scratch";
            download(name.replace(/\.sql$/i, "") + ".sql", ui.editor.value, "application/sql;charset=utf-8");
        };
        $("#export-workspace").onclick = () => {
            this.files.close();
            if (!this.data) return;
            this.capture();
            const file = this.data.database.name + ".workspace.json";
            download(file, JSON.stringify(this.data, null, 2), "application/json;charset=utf-8");
            if (this.inTransaction) this.notify("Exported with the last committed database.");
        };
        $("#open-workspace").onclick = () => $("#workspace-file").click();
        $("#workspace-file").onchange = event => {
            const file = event.target.files[0];
            event.target.value = "";
            if (file) this.importFile(file, onImport);
        };
        this.onImport = onImport;
    }

    async importFile(file, onImport = this.onImport) {
        this.files.close();
        try {
            const data = readWorkspace(await file.text());
            data.source = "";
            await onImport(data);
            this.notify("Opened " + data.database.name + " · " + data.queries.length +
                (data.queries.length === 1 ? " query" : " queries"));
        } catch (error) {
            this.notify("Could not open workspace. Choose a valid Sqlime JSON file.");
        }
    }

    stored() {
        const json = localStorage.getItem(storageKey);
        return json ? readWorkspace(json) : null;
    }

    get active() {
        return this.data.queries.find(item => item.id === this.data.activeId);
    }

    // A newly opened source uses the native first-table preview. Never
    // replace an existing named query with that generated preview.
    open(database, data, source = "") {
        const previous = this.data;
        this.data = data || {
            format,
            database: { name: database.name, sqliteBase64: "" },
            source,
            scratch: database.query || "",
            queries: previous?.queries || [],
            activeId: 0,
        };
        this.removed = null;
        this.inTransaction = false;
        $("#notice").hidden = true;
        this.render();
        if (!data) this.committed(database);
        else this.persist();
    }

    // Take a database snapshot after execution, never on query navigation.
    // If an explicit transaction is open, keep the previous committed bytes.
    committed(database) {
        this.capture();
        this.inTransaction = !database.capi.sqlite3_get_autocommit(database.db.pointer);
        try {
            if (!this.inTransaction) this.data.database.sqliteBase64 = databaseImage(database);
            this.persist();
        } catch (error) {
            this.notify("Unable to save the current database. " + error.message);
        }
    }

    renameDatabase(name) {
        this.data.database.name = name;
        this.persist();
    }

    capture() {
        const sql = this.ui.editor.value;
        if (this.active) this.active.sql = sql;
        else this.data.scratch = sql;
    }

    persist() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(this.data));
            $("#persistence").textContent = this.inTransaction ? "Transaction open" : "Saved locally";
            $("#persistence").classList.toggle("pending", this.inTransaction);
        } catch {
            $("#persistence").textContent = "Not saved";
            this.notify("Local storage is full or unavailable. Export the workspace to keep your work.");
        }
    }

    notify(message, canUndo = false) {
        $("#notice span").textContent = message;
        $("#undo").hidden = !canUndo;
        $("#notice").hidden = false;
    }

    render() {
        const current = this.active;
        const name = current?.name || "Scratch";
        this.initialSQL = current ? current.sql : this.data.scratch;
        this.ui.editor.value = this.initialSQL;
        this.ui.editor.scrollTop = 0;
        $("#query-title").textContent = name;
        $("#switch-query span").textContent = name;
        $("#switch-query").setAttribute("aria-label", "Switch queries · " + name);
        $("#edit-query").hidden = !current;
        const note = current?.note || "";
        $("#query-note").open = false;
        $("#query-note").hidden = !note;
        $("#query-note summary span").textContent = note.trim().split("\n")[0];
        $("#query-note div").textContent = note;
        this.list.replaceChildren();
        const scratch = { id: 0, name: "Scratch", sql: this.data.scratch };
        for (const item of [scratch, ...this.data.queries]) {
            const button = document.createElement("button");
            const title = document.createElement("span");
            const preview = document.createElement("small");
            button.type = "button";
            title.textContent = item.name;
            preview.textContent = item.sql.trim() || "Empty query";
            button.setAttribute("aria-label", item.name);
            button.title = item.name;
            button.append(title, preview);
            button.onclick = () => {
                this.picker.close();
                this.capture();
                this.select(item.id);
            };
            if (item.id === this.data.activeId) button.setAttribute("aria-current", "true");
            this.list.append(button);
        }
    }

    updatePreview() {
        const preview = this.list.querySelector("[aria-current] small");
        preview.textContent = this.ui.editor.value.trim() || "Empty query";
    }

    select(id) {
        this.data.activeId = id;
        this.render();
        this.persist();
        this.ui.result.clear();
        this.ui.status.info("Run SQL query to see the results");
        this.ui.commandbar.classList.remove("sqlime-disabled");
        if (!phone.matches) this.ui.editor.focus();
    }

    edit(creating) {
        if (!this.data) return;
        this.capture();
        this.creating = creating;
        this.name.setCustomValidity("");
        this.name.value = creating ? "" : this.active.name;
        this.note.value = creating ? "" : this.active.note;
        $("#query-heading").textContent = creating ? "New query" : "Edit query";
        $("#save-query").textContent = creating ? "Create query" : "Save changes";
        $("#remove-query").hidden = creating;
        $("#copy-current").checked = true;
        $("#copy-option").hidden = !creating || !this.ui.editor.value;
        this.showKeepOption();
        this.dialog.showModal();
        this.name.select();
    }

    showKeepOption() {
        const changed = this.active && this.initialSQL !== this.active.sql;
        $("#keep-option").hidden = !this.creating || !changed || !$("#copy-current").checked;
        $("#keep-previous").checked = true;
        $("#keep-option span").textContent = "Keep the previous SQL in “" + this.active?.name + "”";
    }

    submit() {
        const name = this.name.value.trim();
        if (!name) {
            this.name.setCustomValidity("Enter a query name.");
            this.name.reportValidity();
            return;
        }
        const note = this.note.value;
        if (this.creating) {
            const id = Math.max(0, this.removed?.item.id || 0, ...this.data.queries.map(q => q.id)) + 1;
            const sql = $("#copy-current").checked ? this.ui.editor.value : "";
            if (!$("#keep-option").hidden && $("#keep-previous").checked) {
                this.active.sql = this.initialSQL;
            }
            this.data.queries.push({ id, name, note, sql });
            this.dialog.close();
            this.select(id);
        } else {
            Object.assign(this.active, { name, note });
            this.dialog.close();
            this.render();
            this.persist();
        }
    }

    remove() {
        const item = this.active;
        const index = this.data.queries.indexOf(item);
        this.removed = { item, index };
        this.data.queries.splice(index, 1);
        this.dialog.close();
        const next = this.data.queries[index] || this.data.queries[index - 1];
        this.select(next?.id || 0);
        this.notify("Removed “" + item.name + "”", true);
        $("#undo").focus();
    }

    undo() {
        const { item, index } = this.removed;
        this.capture();
        this.data.queries.splice(index, 0, item);
        this.removed = null;
        $("#notice").hidden = true;
        this.select(item.id);
    }
}

export { Workspace, databaseBytes };
