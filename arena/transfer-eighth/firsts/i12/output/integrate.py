from pathlib import Path
def source(f):return (Path("input/product/js")/f).read_text()
def output(f,s):(Path("site/js")/f).write_text(s)
f="index.js"
s=source(f).replace('import github', 'import { workspace } from "./workspace.js";\nimport github')
s=s.replace("let database;",'''let database;
const drafts = workspace(ui, attach, clearResults);

function attach(db) {
    database = db;
    document.title = db.meaningfulName || "Sqlime - SQLite Playground";
    ui.name.ready(db.name);
}

function clearResults() {
    ui.result.clear();
    ui.status.info(MESSAGES.invite);
    enableCommandBar();
    if (!ui.editor.value && !database.tables.length) showWelcome();
}''')
s=s.replace('    const path = new DatabasePath(window.location.hash.slice(1));','''    const source = window.location.hash.slice(1);
    if (await drafts.reopen(source)) return;
    const path = new DatabasePath(source);''')
s=s.replace('        database = loadedDatabase;\n','').replace('            return false;\n        }\n    } catch','            return false;\n        }\n        attach(loadedDatabase);\n    } catch')
s=s.replace('''    database.query = database.query || storage.get(database.name);

    document.title = database.meaningfulName || document.title;
    ui.name.ready(database.name);
    ui.status.info(MESSAGES.invite);
    ui.editor.value = database.query;
    ui.editor.focus();''','''    ui.status.info(MESSAGES.invite);''')
s=s.replace('    storage.set(database.name, sql);','''    drafts.remember();
    try {
        storage.set(database.name, sql);
    } catch {
        // The workspace status reports local storage errors.
    }''')
s=s.replace('        ui.status.fadeIn();','        drafts.persist(true);\n        ui.status.fadeIn();')
s=s.replace('    document.title = name;', '    document.title = name;\n    drafts.persist();')
s=s[:s.index('function showStarted()')] + '''function showStarted() {
    const source = database.path.toHash().slice(1);
    if (drafts.start(database, source)) return;
    const old = storage.get(database.name);
    if (database.query) {
        ui.editor.value = database.query;
        execute(database.query);
        enableCommandBar();
    } else if (old && !database.tables.length) {
        ui.editor.value = old;
        enableCommandBar();
    } else if (database.tables.length) {
        showTableContent(database.tables[0]);
        enableCommandBar();
    } else {
        showWelcome();
    }
    if (!matchMedia("(max-width: 800px)").matches) ui.editor.focus();
    drafts.remember();
    drafts.persist();
}

'''+s[s.index('// showTables shows'):]
s=s.replace('const file = event.detail;', '''const file = event.detail;
    if (/\\.json$/i.test(file.name)) return drafts.openWorkspace(file);''')
s=s.replace('    storage.remove(DEFAULT_NAME);','''    if (ui.editor.value && !confirm("Start from scratch? This clears the local workspace.")) {
        event.preventDefault();
        return;
    }
    localStorage.removeItem("sqlime.workspace." + new URL("./", location.href).pathname);
    storage.remove(DEFAULT_NAME);''').replace('ui.buttons.reset.addEventListener("click", ()','ui.buttons.reset.addEventListener("click", (event)')
s=s.replace('    execute(event.detail);','    execute(event.detail).catch(() => {});')
s=s.replace('    showStarted();','    showStarted();')
s=s.replace('    database.name = name;','    database.name = name;')
s=s.replace('    const query = QUERIES.tableContent.replace("{}", table);','    const query = QUERIES.tableContent.replace("{}", table);')
output(f,s)
f='components/sqlime-editor.js'
s=source(f).replace('document.execCommand("insertHTML", false, text);','document.execCommand("insertText", false, text);')
s=s.replace('''        return this.innerText;''','''        return plainText(this);''').replace('this.innerText = newValue;', 'this.textContent = newValue || "";')
s=s.replace('''    get query() {
        const selectedQuery = window.getSelection().toString().trim();
        return selectedQuery || this.innerText;
    }''','''    get query() {
        const range = this.offsets();
        if (!range) return this.value;
        return this.value.slice(range[0], range[1]).trim() || this.value;
    }

    // Offsets in the plain SQL survive a DOM replacement when switching queries.
    offsets() {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        const range = selection.getRangeAt(0);
        if (!this.contains(range.commonAncestorContainer)) return;
        const count = (node, pos) => {
            if (node === this.firstChild && node.nodeType === Node.TEXT_NODE) return pos;
            const prefix = document.createRange();
            prefix.selectNodeContents(this);
            prefix.setEnd(node, pos);
            return plainText(prefix.cloneContents()).length;
        };
        return [count(range.startContainer, range.startOffset), count(range.endContainer, range.endOffset)];
    }

    restore(range) {
        super.focus({ preventScroll: true });
        const node = this.firstChild;
        if (!node) return;
        const start = Math.min(range?.[0] ?? node.length, node.length);
        const end = Math.min(range?.[1] ?? start, node.length);
        window.getSelection().setBaseAndExtent(node, start, node, end);
    }''')
s=s.replace('// handleIndent indents', '''// Browsers create block rows for Enter and a placeholder break for empty lines.
function plainText(root) {
    let text = "";
    for (const node of root.childNodes) {
        if (node.nodeName === "DIV" && node.previousSibling) text += "\\n";
        if (node.nodeName === "BR") {
            if (node.nextSibling) text += "\\n";
        } else {
            text += node.nodeType === Node.TEXT_NODE ? node.data : plainText(node);
        }
    }
    return text;
}

// handleIndent indents''')
s=s.replace('if (event.key != "Tab")', 'if (event.key != "Tab" || event.shiftKey || event.ctrlKey || event.altKey)').replace('document.execCommand("insertHTML", false, " ".repeat(TAB_WIDTH));','document.execCommand("insertText", false, " ".repeat(TAB_WIDTH));')
s=s.replace('        if (handleIndent(this, event)) return;', '''        if (event.isComposing) return;
        if (event.key === "Escape") {
            document.querySelector("#execute").focus();
            return;
        }
        if (handleIndent(this, event)) return;''')
output(f,s)
f='controllers/actions.js'
s=source(f)
s=s[:s.index('        const btn =')] + '''        const btn = event.target.closest("button");
        if (!btn) return;

''' + s[s.index('        const handler ='):]
output(f,s)
f='controllers/shortcuts.js'
s=source(f).replace('        if (!event.ctrlKey','        if (event.target.closest("dialog") || event.isComposing) return;\n        if (!event.ctrlKey')
output(f,s)
