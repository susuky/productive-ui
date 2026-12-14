// Sqlime workspaces keep editor drafts separate from the last SQL sent to SQLite.
import { DatabasePath } from "./db-path.js";
import { readSQL } from "./components/sqlime-editor.js";
import { MESSAGES } from "./sqlite/db.js";

const key = "sqlime.workspace." + new URL(".", location.href).pathname;
const $ = selector => document.querySelector(selector);
const compact = matchMedia("(max-width: 52rem)");
const blank = id => ({ id, name: "", sql: "", note: "" });
const title = query => query.name || "Untitled";
const format = "sqlime-workspace-v1";

function download(name, type, data) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([data], { type }));
    link.download = name.replace(/[/\\?%*:|"<>]/g, "-");
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function databasePath(data) {
    if (!data.base64) return new DatabasePath("");
    const bytes = Uint8Array.fromBase64(data.base64);
    return new DatabasePath(bytes.buffer, "binary");
}

export function workspace(ui, openDatabase) {
    const { editor, status, result } = ui;
    const picker = $("#query-picker");
    const menu = $("#workspace-menu");
    const actions = $("#actions");
    const form = $("#query-form");
    const name = $("#query-name");
    const note = $("#query-note");
    const filter = $("#filter");
    const sync = $("#sync");
    let data, db, current, mode, entrySQL;
    let transaction = false;
    let undo = [];

    function persist() {
        if (!data) return;
        data.database.name = db.name;
        try {
            localStorage.setItem(key, JSON.stringify({ ...data, undo }));
            $("#write-error").hidden = true;
            const message = transaction ? "Uncommitted" : compact.matches ? "Saved" : "Saved locally";
            if (sync.textContent !== message) sync.textContent = message;
        } catch {
            sync.textContent = "";
            $("#write-error").hidden = false;
        }
    }

    // Keep the last committed image while a transaction is open.
    function snapshot(executedOn = db) {
        if (!db || executedOn !== db) return;
        transaction = !db.capi.sqlite3_get_autocommit(db.db.pointer);
        if (!transaction) {
            const pages = db.db.selectValue("PRAGMA main.page_count");
            data.database.base64 = pages ? db.capi.sqlite3_js_db_export(db.db.pointer).toBase64() : "";
        }
        persist();
    }

    function start(database, source) {
        const previous = data?.queries.filter(q => q.name || q.note || (q.sql && q.sql !== q.preview));
        db = database;
        const draft = blank(1 + Math.max(0, ...(previous || []).map(q => q.id)));
        draft.sql = editor.value;
        draft.preview = draft.sql;
        data = {
            format,
            database: { name: db.name, base64: "" },
            source,
            queries: [...(previous || []), draft],
            activeQueryId: draft.id,
        };
        undo = [];
        filter.value = "";
        current = draft;
        entrySQL = current.sql;
        snapshot();
        render();
    }

    async function load(saved, fromFile) {
        if (saved?.format !== format || !saved.queries.some(q => q.id === saved.activeQueryId) ||
            !saved.queries.every(q => Number.isInteger(q.id) &&
                [q.name, q.note, q.sql].every(value => typeof value === "string")) ||
            typeof saved.database.base64 !== "string") {
            throw new Error("Choose a Sqlime workspace JSON file.");
        }
        const database = await openDatabase(saved.database.name, databasePath(saved.database));
        if (!database) throw new Error("Could not open the workspace database.");
        db = database;
        transaction = false;
        const { undo: removed, ...workspace } = saved;
        data = workspace;
        undo = fromFile ? [] : removed || [];
        if (fromFile) {
            history.replaceState(null, "", location.pathname);
            data.source = "";
        }
        filter.value = "";
        activate(data.queries.find(q => q.id === data.activeQueryId));
    }

    async function resume(source) {
        const saved = JSON.parse(localStorage.getItem(key));
        if (!saved) return false;
        if (source && source !== saved.source) {
            data = saved;
            return false;
        }
        if (!saved.database.base64 && saved.database.name === "new.db" && !saved.undo?.length &&
            saved.queries.every(q => !q.name && !q.note && !q.sql)) return false;
        await load(saved, false);
        return true;
    }

    function renderList() {
        const search = filter.value.trim().toLowerCase();
        const list = $("#query-list");
        list.replaceChildren();
        $("#count").textContent = data.queries.length;
        $("#search-box").hidden = data.queries.length < 3 && !search;
        for (const query of data.queries) {
            if (![title(query), query.note, query.sql].some(v => v.toLowerCase().includes(search))) continue;
            const item = document.createElement("button");
            item.className = "query-item";
            item.setAttribute("aria-current", String(query === current));
            item.dataset.name = title(query);
            item.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h9l5 5v15H5ZM14 2v6h5M8 12l2 2-2 2m4 0h4"/></svg>
                <strong></strong><small></small>`;
            item.querySelector("strong").textContent = title(query);
            const snippet = query.note.trim() || query.sql.trim() || "Blank query";
            item.querySelector("small").textContent = snippet.replace(/\s+/g, " ");
            item.title = [title(query), query.note, query.sql].filter(Boolean).join("\n");
            item.onclick = () => {
                picker.close();
                if (current !== query) activate(query);
                else focusEditor();
            };
            list.append(item);
        }
        if (!list.children.length) {
            const clear = document.createElement("button");
            clear.className = "action";
            clear.textContent = "No matches · Clear search";
            clear.onclick = () => {
                filter.value = "";
                renderList();
                filter.focus();
            };
            list.append(clear);
        }
    }

    function render() {
        const text = title(current);
        $("#query-title").textContent = $("#mobile-title").textContent = text;
        $("#switch-query").setAttribute("aria-label", "Queries, current query " + text);
        $("#rename").setAttribute("aria-label", "Rename query " + text);
        $("#note-preview").textContent = current.note;
        $("#note-preview").hidden = !current.note.trim();
        $("#save-query").textContent = current.name ? "Save as" : "Save query";
        $("#save-query").title = current.name ? "Save current SQL as a new query" : "Name the current query";
        renderList();
        const removed = undo.at(-1);
        $("#removed").hidden = !removed || !!removed.dismissed;
        $("#restore-query").hidden = !removed;
        if (removed) {
            const target = title(removed.query);
            $("#removed-name").textContent = "Removed “" + target + "”";
            $("#restore-query").textContent = "Undo removal of “" + target + "”";
        }
    }

    function rememberSQL() {
        if (!current) return;
        const sql = editor.value;
        if (current.sql !== sql) {
            delete current.preview;
            current.sql = sql;
            persist();
            renderList();
        }
    }

    function rememberPosition() {
        if (!current) return;
        const selection = getSelection();
        if (!selection.rangeCount || !editor.contains(selection.anchorNode) ||
            !editor.contains(selection.focusNode)) return;
        const range = selection.getRangeAt(0);
        const prefix = document.createRange();
        prefix.selectNodeContents(editor);
        prefix.setEnd(range.startContainer, range.startOffset);
        const piece = prefix.cloneContents();
        const start = readSQL(piece).length;
        const end = start + selection.toString().length;
        if (current.start !== start || current.end !== end) {
            current.start = start;
            current.end = end;
            persist();
        }
    }

    function focusEditor() {
        if (!current || navigator.maxTouchPoints || editor.closest("[inert]")) return;
        const { start, end, sql } = current;
        editor.focus();
        if (editor.childNodes.length === 1 && editor.firstChild.nodeType === Node.TEXT_NODE && start != null) {
            getSelection().setBaseAndExtent(editor.firstChild, Math.min(start, sql.length),
                editor.firstChild, Math.min(end, sql.length));
        }
    }

    function activate(query) {
        current = query;
        data.activeQueryId = current.id;
        entrySQL = current.sql;
        editor.value = current.sql;
        ui.commandbar.classList.remove("sqlime-disabled");
        result.clear();
        status.info(MESSAGES.invite);
        persist();
        render();
        focusEditor();
        editor.scrollTop = current.scroll || 0;
    }

    function showForm(next, focusNote = false) {
        actions.close();
        picker.close();
        rememberSQL();
        mode = next;
        const editing = mode === "edit";
        name.value = editing ? current.name : "";
        note.value = editing ? current.note : "";
        name.setCustomValidity("");
        $("#copy-label").hidden = mode !== "new";
        $("#copy").checked = true;
        $("#copy").onchange = () => {
            $("#same-label").hidden = editing || !current.name || current.sql === entrySQL || !$("#copy").checked;
        };
        $("#copy").onchange();
        $("#same-label span").textContent = "Also apply SQL edits to “" + title(current) + "”";
        $("#same").checked = false;
        $("#form-title").textContent = editing
            ? (current.name ? "Edit query" : "Save query")
            : (mode === "new" ? "New query" : "Save as new query");
        $("#submit-query").textContent = editing && current.name ? "Save changes" : "Save query";
        form.showModal();
        if (focusNote) note.focus();
        else name.select();
    }

    name.oninput = () => name.setCustomValidity("");
    form.onsubmit = event => {
        event.preventDefault();
        const newName = name.value.trim();
        if (!newName) {
            name.setCustomValidity("Enter a query name.");
            name.reportValidity();
            return;
        }
        form.close();
        if (mode === "edit") {
            delete current.preview;
            current.name = newName;
            current.note = note.value;
            entrySQL = current.sql;
            persist();
            render();
            return;
        }
        const id = 1 + Math.max(...data.queries.map(q => q.id), ...undo.map(u => u.query.id));
        const query = { id, name: newName, note: note.value, sql: $("#copy").checked ? current.sql : "" };
        if (!$("#same-label").hidden && !$("#same").checked) {
            current.sql = entrySQL;
        }
        if (!current.name && !current.note && (!current.sql || query.sql === current.sql)) {
            data.queries.splice(data.queries.indexOf(current), 1);
        }
        data.queries.push(query);
        filter.value = "";
        activate(query);
    };

    function remove() {
        actions.close();
        rememberSQL();
        const index = data.queries.indexOf(current);
        undo.push({ query: current, index });
        data.queries.splice(index, 1);
        if (!data.queries.length) data.queries.push(blank(1 + Math.max(...undo.map(u => u.query.id))));
        filter.value = "";
        activate(data.queries[index] || data.queries.at(-1));
        $("#undo").focus();
    }

    function restore() {
        actions.close();
        const { query, index } = undo.pop();
        if (data.queries.length === 1 && !current.name && !current.sql && !current.note) {
            data.queries.pop();
        }
        data.queries.splice(index, 0, query);
        filter.value = "";
        activate(query);
    }

    function exportWorkspace() {
        rememberSQL();
        menu.close();
        const filename = db.name.replace(/\.(db|sqlite3?|sql)$/i, "") + ".sqlime.json";
        download(filename, "application/json;charset=utf-8", JSON.stringify(data, null, 2));
    }

    async function importWorkspace(file) {
        try {
            const payload = JSON.parse(await file.text());
            await load(payload, true);
            menu.close();
        } catch {
            if (!menu.open) menu.showModal();
            $("#import-error").hidden = false;
            $("#import-error").textContent = "Could not open this file. Choose a Sqlime workspace JSON export.";
        }
    }

    function arrange() {
        if (compact.matches) {
            picker.append($("#library"));
            $("#file-tools").append(ui.toolbar);
        } else {
            picker.close();
            $("#side").append($("#library"));
            $("#tools").prepend(ui.toolbar);
        }
    }

    arrange();
    compact.addEventListener("change", arrange);
    for (const dialog of document.querySelectorAll("dialog")) {
        dialog.addEventListener("click", event => {
            if (event.target.closest("[data-close]")) dialog.close();
            if (event.target !== dialog) return;
            const bounds = dialog.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
        });
    }

    ui.toolbar.addEventListener("open-file", () => menu.close());
    ui.toolbar.addEventListener("open-url", () => menu.close());
    editor.addEventListener("input", rememberSQL);
    editor.addEventListener("scroll", () => {
        if (current) current.scroll = editor.scrollTop;
    });
    document.addEventListener("selectionchange", rememberPosition);
    filter.oninput = renderList;
    $("#new-query").onclick = $("#duplicate").onclick = () => showForm("new");
    $("#rename").onclick = $("#edit-query").onclick = () => showForm("edit");
    $("#save-query").onclick = () => showForm(current.name ? "saveAs" : "edit");
    $("#note").onclick = $("#note-preview").onclick = () => showForm("edit", true);
    $("#query-menu").onclick = () => {
        $("#action-name").textContent = title(current);
        actions.showModal();
    };
    $("#files").onclick = () => {
        $("#import-error").hidden = true;
        menu.showModal();
    };
    $("#switch-query").onclick = () => {
        picker.showModal();
        picker.querySelector('[aria-current="true"]')?.focus();
    };
    $("#delete-query").onclick = remove;
    $("#restore-query").onclick = $("#undo").onclick = restore;
    $("#hide-undo").onclick = () => {
        undo.at(-1).dismissed = true;
        persist();
        render();
    };
    $("#retry").onclick = persist;
    $("#export-workspace").onclick = $("#rescue").onclick = exportWorkspace;
    $("#import-workspace").onclick = () => $("#import-json").click();
    $("#import-json").onchange = event => {
        const file = event.target.files[0];
        event.target.value = "";
        if (file) importWorkspace(file);
    };
    $("#download-sql").onclick = () => {
        actions.close();
        download(title(current).replace(/\.sql$/i, "") + ".sql", "text/plain;charset=utf-8", editor.value);
    };

    return { start, snapshot, persist, resume, importWorkspace, focusEditor,
        clear() { localStorage.removeItem(key); } };
}
