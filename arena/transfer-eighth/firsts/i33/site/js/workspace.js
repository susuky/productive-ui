// One live SQLite connection and one native SQL editor for all drafts.
import manager from "./sqlite/manager.js";
import { DatabasePath } from "./db-path.js";

const $ = id => document.getElementById(id);
const key = "sqlime.workspace." + new URL(".", location.href).pathname;
const phone = matchMedia("(max-width: 760px)");
const format = "sqlime-workspace";
const svg = id => `<svg class="icon ${id}" aria-hidden="true"><use href="#i-${id}"></use></svg>`;

function snapshot(db) {
    if (!db.db.selectValue("PRAGMA page_count")) return "";
    const image = db.capi.sqlite3_js_db_export(db.db.pointer);
    let bytes = "";
    for (let n = 0; n < image.length; n += 16384) {
        bytes += String.fromCharCode(...image.subarray(n, n + 16384));
    }
    return btoa(bytes);
}

async function unpack(data) {
    const {database, queries, currentQueryId} = data;
    if (data.format !== format || data.version !== 1 ||
        typeof database?.name !== "string" || typeof database.base64 !== "string" ||
        !Array.isArray(queries) || !queries.some(q => q.id === currentQueryId) ||
        queries.some(q => !Number.isSafeInteger(q.id) || typeof q.name !== "string" ||
            typeof q.note !== "string" || typeof q.sql !== "string") ||
        new Set(queries.map(q => q.id)).size !== queries.length) {
        throw Error("Invalid workspace");
    }
    const path = database.base64
        ? new DatabasePath(Uint8Array.from(atob(database.base64), c => c.charCodeAt(0)).buffer, "binary")
        : new DatabasePath("");
    return manager.init(database.name, path);
}

function download(filename, content, type) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], {type}));
    link.download = filename.replace(/[\\/:*?"<>|]/g, "-");
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

// Measure wrapped lines separately so editing never rewrites the user's DOM.
function lineNumbers(editor) {
    const measure = document.createElement("div");
    measure.id = "measure";
    measure.setAttribute("aria-hidden", "true");
    $("sql-pane").append(measure);
    function update() {
        measure.style.width = editor.offsetWidth + "px";
        const blocks = editor.value.split("\n").map(line => {
            const row = document.createElement("div");
            row.textContent = line || "\u200b";
            return row;
        });
        measure.replaceChildren(...blocks);
        const heights = blocks.map(el => el.getBoundingClientRect().height);
        $("lines").replaceChildren(...heights.map((height, i) => {
            const digit = document.createElement("div");
            digit.style.height = height + "px";
            digit.textContent = i + 1;
            return digit;
        }));
    }
    new ResizeObserver(update).observe(editor);
    return update;
}

export function createWorkspace(ui, install) {
    const editor = ui.editor;
    const gutter = lineNumbers(editor);
    let db, data, current, removed = [], pristine = true, rename = false;
    const panel = $("queries");
    const filter = $("filter");
    const note = $("note");
    function warning(message, retry) {
        $("warning").hidden = false;
        $("warning").querySelector("span").textContent = message;
        $("retry").hidden = !retry;
        $("retry").onclick = retry;
    }
    $("dismiss").onclick = () => $("warning").hidden = true;

    function readEditor() {
        current.sql = editor.value;
        current.note = note.value;
        current.scroll = $("sql-pane").scrollTop;
    }

    function persist() {
        if (!data) return;
        const saved = $("saved");
        try {
            localStorage.setItem(key, JSON.stringify({...data, removed, pristine}));
            saved.classList.remove("failed");
            if ($("retry").onclick === persist) $("warning").hidden = true;
            const label = phone.matches ? "Saved" : "Saved locally";
            if (saved.textContent !== label) saved.textContent = label;
            if (!pristine && location.hash) history.replaceState(null, "", location.pathname + location.search);
        } catch {
            saved.textContent = "Unsaved";
            saved.classList.add("failed");
            warning("Local save failed. Export the workspace to keep your changes.", persist);
        }
    }
    function saveEdit() {
        pristine = false;
        readEditor();
        persist();
    }
    function committed(database) {
        if (db !== database || !data) return;
        if (db.capi.sqlite3_get_autocommit(db.db.pointer)) data.database.base64 = snapshot(db);
        saveEdit();
    }
    function saveName() {
        if (!db || !data) return;
        data.database.name = db.name;
        saveEdit();
    }
    function newDraft(name = "Untitled query", sql = "", untitled = false) {
        return {id: data.nextId++, name, sql, note: "", untitled};
    }
    function attach(database) {
        const keep = data && !pristine;
        db = database;
        const image = {name: db.name, base64: snapshot(db)};
        if (keep) {
            data.database = image;
            select(current, false);
            return;
        }
        data = {format, version: 1, database: image, queries: [], nextId: 1};
        removed = [];
        pristine = true;
        const draft = newDraft("Untitled query", editor.value, true);
        data.queries.push(draft);
        select(draft, true);
    }
    function apply(next, loaded, local) {
        install(loaded);
        db = loaded;
        data = next;
        removed = local && Array.isArray(data.removed) ? data.removed : [];
        pristine = local && !!data.pristine;
        delete data.removed;
        delete data.pristine;
        data.nextId = Math.max(...data.queries.map(q => q.id + 1), data.nextId || 1);
        filter.value = "";
        select(data.queries.find(q => q.id === data.currentQueryId), false);
    }
    async function restore() {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return false;
            const next = JSON.parse(raw);
            apply(next, await unpack(next), true);
            return true;
        } catch {
            warning("Couldn't open the local workspace. Open a workspace JSON file.", null);
            return false;
        }
    }
    function setNote(visible) {
        note.hidden = !visible;
        $("note-toggle").setAttribute("aria-expanded", String(visible));
        current.noteOpen = visible;
    }
    function positionEditor(query) {
        if (phone.matches && !query.selection) return;
        editor.focus();
        if (query.selection && editor.firstChild) {
            const [from, to] = query.selection;
            const len = editor.firstChild.length;
            if (from >= 0 && to >= 0 && from <= len && to <= len) {
                getSelection().setBaseAndExtent(editor.firstChild, from, editor.firstChild, to);
            }
        }
        $("sql-pane").scrollTop = query.scroll || 0;
    }
    function select(query, initial) {
        current = query;
        data.currentQueryId = query.id;
        editor.value = query.sql;
        note.value = query.note;
        setNote(query.noteOpen ?? (!!query.note && !phone.matches));
        if (!initial) {
            ui.result.clear();
            ui.status.info("Run SQL query to see the results");
            ui.commandbar.classList.remove("sqlime-disabled");
        }
        if (phone.matches && panel.open) panel.close();
        renderNames();
        renderList();
        renderUndo();
        gutter();
        positionEditor(query);
        persist();
    }
    function renderNames() {
        $("rename").querySelector("span").textContent = current.name;
        $("rename").setAttribute("aria-label", "Rename query " + current.name);
        $("switch-query").querySelector("span").textContent = current.name;
        $("switch-query").setAttribute("aria-label", "Switch query: " + current.name);
        $("note-toggle").classList.toggle("filled", !!current.note);
        $("note-toggle").title = current.note ? "Edit note" : "Add note";
        const count = data.queries.length;
        $("count").textContent = count;
        $("scope").textContent = (count === 1 ? "1 query" : "All " + count + " queries") + " + " + db.name;
    }
    function renderList() {
        const search = filter.value.toLowerCase().trim();
        const matches = data.queries.filter(q => !search ||
            [q.name, q.sql, q.note].some(value => value.toLowerCase().includes(search)));
        $("query-list").replaceChildren(...matches.map(q => {
            const row = document.createElement("button");
            row.innerHTML = svg(q === current ? "check" : "file") + "<strong></strong><small></small>";
            if (q === current) row.setAttribute("aria-current", "true");
            row.querySelector("strong").textContent = q.name;
            const preview = row.querySelector("small");
            preview.textContent = q.note.trim() || q.sql.trim();
            preview.hidden = !preview.textContent;
            preview.classList.toggle("sql", !q.note.trim());
            row.onclick = () => {
                readEditor();
                if (q !== current) select(q, false);
                else {
                    if (phone.matches) panel.close();
                    positionEditor(current);
                }
            };
            return row;
        }));
        $("no-match").hidden = matches.length !== 0;
    }
    filter.oninput = renderList;
    $("clear").onclick = () => {filter.value = ""; renderList(); filter.focus()};
    editor.addEventListener("input", () => {
        if (!current) return;
        saveEdit();
        renderList();
        gutter();
    });
    note.oninput = () => {
        saveEdit();
        renderList();
        $("note-toggle").classList.toggle("filled", !!current.note);
    };
    $("note-toggle").onclick = () => {
        setNote(note.hidden);
        if (note.hidden) positionEditor(current);
        else note.focus();
        persist();
    };
    // A selected SQL fragment is an execution target. Keep the full editor text separately.
    document.addEventListener("selectionchange", () => {
        if (!current) return;
        const selection = getSelection();
        const inside = editor.contains(selection.anchorNode) && editor.contains(selection.focusNode);
        const label = inside && selection.toString().trim() ? "Run selection" : "Run";
        if ($("run-text").textContent !== label) $("run-text").textContent = label;
        if (!inside) return;
        const start = editor.selectionStart;
        const end = start + selection.toString().length;
        const [a,b] = selection.direction === "backward" ? [end,start] : [start,end];
        if (current.selection?.[0] !== a || current.selection?.[1] !== b) {
            current.selection = [a,b];
            persist();
        }
    });
    window.addEventListener("pagehide", () => {
        if (!current) return;
        readEditor();
        persist();
    });

    function naming(edit) {
        if (!current) return;
        readEditor();
        rename = edit;
        if (phone.matches) panel.close();
        $("form-title").textContent = edit ? "Rename query" : "New query";
        $("confirm").textContent = edit ? "Rename" : "Create query";
        $("copy-row").hidden = edit || !current.sql;
        $("copy").checked = true;
        const field = $("query-name");
        field.value = edit ? current.name : "";
        field.setCustomValidity("");
        $("name-dialog").showModal();
        field.select();
    }
    $("new-query").onclick = $("new-mobile").onclick = $("save-as").onclick = () => naming(false);
    $("rename").onclick = $("edit-name").onclick = () => naming(true);
    $("cancel").onclick = () => $("name-dialog").close();
    $("query-name").oninput = event => event.target.setCustomValidity("");
    $("name-form").onsubmit = event => {
        event.preventDefault();
        const field = $("query-name");
        const name = field.value.trim();
        if (!name) {
            field.setCustomValidity("Enter a query name.");
            field.reportValidity();
            return;
        }
        $("name-dialog").close();
        pristine = false;
        filter.value = "";
        if (rename || (current.untitled && $("copy").checked)) {
            current.name = name;
            current.untitled = false;
            renderNames();
            renderList();
            positionEditor(current);
            persist();
        } else {
            const query = newDraft(name, $("copy").checked ? current.sql : "");
            data.queries.push(query);
            select(query, false);
        }
    };

    function renderUndo() {
        const last = removed.at(-1);
        $("undo-box").hidden = !last;
        $("undo-box").querySelector("span").textContent = last ? "Removed “" + last.query.name + "”" : "";
    }
    $("remove").onclick = () => {
        readEditor();
        const index = data.queries.indexOf(current);
        removed.push({index, query: current});
        data.queries.splice(index, 1);
        if (!data.queries.length) data.queries.push(newDraft(undefined, "", true));
        pristine = false;
        select(data.queries[index] || data.queries.at(-1), false);
        $("undo").focus();
    };
    $("undo").onclick = () => {
        readEditor();
        const {index, query} = removed.pop();
        if (data.queries.length === 1 && current.untitled && !current.sql && !current.note) data.queries.pop();
        data.queries.splice(index, 0, query);
        filter.value = "";
        select(query, false);
    };

    $("download").onclick = $("get-sql").onclick = () => {
        readEditor();
        download(current.name.replace(/\.sql$/i, "") + ".sql", current.sql, "text/plain;charset=utf-8");
    };
    $("export-workspace").onclick = () => {
        if (!data) return;
        readEditor();
        if (db.capi.sqlite3_get_autocommit(db.db.pointer)) data.database.base64 = snapshot(db);
        else warning("Export includes committed changes only. Commit the open transaction to include it.", null);
        download(db.name.replace(/\.(sql|sqlite|db)$/i, "") + ".workspace.json",
            JSON.stringify(data, null, 2), "application/json;charset=utf-8");
    };
    async function open(file) {
        if (!file) return;
        $("warning").hidden = true;
        try {
            const next = JSON.parse(await file.text());
            const loaded = await unpack(next);
            if (!loaded) throw Error("Missing database");
            if (data && (!pristine || current.sql || db.name !== "new.db")) {
                $("import-text").textContent = "Replace the current workspace with “" + next.database.name +
                    "” and its " + next.queries.length + (next.queries.length === 1 ? " query?" : " queries?");
                $("import-dialog").showModal();
                $("stay").onclick = () => $("import-dialog").close();
                $("import-dialog").onclose = () => loaded.db.close();
                $("replace").onclick = () => {
                    $("import-dialog").onclose = null;
                    $("import-dialog").close();
                    apply(next, loaded, false);
                };
            } else apply(next, loaded, false);
        } catch {
            warning("Couldn't open this workspace. Choose a Sqlime JSON file.", () => $("workspace-file").click());
        }
    }
    $("open-workspace").onclick = () => $("workspace-file").click();
    $("workspace-file").onchange = event => {
        open(event.target.files[0]);
        event.target.value = "";
    };
    function layout() {
        $(phone.matches ? "mobile-tools" : "tools").append(ui.toolbar);
        if (panel.open) panel.close();
        if (!phone.matches) panel.show();
        if (current) persist();
    }
    phone.onchange = layout;
    layout();
    $("switch-query").onclick = () => {
        panel.showModal();
        panel.querySelector("[aria-current]")?.scrollIntoView({block:"nearest"});
    };
    $("close-queries").onclick = () => panel.close();
    for (const id of ["workspace", "more"]) {
        const trigger = $(id);
        const menu = trigger.popoverTargetElement;
        menu.addEventListener("beforetoggle", event => {
            if (event.newState !== "open") return;
            const box = trigger.getBoundingClientRect();
            menu.style.right = Math.max(8, innerWidth - box.right) + "px";
            menu.style.top = box.bottom + 4 + "px";
            menu.style.maxHeight = innerHeight - box.bottom - 12 + "px";
            if (data) renderNames();
        });
        menu.addEventListener("click", event => {
            if (event.target.closest("button, a, label")) menu.hidePopover();
        });
    }
    function reset() {
        if (data && (!pristine || current.sql || db.name !== "new.db") &&
            !confirm("Start over with an empty workspace? This removes the locally saved database and queries. Export your workspace first to keep a copy.")) return false;
        localStorage.removeItem(key);
        data = current = null;
        return true;
    }
    return {restore, attach, committed, saveName, open, reset};
}
