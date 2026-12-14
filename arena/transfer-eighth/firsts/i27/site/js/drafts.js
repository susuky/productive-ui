import { download, exportJSON, importJSON } from "./workspace.js";

const el = selector => document.querySelector(selector);
const files = el("#files");
const edit = el("#edit");
const options = el("#options");
const mobileList = el("#phone-queries");
const list = el("#drafts");
const filter = el("#filter");
const note = el("#query-note");
const formName = el("#query-name");
const formNote = el("#edit-note");
const phone = matchMedia("(max-width: 48rem)");

function fresh(name = "Untitled", sql = "") {
    return { name, sql, note: "", untitled: true };
}

export function setupDrafts(ui, persist, restore, snapshot) {
    let state, original, removed, mode;
    const active = () => state.queries[state.current];

    function load(next) {
        state = next;
        removed = null;
        el("#removed").hidden = true;
        display(true);
    }

    function start(sql, preview = false) {
        const query = fresh("Untitled", sql);
        if (preview) query.preview = true;
        load({ queries: [query], current: 0 });
    }

    function renderList() {
        const term = filter.value.trim().toLowerCase();
        const queries = state.queries;
        el("#count").textContent = queries.length;
        const items = [];
        queries.forEach((q, i) => {
            if (term && ![q.name, q.sql, q.note].some(s => s.toLowerCase().includes(term))) return;
            const btn = document.createElement("button");
            btn.className = "draft";
            btn.dataset.index = i;
            btn.title = q.name;
            btn.setAttribute("aria-label", q.name);
            if (i === state.current) btn.setAttribute("aria-current", "true");
            const title = document.createElement("strong");
            title.textContent = q.name;
            btn.append(title);
            if (q.note.trim()) {
                const preview = document.createElement("small");
                preview.textContent = q.note.trim();
                btn.append(preview);
            }
            items.push(btn);
        });
        if (!items.length) {
            const empty = document.createElement("p");
            empty.textContent = "No matches";
            items.push(empty);
        }
        list.replaceChildren(...items);
    }

    function setNote(open) {
        note.hidden = !open;
        el("#toggle-note").setAttribute("aria-expanded", open);
        el("#toggle-note").classList.toggle("has-note", !!active().note);
    }

    function display(changeText, resetFilter = true) {
        const current = active();
        original = { ...current };
        if (changeText) {
            ui.editor.value = current.sql;
            ui.editor.scrollTop = 0;
            ui.result.clear();
            ui.status.info("Run SQL query to see the results");
        }
        el("#query-title").textContent = el("#mobile-title").textContent = current.name;
        el("#switcher").setAttribute("aria-label", "Queries · " + current.name);
        el("#query-title").title = current.name;
        el("#save-query").textContent = current.untitled ? "Save query" : "Save as";
        el("#save-query").title = current.untitled ? "Name this draft" : "Save as a new query";
        note.value = current.note;
        setNote(!!current.note);
        if (resetFilter) filter.value = "";
        renderList();
        revealCurrent();
        ui.commandbar.classList.remove("sqlime-disabled");
    }

    function revealCurrent() {
        const row = list.querySelector("[aria-current]");
        if (!row) return;
        if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
        if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
            list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
        }
    }

    function returnToWork() {
        if (phone.matches) el("#switcher").focus({ preventScroll: true });
        else ui.editor.focus();
    }

    function switchTo(i, resetFilter = true) {
        mobileList.close();
        state.current = i;
        display(true, resetFilter);
        persist();
        returnToWork();
    }

    function nextName(base) {
        let name = base;
        for (let suffix = 2; state.queries.some(q => q.name === name); suffix++) {
            name = base + " " + suffix;
        }
        return name;
    }

    function showForm(action) {
        options.close();
        mode = action;
        const current = active();
        const duplicate = action === "copy" || action === "saveAs";
        const label = {rename:"Rename query", save:"Save query", copy:"Duplicate query", saveAs:"Save as new query"}[action];
        el("#edit-heading").textContent = label;
        el("#submit-query").textContent = duplicate ? "Save as" : "Save query";
        formName.value = duplicate ? nextName(current.name + " copy") : action === "save" ? "" : current.name;
        formNote.value = current.note;
        el("#keep-original").hidden = !(action === "saveAs" && current.sql !== original.sql);
        el("#keep-original").textContent = "Your edits go into the new query. “" + current.name + "” keeps its previous SQL.";
        el("#name-error").hidden = true;
        edit.showModal();
        formName.select();
    }

    el("#query-form").onsubmit = event => {
        event.preventDefault();
        const name = formName.value.trim();
        const duplicate = mode === "copy" || mode === "saveAs";
        if (!name || state.queries.some((q, i) =>
            (duplicate || i !== state.current) && q.name.toLowerCase() === name.toLowerCase())) {
            const error = el("#name-error");
            error.textContent = !name ? "Enter a query name." : "A query already has this name.";
            error.hidden = false;
            formName.select();
            return;
        }
        const query = { name, note: formNote.value, sql: ui.editor.value };
        if (duplicate) {
            if (mode === "saveAs") active().sql = original.sql;
            state.current = state.queries.push(query) - 1;
        } else {
            state.queries[state.current] = query;
        }
        edit.close();
        display(duplicate);
        persist();
        returnToWork();
    };

    ui.editor.addEventListener("input", () => {
        active().sql = ui.editor.value;
        delete active().preview;
        if (filter.value) renderList();
        persist();
    });
    note.oninput = () => {
        active().note = note.value;
        setNote(true);
        renderList();
        persist();
    };
    el("#toggle-note").onclick = () => {
        setNote(note.hidden);
        if (!note.hidden) note.focus();
    };
    el("#save-query").onclick = () => showForm(active().untitled ? "save" : "saveAs");
    el("#query-menu").onclick = () => {
        el("#options-heading").textContent = active().name;
        options.showModal();
    };
    el("#rename-query").onclick = () => showForm("rename");
    el("#duplicate-query").onclick = () => showForm("copy");
    el("#remove-query").onclick = () => {
        options.close();
        const i = state.current;
        const [query] = state.queries.splice(i, 1);
        const blank = !state.queries.length ? fresh() : null;
        if (blank) state.queries.push(blank);
        removed = { query, i, blank };
        el("#removed-label").textContent = "Removed “" + query.name + "”";
        el("#removed").hidden = false;
        switchTo(Math.min(i, state.queries.length - 1));
        el("#undo").focus({ preventScroll: true });
    };
    el("#undo").onclick = () => {
        const { query, i, blank } = removed;
        if (blank && state.queries[0] === blank && !blank.sql && !blank.note) state.queries.shift();
        query.name = nextName(query.name);
        state.queries.splice(i, 0, query);
        removed = null;
        el("#removed").hidden = true;
        switchTo(i);
    };
    el("[data-dismiss]").onclick = () => {
        removed = null;
        el("#removed").hidden = true;
        returnToWork();
    };

    filter.oninput = renderList;
    list.onclick = e => {
        const row = e.target.closest(".draft");
        if (!row) return;
        const i = Number(row.dataset.index);
        if (i !== state.current) switchTo(i, false);
        else { mobileList.close(); returnToWork(); }
    };
    el("#new-query").onclick = () => {
        state.queries.push(fresh(nextName("Untitled")));
        switchTo(state.queries.length - 1);
        ui.editor.focus();
    };
    el("#switcher").onclick = () => {
        mobileList.showModal();
        revealCurrent();
    };
    el("#workspace").onclick = () => {
        const { queries, name } = snapshot();
        el("#export-caption").textContent = name + " · " + queries.length +
            (queries.length === 1 ? " query" : " queries") + " with notes";
        el("#import-error").hidden = true;
        files.showModal();
    };
    el("#export-workspace").onclick = () => {
        const { image, ...draft } = snapshot();
        exportJSON(draft, image);
        files.close();
    };
    el("#open-workspace").onclick = () => el("#import-file").click();
    async function openJSON(file) {
        try {
            const incoming = await importJSON(file);
            if ((state.queries.length > 1 || active().note || active().sql || !active().untitled ||
                snapshot().image.length) && !confirm("Replace this workspace with “" + file.name + "”?")) return;
            await restore(incoming);
            files.close();
        } catch {
            if (!files.open) el("#workspace").click();
            const error = el("#import-error");
            error.textContent = "Could not open this file. Choose a Sqlime workspace JSON file.";
            error.hidden = false;
        }
    }
    el("#import-file").onchange = event => {
        const input = event.target;
        if (input.files.length) openJSON(input.files[0]);
        input.value = "";
    };
    for (const button of document.querySelectorAll("[data-sql]")) {
        button.onclick = () => {
            download(active().name + ".sql", ui.editor.value, "text/plain");
            button.closest("dialog").close();
        };
    }
    for (const button of document.querySelectorAll("[data-close]")) {
        button.onclick = () => button.closest("dialog").close();
    }
    for (const dialog of [files, options, mobileList]) {
        dialog.onclick = e => {
            if (e.target !== dialog) return;
            const box = dialog.getBoundingClientRect();
            if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
        };
    }
    function layout() {
        mobileList.close();
        (phone.matches ? mobileList : el("#sidebar")).append(el("#queries"));
        el(phone.matches ? "#mobile-tools" : "#desktop-tools").append(ui.toolbar);
    }
    ui.toolbar.addEventListener("click", e => {
        if (e.target.closest("a")) files.close();
    });
    phone.onchange = layout;
    layout();
    return { start, load, openJSON, closeFiles: () => files.close(), data: () => state };
}
