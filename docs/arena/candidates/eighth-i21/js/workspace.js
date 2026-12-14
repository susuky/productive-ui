// A workspace pairs one SQLite image with an ordered collection of drafts.
import { editorText } from "./components/sqlime-editor.js";
import { DatabasePath } from "./db-path.js";
import manager from "./sqlite/manager.js";

const key = "sqlime.workspace." + new URL(".", location.href).pathname;
const el = id => document.getElementById(id);
const phone = matchMedia("(max-width: 799px)");
const title = q => q.name || "Untitled query";
const blank = id => ({ id, name: "", sql: "", note: "" });
const format = "Sqlime workspace";

function encodeDatabase(db) {
    const bytes = db.capi.sqlite3_js_db_export(db.db.pointer);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 16384) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
    }
    return btoa(binary);
}

async function readWorkspace(source) {
    const data = JSON.parse(source);
    if (data.format !== format || !Array.isArray(data.queries) ||
        !data.queries.some(q => q.id === data.currentId) ||
        !data.queries.every(q => Number.isInteger(q.id) &&
            [q.name, q.note, q.sql].every(v => typeof v === "string")) ||
        typeof data.database.name !== "string" || !data.database.base64) {
        throw new Error("Choose a Sqlime workspace JSON file.");
    }
    const bytes = Uint8Array.from(atob(data.database.base64), c => c.charCodeAt(0));
    const db = await manager.init(data.database.name, new DatabasePath(bytes.buffer));
    return { data, db };
}

function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type: type + ";charset=utf-8" }));
    const link = document.createElement("a");
    link.download = name.replace(/[\\/:*?"<>|]/g, "_");
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function createWorkspace(ui, onRestore) {
    const editor = ui.editor;
    const note = el("note");
    const search = el("search");
    const list = el("queries");
    const picker = el("library-dialog");
    const files = el("files");
    const actions = el("actions-dialog");
    const naming = el("naming");
    const nameField = el("query-name");
    const removed = [];
    let data, db, current, nextId, renaming, changedDB, openTransaction;

    async function restore() {
        const text = localStorage.getItem(key);
        if (!text) return false;
        const saved = await readWorkspace(text);
        onRestore(saved.db, saved.data);
        return true;
    }

    function attach(database, saved = null) {
        db = database;
        removed.length = 0;
        if (saved) {
            data = saved;
        } else {
            const q = blank(1);
            q.sql = editor.value;
            data = { format, database: {}, queries: [q], currentId: 1 };
        }
        current = data.queries.find(q => q.id === data.currentId);
        nextId = Math.max(...data.queries.map(q => q.id)) + 1;
        search.value = "";
        changedDB = !saved;
        openTransaction = false;
        el("create").disabled = el("phone-create").disabled = false;
        for (const button of document.querySelectorAll("#query-actions button, #switcher, #more")) {
            button.disabled = false;
        }
        renderQuery(!!saved);
        persist();
    }

    // A different database opened from the native file toolbar becomes the
    // target for the current drafts. No statement runs during that change.
    function useDatabase(database) {
        if (!current || !(current.name || current.note || current.edited || data.queries.length > 1)) return false;
        db = database;
        changedDB = true;
        openTransaction = false;
        renderQuery(true);
        persist();
        return true;
    }

    function snapshot() {
        if (changedDB) {
            data.database.base64 = encodeDatabase(db);
            changedDB = false;
        }
        data.database.name = db.name;
        return data;
    }

    function message(text, failure = false) {
        el("save-state").textContent = text;
        el("save-state").classList.toggle("failed", failure);
        el("retry").hidden = !failure;
    }

    function persist() {
        if (!data) return;
        try {
            localStorage.setItem(key, JSON.stringify(snapshot()));
            const text = openTransaction ? "Transaction open · committed data saved" : "Saved locally";
            if (el("save-state").textContent !== text) message(text);
        } catch {
            message("Local save failed · export a copy", true);
        }
    }

    function executed(database) {
        if (database !== db) return;
        openTransaction = !db.capi.sqlite3_get_autocommit(db.db.pointer);
        changedDB = !openTransaction;
        capture();
        persist();
    }

    function capture() {
        current.sql = editor.value;
        current.note = note.value;
    }

    function storeSelection() {
        if (!current || document.activeElement !== editor) return;
        const s = getSelection();
        if (!s.rangeCount || !editor.contains(s.anchorNode) || !editor.contains(s.focusNode)) return;
        const offset = (node, index) => {
            const range = document.createRange();
            range.selectNodeContents(editor);
            range.setEnd(node, index);
            return editorText(range.cloneContents()).length;
        };
        const anchor = offset(s.anchorNode, s.anchorOffset);
        const focus = offset(s.focusNode, s.focusOffset);
        if (current.selection?.anchor === anchor && current.selection?.focus === focus) return;
        current.selection = { anchor, focus };
        persist();
    }

    function restoreSelection() {
        if (phone.matches) return;
        HTMLElement.prototype.focus.call(editor, { preventScroll: true });
        const node = editor.firstChild;
        if (!node) return;
        const at = n => Number.isInteger(n) ? Math.max(0, Math.min(n, node.length)) : node.length;
        getSelection().setBaseAndExtent(node, at(current.selection?.anchor), node, at(current.selection?.focus));
    }

    function renderQuery(loadText) {
        const text = title(current);
        el("query-title").textContent = el("mobile-title").textContent = text;
        el("switcher").setAttribute("aria-label", "Switch queries · " + text);
        el("action-title").textContent = text;
        el("create").textContent = current.name ? "+ New query" : "Save query";
        el("phone-create").textContent = current.name ? "+ New" : "Save query";
        const last = removed.at(-1);
        el("removed").textContent = last ? "Removed “" + title(last.query) + "”" : "";
        el("undo").hidden = !last;
        renderList();
        if (loadText) {
            editor.value = current.sql;
            note.value = current.note;
            ui.result.clear();
            ui.status.info("Run SQL query to see the results");
            ui.commandbar.classList.remove("sqlime-disabled");
            restoreSelection();
            editor.scrollTop = current.scrollTop || 0;
        } else {
            note.value = current.note;
        }
    }

    function describe(button, query) {
        const excerpt = query.note.trim() || query.sql.trim() || "Empty query";
        button.querySelector("strong").textContent = title(query);
        const preview = button.querySelector("small");
        preview.textContent = excerpt.replace(/\s+/g, " ");
        preview.classList.toggle("with-note", !!query.note.trim());
        button.title = title(query) + "\n" + excerpt;
    }

    function renderList() {
        const filter = search.value.toLocaleLowerCase().trim();
        el("count").textContent = data.queries.length;
        list.replaceChildren();
        for (const [index, q] of data.queries.entries()) {
            if (![title(q), q.sql, q.note].some(v => v.toLocaleLowerCase().includes(filter))) continue;
            const button = document.createElement("button");
            button.className = "draft";
            button.innerHTML = '<span aria-hidden="true"></span><strong></strong><small></small>';
            button.querySelector("span").textContent = String(index + 1).padStart(2, "0");
            if (q === current) button.setAttribute("aria-current", "true");
            describe(button, q);
            button.onclick = () => {
                if (picker.open) picker.close();
                if (q !== current) {
                    capture();
                    select(q);
                }
            };
            list.append(button);
        }
        if (!list.childElementCount) list.textContent = "No matching queries";
        el("clear-filter").hidden = !filter;
    }

    function select(q) {
        data.currentId = q.id;
        current = q;
        renderQuery(true);
        persist();
        if (phone.matches) el("switcher").focus();
        else list.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
    }

    function edit() {
        if (!current) return;
        current.edited = true;
        capture();
        persist();
        if (search.value) renderList();
        else describe(list.querySelector("[aria-current]"), current);
    }

    editor.addEventListener("input", edit);
    note.addEventListener("input", edit);
    editor.addEventListener("scroll", () => {
        if (current) current.scrollTop = editor.scrollTop;
    });
    document.addEventListener("selectionchange", storeSelection);
    search.oninput = renderList;
    el("clear-filter").onclick = () => {
        search.value = "";
        renderList();
        search.focus();
    };
    el("retry").onclick = persist;

    function nameQuery(rename) {
        if (actions.open) actions.close();
        if (picker.open) picker.close();
        renaming = rename;
        capture();
        nameField.setCustomValidity("");
        nameField.value = rename ? current.name : "";
        el("naming-title").textContent = rename ? "Rename query" : current.name ? "New query" : "Save query";
        el("submit-name").textContent = rename ? "Rename" : "Save query";
        el("copy-row").hidden = rename || !current.name;
        el("copy").checked = true;
        el("new-note-label").hidden = rename;
        el("new-note").value = current.name ? "" : current.note;
        naming.showModal();
        nameField.select();
    }
    el("create").onclick = el("phone-create").onclick = () => nameQuery(false);
    el("rename").onclick = () => nameQuery(true);
    nameField.oninput = () => nameField.setCustomValidity("");
    el("query-form").onsubmit = event => {
        event.preventDefault();
        const name = nameField.value.trim();
        if (!name) {
            nameField.setCustomValidity("Enter a query name.");
            nameField.reportValidity();
            return;
        }
        naming.close();
        search.value = "";
        if (renaming || !current.name) {
            current.name = name;
            if (!renaming) current.note = el("new-note").value;
            renderQuery(false);
            persist();
        } else {
            const q = { id: nextId++, name, note: el("new-note").value,
                sql: el("copy").checked ? current.sql : "" };
            data.queries.push(q);
            select(q);
        }
    };

    el("remove").onclick = () => {
        if (actions.open) actions.close();
        capture();
        const index = data.queries.indexOf(current);
        data.queries.splice(index, 1);
        removed.push({ query: current, index });
        if (!data.queries.length) data.queries.push(blank(nextId++));
        search.value = "";
        select(data.queries[index] || data.queries.at(-1));
        el("undo").focus();
    };
    el("undo").onclick = () => {
        capture();
        const { query, index } = removed.pop();
        if (data.queries.length === 1 && !current.name && !current.sql && !current.note) data.queries.pop();
        data.queries.splice(index, 0, query);
        search.value = "";
        select(query);
    };

    el("download-sql").onclick = () => {
        capture();
        download(title(current).replace(/\.sql$/i, "") + ".sql", current.sql, "text/plain");
        if (actions.open) actions.close();
    };
    el("export").onclick = () => {
        capture();
        try {
            download(db.name + ".json", JSON.stringify(snapshot(), null, 2), "application/json");
            files.close();
        } catch {
            el("summary").textContent = "Export failed. Retry after closing the transaction.";
        }
    };

    async function importFile(file) {
        try {
            const saved = await readWorkspace(await file.text());
            if (current && (data.queries.length > 1 || current.sql || current.name || current.note) &&
                !confirm("Replace this workspace with " + saved.db.name + " and all its queries?")) {
                saved.db.db.close();
                return;
            }
            if (files.open) files.close();
            history.pushState(null, "", "./");
            onRestore(saved.db, saved.data);
        } catch {
            const error = "Could not open this file. Choose a Sqlime workspace JSON file.";
            if (files.open) el("summary").textContent = error;
            else ui.status.error(error);
        }
    }
    el("import").onclick = () => el("json-file").click();
    el("json-file").onchange = event => {
        const file = event.target.files[0];
        if (file) importFile(file);
        event.target.value = "";
    };
    el("workspace").onclick = () => {
        const n = data?.queries.length;
        el("summary").textContent = data ? db.name + " · " + n + (n === 1 ? " query" : " queries") +
            (openTransaction ? " · Only committed changes will be exported." : "") : "Open a database or workspace.";
        el("export").disabled = !data;
        files.showModal();
    };
    ui.toolbar.addEventListener("open-file", () => files.close());
    ui.toolbar.addEventListener("open-url", () => files.close());
    el("switcher").onclick = () => {
        picker.showModal();
        list.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
    };
    el("more").onclick = () => actions.showModal();
    for (const dialog of document.querySelectorAll("dialog")) {
        dialog.querySelector(".close").onclick = () => dialog.close();
        dialog.addEventListener("click", event => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
        });
    }

    function layout() {
        if (!phone.matches) {
            actions.close();
            picker.close();
        }
        (phone.matches ? picker : el("shelf")).append(el("library"));
        (phone.matches ? actions : el("desktop-actions")).append(el("query-actions"));
        el(phone.matches ? "phone-tools" : "desktop-tools").append(ui.toolbar);
    }
    for (const button of document.querySelectorAll("#query-actions button, #switcher, #more")) {
        button.disabled = true;
    }
    layout();
    phone.addEventListener("change", layout);
    return { attach, restore, executed, persist, importFile, useDatabase,
        reset() {
            current = data = null;
            localStorage.removeItem(key);
        } };
}
