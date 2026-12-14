// The open Sqlime editor owns the active draft. Only SQL execution changes the
// live SQLite instance. A workspace stores its last committed main database.
import { DatabasePath } from "./db-path.js";
import { MESSAGES } from "./sqlite/db.js";

const key = "sqlime.workspace:" + new URL("./", location.href).pathname;
const $ = selector => document.querySelector(selector);
const text = (el, next) => {
    if (el.textContent !== next) el.textContent = next;
};

export function readWorkspace(fragment) {
    const record = JSON.parse(localStorage.getItem(key));
    if (!record || (fragment && fragment !== record.source)) return null;
    return record;
}

export function databasePath(record) {
    const data = record.database.base64;
    if (!data) return new DatabasePath("");
    const binary = atob(data);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    return new DatabasePath(bytes.buffer, "binary");
}

function snapshot(db) {
    if (!db.db.selectValue("pragma main.page_count")) return "";
    const bytes = db.capi.sqlite3_js_db_export(db.db.pointer, "main");
    let binary = "";
    for (let i = 0; i < bytes.length; i += 32768) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
    }
    return btoa(binary);
}

function download(filename, contents, mime) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([contents], {type: mime + ";charset=utf-8"}));
    link.download = filename.replace(/[\\/:*?"<>|]/g, "-");
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function draft(id, name, sql) {
    return {id, name, sql, note: "", caret: sql.length, scroll: 0};
}

export function setupWorkspace(ui, openRecord) {
    const { editor, result, status } = ui;
    const note = $("#note");
    const picker = $("#picker");
    const list = $("#queries");
    const sheet = $("#query-list");
    const naming = $("#naming");
    const input = $("#query-name");
    const mobile = matchMedia("(max-width: 780px)");
    const files = $("#files");
    const notice = $("#notice");
    let db, state, current, mode, dirtyDatabase = false;
    let removed = [], restored = [];

    function warn(message, retry) {
        text($("#notice span"), message);
        notice.hidden = false;
        $("#retry").hidden = !retry;
        $("#retry").onclick = retry;
    }
    $("#dismiss").onclick = () => notice.hidden = true;

    function capture() {
        if (!current) return;
        current.sql = editor.value;
        current.note = note.value;
        current.scroll = editor.scrollTop;
        const sel = getSelection();
        if (sel.rangeCount && editor.contains(sel.focusNode) && editor.contains(sel.anchorNode)) {
            current.caret = editor.textOffset(sel.focusNode, sel.focusOffset);
            current.anchor = sel.isCollapsed ? current.caret : editor.textOffset(sel.anchorNode, sel.anchorOffset);
        }
    }

    function committed() {
        return db.capi.sqlite3_get_autocommit(db.db.pointer);
    }

    function updateSnapshot() {
        state.database.name = db.name;
        if (dirtyDatabase && committed()) {
            state.database.base64 = snapshot(db);
            dirtyDatabase = false;
        }
    }

    function save() {
        if (!state) return;
        capture();
        try {
            updateSnapshot();
            localStorage.setItem(key, JSON.stringify({...state, removed, restored}));
            text($("#saved"), committed() ? "Saved locally" : "Transaction open");
            if ($("#retry").onclick === save) notice.hidden = true;
        } catch (error) {
            text($("#saved"), "Unsaved");
            warn("Local save failed. Export your workspace or free browser storage.", save);
        }
    }

    function afterExecution() {
        dirtyDatabase = true;
        save();
        refreshPreview();
    }

    function attach(database, record, source) {
        db = database;
        notice.hidden = true;
        removed = record?.removed || [];
        restored = record?.restored || [];
        dirtyDatabase = !record;
        if (record) {
            const {database, queries, activeId, source} = record;
            state = {database, queries, activeId, source};
        } else {
            state = {
                database: {name: db.name, base64: ""},
                source,
                activeId: 1,
                queries: [draft(1, "", editor.value)]
            };
        }
        current = state.queries.find(item => item.id === state.activeId);
        if (record) loadDraft(current);
        else {
            note.value = "";
            showNote(false);
            paint();
            save();
        }
    }

    function focusDraft() {
        if (!mobile.matches) {
            HTMLElement.prototype.focus.call(editor, {preventScroll: true});
            const pos = Math.min(current.caret ?? current.sql.length, current.sql.length);
            if (editor.firstChild?.nodeType === Node.TEXT_NODE) {
                const node = editor.firstChild;
                getSelection().setBaseAndExtent(node, Math.min(current.anchor ?? pos, node.length),
                    node, Math.min(pos, node.length));
            } else editor.focus();
        } else if (document.activeElement === editor) {
            editor.blur();
        }
        editor.scrollTop = current.scroll || 0;
    }

    function loadDraft(item) {
        current = item;
        state.activeId = item.id;
        editor.value = item.sql;
        note.value = item.note;
        showNote(item.noteOpen ?? Boolean(item.note));
        result.clear();
        status.info(MESSAGES.invite);
        ui.commandbar.classList.remove("sqlime-disabled");
        paint();
        focusDraft();
        save();
    }

    function showNote(open) {
        note.hidden = !open;
        $("#note-button").setAttribute("aria-expanded", open);
        $("#note-button").classList.toggle("has-note", !!note.value);
    }

    function nameOf(item) {
        return item.name || "Untitled";
    }

    function preview(item) {
        return item.note.trim() || item.sql.trim() || "Blank query";
    }

    function paint() {
        const title = nameOf(current);
        text($("#current span"), title);
        text($("#choose span"), title);
        $("#current").setAttribute("aria-label", "Rename query: " + title);
        $("#choose").setAttribute("aria-label", "Switch query: " + title);
        $("#choose").title = "Switch query · " + title;
        text($("#save-query"), current.name ? "Save as…" : "Save query");
        $("#save-query").title = current.name ? "Save current SQL as a new query · Ctrl/⌘ + Shift + S" : "Name this query · Ctrl/⌘ + Shift + S";
        text($("#count"), String(state.queries.length));
        list.replaceChildren();
        for (const item of state.queries) {
            const button = document.createElement("button");
            const label = document.createElement("strong");
            const summary = document.createElement("small");
            label.textContent = nameOf(item);
            summary.textContent = preview(item);
            button.append(label, summary);
            if (item === current) button.setAttribute("aria-current", "true");
            button.onclick = () => {
                capture();
                sheet.close();
                if (item !== current) loadDraft(item);
                else if (!mobile.matches) editor.focus();
            };
            list.append(button);
        }
        $("#recovery").hidden = !removed.length;
        $("#undo").hidden = !removed.length;
        $("#redo").hidden = !restored.length;
        if (removed.length) $("#undo").title = "Restore " + nameOf(removed.at(-1).item);
        if (restored.length) {
            const target = state.queries.find(q => q.id === restored.at(-1));
            text($("#redo"), "Redo removal · " + nameOf(target));
        }
        const message = removed.length ? "Removed “" + nameOf(removed.at(-1).item) + "”"
            : "";
        text($("#recovery span"), message);
    }

    function edited() {
        if (!current) return;
        save();
        if (document.activeElement !== editor && document.activeElement !== note) refreshPreview();
    }
    function refreshPreview() {
        if (!current) return;
        text($('#queries [aria-current] small'), preview(current));
        $("#note-button").classList.toggle("has-note", !!note.value);
    }
    editor.addEventListener("input", edited);
    note.addEventListener("input", edited);
    editor.addEventListener("blur", () => { save(); refreshPreview(); });
    note.addEventListener("blur", refreshPreview);

    $("#note-button").onclick = () => {
        current.noteOpen = note.hidden;
        showNote(current.noteOpen);
        if (current.noteOpen) note.focus();
        else focusDraft();
        save();
    };
    function startNaming(action) {
        capture();
        mode = action;
        text($("#form-label"), {rename:"Rename query", blank:"New blank query", copy:"Save SQL as a new query", first:"Save query"}[mode]);
        text($("#naming .primary"), mode === "rename" ? "Rename" : mode === "blank" ? "Create" : "Save query");
        input.value = mode === "rename" ? current.name : "";
        input.setCustomValidity("");
        naming.showModal();
        input.select();
    }
    $("#save-query").onclick = () => startNaming(current.name ? "copy" : "first");
    $("#current").onclick = $("#rename").onclick = () => startNaming("rename");
    $("#new").onclick = () => {
        sheet.close();
        startNaming("blank");
    };
    $("#cancel").onclick = () => naming.close();
    input.oninput = () => input.setCustomValidity("");
    $("#naming form").onsubmit = event => {
        event.preventDefault();
        const name = input.value.trim();
        const existing = state.queries.some(q => q.name === name && !(mode === "rename" && q === current));
        if (!name || existing) {
            input.setCustomValidity(!name ? "Enter a query name." : "That name is in use. Choose another.");
            input.reportValidity();
            return;
        }
        naming.close();
        if (mode === "rename" || mode === "first") {
            current.name = name;
            paint();
            save();
            focusDraft();
            return;
        }
        const item = draft(nextId(), name, mode === "copy" ? current.sql : "");
        state.queries.push(item);
        loadDraft(item);
        if (mode === "blank") editor.focus();
    };

    function nextId() {
        return Math.max(0, ...state.queries.map(q => q.id), ...removed.map(v => v.item.id)) + 1;
    }

    function remove(item) {
        capture();
        const index = state.queries.indexOf(item);
        state.queries.splice(index, 1);
        removed.push({item, index});
        if (!state.queries.length) state.queries.push(draft(nextId(), "", ""));
        if (current === item) loadDraft(state.queries[Math.min(index, state.queries.length - 1)]);
        else {paint();save();}
        $("#undo").focus({preventScroll: true});
    }
    $("#remove").onclick = () => {
        restored = [];
        remove(current);
    };
    $("#undo").onclick = () => {
        capture();
        const {item, index} = removed.pop();
        if (state.queries.length === 1 && !current.name && !current.sql && !current.note) state.queries.pop();
        state.queries.splice(index, 0, item);
        restored.push(item.id);
        loadDraft(item);
        if (mobile.matches) $("#choose").focus();
    };
    $("#redo").onclick = () => {
        const id = restored.pop();
        remove(state.queries.find(q => q.id === id));
    };

    function layout() {
        if (mobile.matches) {
            sheet.append(picker);
            $("#file-tools").append(ui.toolbar);
        } else {
            sheet.close();
            $("#rail").append(picker);
            $("#tools").prepend(ui.toolbar);
        }
    }
    mobile.addEventListener("change", layout);
    layout();
    $("#choose").onclick = () => {
        sheet.showModal();
        list.querySelector("[aria-current]").focus();
    };
    $("#close-list").onclick = () => sheet.close();
    for (const menu of [files, $("#query-menu")]) {
        menu.addEventListener("beforetoggle", event => {
            if (event.newState !== "open") return;
            const trigger = menu === files ? $("#workspace") : $("#options");
            menu.style.top = Math.max(4, Math.min(innerHeight - 150, trigger.getBoundingClientRect().bottom + 3)) + "px";
            menu.style.maxHeight = (innerHeight - parseFloat(menu.style.top) - 6) + "px";
            menu.style.right = Math.max(6, innerWidth - trigger.getBoundingClientRect().right) + "px";
        });
        menu.addEventListener("click", event => {
            if (event.target.closest("button, label, a")) menu.hidePopover();
        }, true);
    }
    document.addEventListener("keydown", event => {
        if (event.isComposing || naming.open || sheet.open) return;
        if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "s") {
            event.preventDefault();
            event.stopImmediatePropagation();
            $("#save-query").click();
        }
    });

    $("#download").onclick = $("#sql-file").onclick = () => {
        capture();
        download(nameOf(current) + ".sql", current.sql, "application/sql");
    };
    $("#export").onclick = () => {
        capture();
        try {
            updateSnapshot();
            const {database, queries, activeId} = state;
            download(db.name + ".json", JSON.stringify({database, queries, activeId}, null, 2), "application/json");
            if (!committed()) warn("Exported committed data. Run COMMIT to include the open transaction.");
        } catch (error) {
            warn("Could not export this database. " + error.message);
        }
    };
    const file = $("#open-workspace");
    $("#import").onclick = () => file.click();
    file.onchange = () => openFile(file.files[0]);
    async function openFile(blob) {
        file.value = "";
        if (!blob) return;
        try {
            const record = JSON.parse(await blob.text());
            const {queries, activeId, database} = record;
            if (typeof database.name !== "string" || typeof database.base64 !== "string" ||
                !queries.some(q => q.id === activeId) || !queries.every(q =>
                    Number.isInteger(q.id) && [q.name, q.sql, q.note].every(v => typeof v === "string"))) {
                throw new Error();
            }
            await openRecord({database, queries, activeId, source: ""});
        } catch {
            warn("Could not open this workspace. Choose a Sqlime JSON export.", () => file.click());
        }
    }
    return {attach, save, afterExecution, openFile, warn};
}
