import { downloadQuery, exportWorkspace, writeLocal } from "./workspace-file.js";

const byId = id => document.getElementById(id);
const editor = byId("editor");
const note = byId("note");
const picker = byId("query-picker");
const panel = byId("queries");
const filter = byId("filter");
const list = byId("query-list");
const nameDialog = byId("query-dialog");
const nameField = byId("query-name");
const nameForm = byId("query-form");
const menu = byId("workspace-menu");
const local = byId("local-state");

let drafts;
let committed;
let removed;
let creating;
let saving = 0;
let inTransaction = false;

const current = () => drafts.queries.find(query => query.id === drafts.currentId);
const label = query => query.name || "Untitled query";
const blank = (id, name = "", sql = "") => ({ id, name, sql, note: "" });

async function persist(withDatabase = false) {
    const task = ++saving;
    local.textContent = "Saving…";
    try {
        await writeLocal(drafts, withDatabase ? committed : undefined);
        if (task !== saving) return;
        local.className = inTransaction ? "pending" : "saved";
        local.textContent = inTransaction ? "Transaction open · edits saved" : "Saved locally";
    } catch {
        local.className = "failed";
        local.textContent = "Local save failed. Export workspace.";
    }
}

// The SQLite file holds schema, views, indexes, triggers, and committed data.
// Leave the previous copy in place until an open transaction commits.
export function databaseChanged(database) {
    if (!drafts) return;
    const { capi, db } = database;
    inTransaction = !capi.sqlite3_get_autocommit(db.pointer);
    if (inTransaction) return persist();
    committed = db.selectValue("PRAGMA page_count")
        ? capi.sqlite3_js_db_export(db.pointer)
        : new Uint8Array();
    persist(true);
}

export function databaseRenamed(name) {
    drafts.name = name;
    persist();
}

export function hasWork() {
    return drafts && (drafts.queries.length > 1 || current().name || current().note || current().sql);
}

// A database file changes the connection. A workspace file changes both
// the connection and the query library.
export function connect(database, workspace) {
    const old = drafts;
    if (workspace) {
        drafts = workspace.drafts;
        committed = workspace.bytes;
        inTransaction = false;
    } else {
        drafts = hasWork() ? old : { queries: [blank(1)], currentId: 1 };
        drafts.name = database.name;
    }
    dismissRemoval();
    filter.value = "";
    renderCurrent();
    if (workspace) persist(true);
    else databaseChanged(database);
    return Boolean(workspace || drafts === old);
}

function renderList() {
    byId("query-count").textContent = drafts.queries.length;
    const search = filter.value.trim().toLowerCase();
    const items = document.createDocumentFragment();
    for (const query of drafts.queries) {
        const title = label(query);
        if (search && ![title, query.sql, query.note].some(value => value.toLowerCase().includes(search))) continue;
        const button = document.createElement("button");
        button.dataset.id = query.id;
        button.title = title;
        button.setAttribute("aria-label", title);
        if (query.id === drafts.currentId) button.setAttribute("aria-current", "true");
        const name = document.createElement("span");
        name.textContent = title;
        button.append(name);
        if (query.note.trim()) {
            const summary = document.createElement("small");
            summary.textContent = query.note.trim().split("\n")[0];
            button.append(summary);
        }
        items.append(button);
    }
    list.replaceChildren(items);
    if (!list.childElementCount) {
        const empty = document.createElement("p");
        empty.textContent = "No matching queries";
        list.append(empty);
    }
}

function showNote(visible) {
    byId("toggle-note").setAttribute("aria-expanded", visible);
    note.hidden = !visible;
}

function renderTitle() {
    const query = current();
    byId("query-title").textContent = query.name || "Save query";
    byId("edit-query").title = query.name ? "Rename query · " + query.name : "Save query";
    byId("edit-query").setAttribute("aria-label", byId("edit-query").title);
    renderList();
}

function renderCurrent() {
    const query = current();
    editor.value = query.sql;
    note.value = query.note;
    showNote(!!query.note);
    renderTitle();
    byId("commandbar").classList.remove("sqlime-disabled");
    byId("result").clear();
    byId("status").info("Run SQL query to see the results");
}

function select(id) {
    if (picker.open) picker.close();
    if (drafts.currentId !== id) {
        drafts.currentId = id;
        renderCurrent();
        persist();
    }
    editor.focus();
}

function capture() {
    if (!drafts) return;
    const query = current();
    const sql = editor.value;
    if (query.sql === sql && query.note === note.value) return;
    const changedNote = query.note !== note.value;
    query.sql = sql;
    query.note = note.value;
    if (changedNote || filter.value) renderList();
    persist();
}
editor.addEventListener("input", capture);
note.addEventListener("input", capture);
byId("toggle-note").onclick = () => {
    showNote(note.hidden);
    if (!note.hidden) note.focus();
};

filter.oninput = renderList;
filter.onkeydown = event => {
    if (event.key === "ArrowDown") list.querySelector("button")?.focus();
    if (event.key === "Enter") list.querySelector("button")?.click();
};
list.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    capture();
    select(Number(button.dataset.id));
};
list.onkeydown = event => {
    if (event.key === "ArrowDown") event.target.nextElementSibling?.focus();
    else if (event.key === "ArrowUp") (event.target.previousElementSibling || filter).focus();
    else return;
    event.preventDefault();
};

byId("show-queries").onclick = () => {
    picker.append(panel);
    picker.showModal();
    (list.querySelector("[aria-current]") || filter).focus();
};
byId("hide-queries").onclick = () => picker.close();
picker.onclose = () => byId("sidebar").append(panel);

function openNameDialog(create) {
    if (!drafts) return;
    capture();
    creating = create;
    if (picker.open) picker.close();
    const query = current();
    byId("dialog-title").textContent = create ? "New query" : query.name ? "Rename query" : "Save query";
    byId("submit-name").textContent = create ? "Create query" : query.name ? "Rename" : "Save query";
    byId("initial-sql").hidden = !create;
    nameForm.elements.start.value = query.sql ? "current" : "blank";
    nameField.value = create ? "" : query.name;
    nameField.setCustomValidity("");
    nameDialog.showModal();
    nameField.focus();
    nameField.select();
}
for (const button of document.querySelectorAll(".create")) {
    button.onclick = () => openNameDialog(true);
}
byId("edit-query").onclick = () => openNameDialog(false);
byId("cancel-name").onclick = () => nameDialog.close();
nameField.oninput = () => nameField.setCustomValidity("");
nameForm.onsubmit = event => {
    event.preventDefault();
    const name = nameField.value.trim();
    const query = current();
    const duplicate = drafts.queries.some(q => q.name === name && (creating || q !== query));
    if (!name || duplicate) {
        nameField.setCustomValidity(!name ? "Enter a query name." : "Choose a different query name.");
        nameField.reportValidity();
        return;
    }
    nameDialog.close();
    filter.value = "";
    const copy = nameForm.elements.start.value === "current";
    if (creating && (query.name || (!copy && (query.sql || query.note)))) {
        const id = 1 + Math.max(removed?.query.id || 0, ...drafts.queries.map(q => q.id));
        drafts.queries.push(blank(id, name, copy ? query.sql : ""));
        select(id);
    } else {
        query.name = name;
        renderTitle();
        persist();
        editor.focus();
    }
    list.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
};

function dismissRemoval() {
    removed = null;
    byId("undo-bar").hidden = true;
}
byId("remove-query").onclick = () => {
    capture();
    const query = current();
    const index = drafts.queries.indexOf(query);
    drafts.queries.splice(index, 1);
    removed = { query, index };
    if (!drafts.queries.length) {
        removed.placeholder = blank(query.id + 1);
        drafts.queries.push(removed.placeholder);
    }
    filter.value = "";
    const next = drafts.queries[index] || drafts.queries.at(-1);
    select(next.id);
    byId("removed-label").textContent = "Deleted “" + label(query) + "”";
    byId("undo-bar").hidden = false;
    byId("undo-remove").focus();
};
byId("undo-remove").onclick = () => {
    const { query, index, placeholder } = removed;
    if (placeholder && !placeholder.sql && !placeholder.note && !placeholder.name) {
        drafts.queries = drafts.queries.filter(q => q !== placeholder);
    }
    drafts.queries.splice(index, 0, query);
    dismissRemoval();
    filter.value = "";
    select(query.id);
};
byId("dismiss-undo").onclick = () => {
    dismissRemoval();
    byId("remove-query").focus();
};

byId("download-query").onclick = () => {
    capture();
    downloadQuery(current());
};
byId("export-workspace").onclick = () => {
    capture();
    exportWorkspace(drafts, committed);
    menu.hidePopover();
};
byId("import-workspace").onclick = () => {
    menu.hidePopover();
    byId("workspace-file").click();
};

// Move the existing native tools into the workspace menu at narrow widths.
const toolbar = byId("toolbar");
const secondary = Array.from(toolbar.children).slice(1);
const compact = matchMedia("(max-width: 760px)");
function placeTools() {
    (compact.matches ? byId("mobile-tools") : toolbar).append(...secondary);
    if (picker.open && !compact.matches) picker.close();
}
compact.onchange = placeTools;
placeTools();
menu.addEventListener("click", event => {
    if (event.target.closest("#mobile-tools")) menu.hidePopover();
});

export { capture };
