// Query drafts and the serialized main database form one portable document.
import manager from "./sqlite/manager.js";
import { DatabasePath } from "./db-path.js";

const key = "sqlime.workspace." + new URL("./", location.href).pathname;
const $ = (selector) => document.querySelector(selector);
const compact = matchMedia("(max-width: 800px)");
const fileMenu = $("#tools");
const actions = $("#query-tools");
const picker = $("#picker");
const details = $("#details");
const nameField = $("#query-name");
const noteField = $("#query-note");
const fromEditor = $("#from-editor");
const list = $("#query-list");
const title = $("#rename span");
const save = $("#save-query");
const status = $("#local-status span");

function draft(id, sql = "", name = "", note = "") {
    return { id, sql, name, note };
}

function label(query) {
    return query.name || "Untitled";
}

function encode(bytes) {
    let text = "";
    for (let offset = 0; offset < bytes.length; offset += 16384) {
        text += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
    }
    return btoa(text);
}

function download(name, data, type) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name.replace(/[\\/:*?"<>|]/g, "-");
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parse(text) {
    const file = JSON.parse(text);
    const valid = q => q && Number.isInteger(q.id) &&
        [q.name, q.note, q.sql].every(value => typeof value === "string");
    if (file?.format !== "Sqlime workspace" || file.version !== 1 ||
        !Array.isArray(file.queries) || !file.queries.every(valid) ||
        !file.queries.some(q => q.id === file.currentId) ||
        new Set(file.queries.map(q => q.id)).size !== file.queries.length ||
        typeof file.database?.base64 !== "string" || !file.database.name ||
        !Array.isArray(file.removed) || !file.removed.every(r => valid(r.query))) {
        throw new Error("Invalid workspace");
    }
    return file;
}

export function workspace(ui, attach, clearResults) {
    let state, database, current, mode, writing = false;

    // Capture committed bytes only on database operations, never while typing SQL.
    function snapshot() {
        if (!database.capi.sqlite3_get_autocommit(database.db.pointer)) return;
        const bytes = database.capi.sqlite3_js_db_export(database.db.pointer);
        state.database = { name: database.name, base64: encode(bytes) };
    }

    function persist(changedDatabase = false) {
        if (!state || writing) return;
        try {
            if (changedDatabase) snapshot();
            state.database.name = database.name;
            localStorage.setItem(key, JSON.stringify(state));
            const message = database.capi.sqlite3_get_autocommit(database.db.pointer)
                ? "Saved locally" : "Transaction open · committed data saved";
            if (status.textContent !== message) status.textContent = message;
            if (!$("#retry").hidden) $("#retry").hidden = true;
        } catch {
            status.textContent = "Local save failed. Export a copy or retry.";
            $("#retry").hidden = false;
        }
    }

    function remember() {
        if (!current || writing) return;
        current.sql = ui.editor.value;
        current.scroll = ui.editor.scrollTop;
        const preview = list.querySelector("[aria-current=true] .snippet");
        if (preview && document.activeElement !== ui.editor) {
            const text = current.sql.trim() || "Blank query";
            if (preview.textContent !== text) preview.textContent = text;
        }
        const selection = ui.editor.offsets();
        if (selection) current.selection = selection;
    }

    function show(focus = false) {
        writing = true;
        current = state.queries.find(q => q.id === state.currentId);
        ui.editor.value = current.sql;
        if (focus || !compact.matches || current.selection?.[0] !== current.selection?.[1]) ui.editor.restore(current.selection);
        ui.editor.scrollTop = current.scroll || 0;
        render();
        writing = false;
        clearResults();
        persist();
    }

    function render() {
        title.textContent = label(current);
        $("#rename").setAttribute("aria-label", label(current) + " · Rename query or edit note");
        save.textContent = current.name ? "Save as" : "Save query";
        $("#note").hidden = !current.note;
        $("#note span").textContent = current.note;
        document.querySelectorAll("[data-count]").forEach(node => node.textContent = state.queries.length);
        list.replaceChildren(...state.queries.map((q,i) => {
            const button = document.createElement("button");
            const number = document.createElement("span");
            const name = document.createElement("strong");
            const detail = document.createElement("small");
            button.type = "button";
            number.className = "number";
            number.textContent = String(i+1).padStart(2,"0");
            name.textContent = label(q);
            detail.textContent = q.note.trim() || q.sql.trim() || "Blank query";
            detail.classList.toggle("snippet", !q.note.trim());
            button.append(number, name, detail);
            button.setAttribute("aria-current", q === current ? "true" : "false");
            button.onclick = () => {
                picker.close();
                if (q === current) return;
                remember();
                select(q);
            };
            return button;
        }));
        const last = state.removed.at(-1);
        $("#recovery").hidden = !last;
        if (last) $("#recovery span").textContent = "Removed “" + label(last.query) + "”";
        if (!compact.matches) list.querySelector('[aria-current=true]').scrollIntoView({block:"nearest"});
    }

    function select(q) {
        state.currentId = q.id;
        state.initialSql = q.sql;
        state.pristine = false;
        show(!compact.matches);
    }

    // An explicit file load keeps authored drafts with the editor.
    function start(db, source) {
        database = db;
        if (state && !state.pristine) {
            remember();
            state.source = source;
            snapshot();
            show();
            return true;
        }
        state = {
            format: "Sqlime workspace", version: 1,
            queries: [draft(1,ui.editor.value)], currentId: 1,
            removed: [], pristine: true, initialSql: ui.editor.value, source
        };
        current = state.queries[0];
        render();
        persist(true);
        return false;
    }

    async function restore(file) {
        const bytes = Uint8Array.from(atob(file.database.base64), c => c.charCodeAt(0));
        const path = new DatabasePath(bytes.buffer, "binary");
        const db = await manager.init(file.database.name, path);
        if (!db || !bytes.length) throw new Error("Missing database");
        database = db;
        state = file;
        attach(db);
        show();
    }

    async function reopen(source) {
        const raw = localStorage.getItem(key);
        if (!raw) return false;
        const file = parse(raw);
        if (source && source !== file.source) {
            if (!file.pristine && !state) {
                state = file;
                current = file.queries.find(q => q.id === file.currentId);
                ui.editor.value = current.sql;
            }
            return false;
        }
        await restore(file);
        return true;
    }

    function openDialog(dialog) {
        dialog.showModal();
        dialog.scrollTop = 0;
    }

    function newQuery(method) {
        remember();
        mode = method;
        const edit = mode === "edit";
        nameField.setCustomValidity("");
        nameField.value = edit ? current.name : "";
        noteField.value = edit ? current.note : "";
        $("#detail-title").textContent = edit ? (current.name ? "Edit query" : "Save query")
            : mode === "copy" ? "Save as new query" : "New query";
        $("#commit").textContent = edit ? (current.name ? "Save changes" : "Save query")
            : mode === "copy" ? "Save as" : "Create query";
        $("#copy-option").hidden = mode !== "new" || !current.sql;
        fromEditor.checked = mode === "copy";
        updateHint();
        openDialog(details);
        nameField.select();
        nameField.focus();
    }

    function updateHint() {
        const hint = $("#fork-hint");
        hint.hidden = !fromEditor.checked || !current.name || state.initialSql === current.sql;
        hint.textContent = "Your edits go to the new query. “" + label(current) + "” keeps its earlier SQL.";
    }

    function closeMenus() {
        actions.close();
        picker.close();
    }

    function exportSQL() {
        remember();
        download(label(current) + ".sql", current.sql, "application/sql;charset=utf-8");
        actions.close();
    }

    async function openWorkspace(file) {
        if (!file) return;
        $("#import-error").hidden = true;
        try {
            const data = parse(await file.text());
            if (!state.pristine && !confirm("Replace your local workspace with “" + file.name + "”?")) return;
            data.source = "";
            await restore(data);
            history.replaceState(null, "", "./");
            fileMenu.close();
        } catch {
            if (!fileMenu.open) openDialog(fileMenu);
            $("#import-error").textContent = "Open a Sqlime workspace JSON file with a SQLite database.";
            $("#import-error").hidden = false;
        }
    }

    ui.editor.addEventListener("blur", remember);
    ui.editor.addEventListener("input", () => {
        if (!state) return;
        state.pristine = false;
        remember();
        persist();
    });
    document.addEventListener("selectionchange", () => {
        if (!current || writing || document.activeElement !== ui.editor) return;
        const next = ui.editor.offsets();
        if (!next || next.every((n,i) => current.selection?.[i] === n)) return;
        current.selection = next;
        persist();
    });
    $("#retry").onclick = () => persist(true);
    $("#rename").onclick = $("#note").onclick = () => newQuery("edit");
    save.onclick = () => newQuery(current.name ? "copy" : "edit");
    $("#edit-query").onclick = () => { actions.close(); newQuery("edit"); };
    document.querySelectorAll("[data-new]").forEach(button => button.onclick = () => {
        closeMenus();
        newQuery("new");
    });
    fromEditor.onchange = updateHint;
    nameField.oninput = () => nameField.setCustomValidity("");
    $("#details-form").onsubmit = event => {
        event.preventDefault();
        const name = nameField.value.trim();
        if (!name) {
            nameField.setCustomValidity("Enter a query name.");
            nameField.reportValidity();
            return;
        }
        const note = noteField.value;
        details.close();
        const replacePreview = state.pristine;
        state.pristine = false;
        if (mode === "edit") {
            current.name = name;
            current.note = note;
            state.initialSql = current.sql;
            render();
            persist();
            return;
        }
        const nextId = Math.max(...state.queries.map(q => q.id), ...state.removed.map(r => r.query.id)) + 1;
        const q = draft(nextId, fromEditor.checked ? current.sql : "", name, note);
        if (fromEditor.checked && current.name && current.sql !== state.initialSql) {
            current.sql = state.initialSql;
            delete current.selection;
        }
        if (!current.name && (replacePreview || !current.sql || fromEditor.checked)) state.queries.splice(state.queries.indexOf(current), 1);
        state.queries.push(q);
        select(q);
    };
    $("#more").onclick = () => {
        $("#tools-name").textContent = label(current);
        openDialog(actions);
    };
    $("#download-sql").onclick = $("#export-query").onclick = exportSQL;
    $("#remove").onclick = () => {
        remember();
        actions.close();
        const index = state.queries.indexOf(current);
        state.removed.push({ query: current, index });
        state.queries.splice(index,1);
        if (!state.queries.length) {
            const next = Math.max(...state.removed.map(item => item.query.id)) + 1;
            state.queries.push(draft(next));
        }
        select(state.queries[index] || state.queries.at(-1));
        $("#undo").focus();
    };
    $("#undo").onclick = () => {
        remember();
        const {query, index} = state.removed.pop();
        if (state.queries.length === 1 && !current.name && !current.sql) state.queries.length = 0;
        state.queries.splice(index,0,query);
        select(query);
        $("#rename").focus();
    };
    $("#switcher").onclick = () => {
        picker.append($("#queries"));
        openDialog(picker);
        list.querySelector('[aria-current=true]').focus();
    };
    picker.onclose = () => $("#library").append($("#queries"));
    compact.onchange = () => picker.close();
    document.querySelectorAll("[data-close]").forEach(button => button.onclick = () => button.closest("dialog").close());
    document.querySelectorAll("dialog").forEach(dialog => {
        dialog.addEventListener("click", event => {
            if (event.target !== dialog) return;
            const r = dialog.getBoundingClientRect();
            if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
        });
    });
    $("#workspace").onclick = () => {
        $("#scope").textContent = "All queries (" + state.queries.length + ") + " + database.name;
        $("#import-error").hidden = true;
        openDialog(fileMenu);
    };
    $("#export").onclick = () => {
        remember();
        persist(true);
        download(database.name + ".workspace.json",JSON.stringify(state,null,2),"application/json");
        fileMenu.close();
    };
    $("#import").onclick = () => $("#import-file").click();
    $("#import-file").onchange = event => {
        const file = event.target.files[0];
        event.target.value = "";
        openWorkspace(file);
    };
    $("#open-mobile").onclick = () => { fileMenu.close(); ui.toolbar.file.click(); };
    $("#url-mobile").onclick = () => { fileMenu.close(); ui.toolbar.btnOpenUrl.click(); };
    function reset() {
        if (state && !state.pristine && !confirm("Start from scratch? This clears the local workspace.")) return false;
        localStorage.removeItem(key);
        return true;
    }
    return { start, reopen, openWorkspace, remember, persist, reset, render };
}
