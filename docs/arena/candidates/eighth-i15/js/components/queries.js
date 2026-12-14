import { downloadSQL, exportWorkspace, writeLocal } from "../workspace.js";

const $ = id => document.getElementById(id);
const picker = $("picker");
const files = $("files");
const details = $("details");
const queryName = $("query-name");
const queryNote = $("query-note");
const fork = $("fork-option");
const editor = $("editor");
const narrow = matchMedia("(max-width: 56rem)");

function title(query) {
    return query.name || "Untitled query";
}

function makeQuery(id, sql = "", name = "", note = "") {
    return { id, sql, name, note };
}

// One editor, shared by all drafts. Only activation replaces its contents.
// The application remains responsible for running SQL and displaying results.
class Queries {
    constructor(onSwitch, onImport) {
        this.onSwitch = onSwitch;
        this.bindFiles(onImport);
        this.bindQueries();
        $("workspace").disabled = true;
        this.reflow();
        narrow.addEventListener("change", () => this.reflow());
    }

    reflow() {
        if (narrow.matches) {
            picker.append($("queries"));
            $("phone-tools").append($("toolbar"));
        } else {
            picker.close();
            document.querySelector(".grid main").before($("queries"));
            $("workspace").before($("toolbar"));
        }
    }

    get current() {
        return this.session.queries.find(q => q.id === this.session.currentId);
    }

    get hasWork() {
        return this.session && (this.session.queries.length > 1 ||
            this.current.sql || this.current.note || this.current.name ||
            this.database.meaningfulName || this.database.tables.length);
    }

    open(database, session, source) {
        this.database = database;
        this.session = session || {
            queries: [makeQuery(1, editor.value)],
            currentId: 1,
        };
        this.session.name = database.name;
        this.session.source = source;
        this.removed = null;
        $("removed").hidden = true;
        $("workspace").disabled = false;
        this.activate(this.current.id, true);
        this.persist(true);
    }

    persist(replace = false) {
        this.session.name = this.database.name;
        writeLocal(this.session, this.database, replace);
    }

    capture() {
        if (!this.session) return;
        this.current.sql = editor.value;
        this.preview($("query-list").querySelector("[aria-current]"), this.current);
        this.persist();
    }

    activate(id, opening = false) {
        this.session.currentId = id;
        this.original = this.current.sql;
        editor.value = this.current.sql;
        editor.scrollTop = 0;
        this.render();
        if (!opening) {
            this.persist();
            this.onSwitch();
        }
        if (!narrow.matches) editor.focus();
        else if (!opening) $("switch-query").focus({ preventScroll: true });
    }

    preview(row, query) {
        const preview = row.querySelector("small");
        preview.textContent = query.note || query.sql.trim() || "Blank query";
        preview.classList.toggle("sql", !query.note && !!query.sql);
    }

    render() {
        const { queries, currentId } = this.session;
        const list = $("query-list");
        list.replaceChildren();
        for (const q of queries) {
            const button = document.createElement("button");
            button.className = "draft";
            button.innerHTML = '<svg aria-hidden="true"><use href="#file"/></svg><span><strong></strong><small></small></span>';
            button.querySelector("strong").textContent = title(q);
            this.preview(button, q);
            button.title = title(q);
            if (q.id === currentId) button.setAttribute("aria-current", "true");
            button.addEventListener("click", () => {
                picker.close();
                if (q.id !== currentId) this.activate(q.id);
            });
            list.append(button);
        }
        const query = this.current;
        $("count").textContent = queries.length;
        $("current-name").textContent = title(query);
        $("current-name").title = title(query);
        $("switch-query").querySelector("span").textContent = title(query);
        $("switch-query").setAttribute("aria-label", "Switch queries, current " + title(query));
        $("save-query").textContent = query.name ? "Save as…" : "Save query";
        $("note").textContent = query.note;
        $("note").hidden = !query.note;
        if (!narrow.matches) list.querySelector("[aria-current]").scrollIntoView({ block: "nearest" });
    }

    nextId() {
        return 1 + Math.max(this.removed?.query.id || 0, ...this.session.queries.map(q => q.id));
    }

    showDetails(mode) {
        this.mode = mode;
        const editing = mode === "edit";
        const copy = mode === "copy";
        const query = this.current;
        $("detail-title").textContent = editing ? "Edit query" : copy ? "Save query as" : "Save query";
        $("remove").hidden = !editing;
        queryName.value = copy ? "" : query.name;
        queryName.setCustomValidity("");
        queryNote.value = query.note;
        fork.hidden = !copy || this.original === query.sql;
        $("keep-both").checked = false;
        details.showModal();
        queryName.select();
    }

    saveDetails() {
        const name = queryName.value.trim();
        if (!name) {
            queryName.setCustomValidity("Enter a query name.");
            queryName.reportValidity();
            return;
        }
        const note = queryNote.value;
        const query = this.current;
        details.close();
        if (this.mode === "copy") {
            const copy = makeQuery(this.nextId(), editor.value, name, note);
            if (!fork.hidden && !$("keep-both").checked) query.sql = this.original;
            this.session.queries.push(copy);
            this.activate(copy.id);
        } else {
            Object.assign(query, { name, note, sql: editor.value });
            if (this.mode === "name") this.original = query.sql;
            this.render();
            this.persist();
        }
    }

    remove() {
        const queries = this.session.queries;
        const index = queries.indexOf(this.current);
        this.removed = { index, query: queries.splice(index, 1)[0] };
        if (!queries.length) {
            this.removed.placeholder = makeQuery(this.nextId());
            queries.push(this.removed.placeholder);
        }
        details.close();
        this.activate((queries[index] || queries.at(-1)).id);
        $("removed").hidden = false;
        $("removed").querySelector("span").textContent = "Removed “" + title(this.removed.query) + "”";
        $("undo").focus();
    }

    undo() {
        const { index, query, placeholder } = this.removed;
        const queries = this.session.queries;
        if (placeholder && !placeholder.name && !placeholder.sql && !placeholder.note && queries.includes(placeholder)) {
            queries.splice(queries.indexOf(placeholder), 1);
        }
        queries.splice(index, 0, query);
        this.dismiss();
        this.activate(query.id);
    }

    dismiss() {
        $("removed").hidden = true;
        this.removed = null;
    }

    bindQueries() {
        editor.addEventListener("input", () => this.capture());
        $("new-query").onclick = () => {
            picker.close();
            const query = makeQuery(this.nextId());
            this.session.queries.push(query);
            this.activate(query.id);
            editor.focus();
        };
        $("switch-query").onclick = () => {
            picker.showModal();
            $("query-list").querySelector("[aria-current]").focus();
        };
        $("close-list").onclick = () => picker.close();
        $("save-query").onclick = () => this.showDetails(this.current.name ? "copy" : "name");
        $("edit-query").onclick = () => this.showDetails("edit");
        $("note").onclick = () => {
            this.showDetails("edit");
            queryNote.focus();
        };
        queryName.oninput = () => queryName.setCustomValidity("");
        $("query-form").onsubmit = event => {
            event.preventDefault();
            this.saveDetails();
        };
        $("cancel").onclick = () => details.close();
        $("remove").onclick = () => this.remove();
        $("undo").onclick = () => this.undo();
        $("dismiss").onclick = () => this.dismiss();
    }

    bindFiles(onImport) {
        $("workspace").onclick = () => {
            const count = this.session.queries.length;
            $("workspace-size").textContent = count + (count === 1 ? " query" : " queries") + " · " + this.session.name;
            $("sql-name").textContent = title(this.current);
            files.showModal();
        };
        $("close-files").onclick = () => files.close();
        $("export-workspace").onclick = () => {
            exportWorkspace(this.session);
            files.close();
        };
        $("download-query").onclick = () => {
            downloadSQL(this.current);
            files.close();
        };
        $("import-workspace").onclick = () => $("workspace-file").click();
        $("workspace-file").onchange = event => {
            const file = event.target.files[0];
            if (!file) return;
            event.target.value = "";
            files.close();
            onImport(file);
        };
        $("toolbar").addEventListener("open-file", () => files.close());
        $("toolbar").addEventListener("open-url", () => files.close());
    }
}

export { Queries };
