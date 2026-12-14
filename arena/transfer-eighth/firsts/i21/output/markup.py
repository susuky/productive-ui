from pathlib import Path
def replace(path,pairs):
 p=Path('site')/path
 s=p.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
replace('index.html',[
('<div class="grid">','<main class="grid">'),
('<img src="img/favicon-64x64.png">','<img src="img/favicon-64x64.png" alt="Sqlime · New database">'),
('<span>SQLite Playground</span> &nbsp;//','<span>SQLite Playground &nbsp;//</span>'),
('<db-name id="db-name"', '<db-name role="textbox" aria-label="Database name" id="db-name"'),
('<tool-bar id="toolbar" class="toolbar hidden-mobile"></tool-bar>', '''<div id="desktop-tools"><tool-bar id="toolbar" class="toolbar"></tool-bar></div>
            <button class="workspace" id="workspace" aria-haspopup="dialog">Workspace
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </button>'''),
('<section class="sqlime-editor-section">','''<div class="bench">
        <div id="shelf">
            <aside id="library" aria-label="Queries">
                <div class="lib-head">
                    <h2 id="queries-title">Queries <span id="count"></span></h2>
                    <button id="create" class="primary" disabled>Save query</button>
                </div>
                <div class="search-wrap">
                    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>
                    <input id="search" type="search" placeholder="Search queries" aria-label="Search queries">
                </div>
                <div id="queries"></div>
                <button id="clear-filter" hidden>Clear search</button>
            </aside>
        </div>
        <div class="work">
        <section class="sqlime-editor-section" aria-label="Query editor">
            <div class="query-head">
                <button id="switcher" aria-label="Switch queries" aria-haspopup="dialog">
                    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"/></svg>
                    <span id="mobile-title"></span>
                    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                </button>
                <h2 id="query-title">Untitled query</h2>
                <button id="phone-create" disabled>Save query</button>
                <div id="desktop-actions">
                    <div id="query-actions">
                        <button id="rename"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 15 12-12 5 5-12 12-6 1zM13 6l5 5"/></svg>Rename</button>
                        <button id="download-sql"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>Download .sql</button>
                        <button id="remove"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>Remove</button>
                    </div>
                </div>
                <button id="more" aria-label="Query actions" aria-haspopup="dialog"><svg class="icon dots" viewBox="0 0 24 24" aria-hidden="true"><circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/></svg></button>
            </div>
            <label class="annotation">
                <span aria-hidden="true">--</span>
                <textarea rows="1" id="note" aria-label="Query note" placeholder="Add a note"></textarea>
            </label>'''),
('<sqlime-editor id="editor"', '<sqlime-editor id="editor" role="textbox" aria-label="SQL editor" aria-multiline="true" aria-description="Tab to indent, Escape to move to Run, Control or Command + Enter to execute."'),
('class="sqlime-commandbar sqlime-disabled"></command-bar>', 'class="sqlime-commandbar sqlime-disabled"></command-bar>'),
('<section class="sqlime-result-section">', '''<div class="state-line">
            <div id="save-state" role="status"></div><button id="retry" hidden>Retry save</button>
            <span id="removed" role="status"></span><button id="undo" hidden>Undo</button>
        </div>
        <section class="sqlime-result-section" aria-label="Results">'''),
('<sqlime-status id="status"','<sqlime-status role="status" id="status"'),
('<sqlime-result id="result"','<sqlime-result id="result" tabindex="0" role="region" aria-label="SQL results"'),
('    </div>\n\n    <script src=', '''        </div>
        </div>
    </main>

    <dialog id="library-dialog" aria-labelledby="queries-title">
        <button class="close" aria-label="Close queries">×</button>
    </dialog>
    <dialog id="actions-dialog" aria-labelledby="action-title">
        <div class="dialog-head"><h2 id="action-title"></h2><button class="close" aria-label="Close query actions">×</button></div>
    </dialog>
    <dialog id="files" aria-labelledby="files-title">
        <div class="dialog-head"><h2 id="files-title">Workspace</h2><button class="close" aria-label="Close workspace">×</button></div>
        <p id="summary"></p>
        <button id="export" class="primary">Export workspace .json</button>
        <button id="import">Open workspace .json</button>
        <input type="file" id="json-file" accept=".json,application/json" hidden aria-label="Workspace JSON">
        <div id="phone-tools"></div>
    </dialog>
    <dialog id="naming" aria-labelledby="naming-title">
        <form id="query-form">
            <div class="dialog-head"><h2 id="naming-title"></h2><button type="button" class="close" aria-label="Cancel">×</button></div>
            <label>Query name<input id="query-name" type="text" autocomplete="off" autofocus required></label>
            <label id="copy-row"><input type="checkbox" id="copy" checked>Copy current SQL</label>
            <label id="new-note-label">Note<textarea id="new-note" rows="2" placeholder="Optional"></textarea></label>
            <button type="submit" id="submit-name" class="primary">Save query</button>
        </form>
    </dialog>
    <link rel="stylesheet" href="css/workspace.css">
    <script src=''')
])
replace('js/components/toolbar.js',[
('label title=', 'label tabindex="0" role="button" title='),
('<input type="file">','<input type="file" aria-label="Open database file">'),
('href="about.html"', 'aria-label="About" href="about.html"'),
('role="img"','aria-hidden="true"'),
('this.file.addEventListener("change",','''this.btnOpenFile.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                this.file.click();
            }
        });
        this.file.addEventListener("change",'''),
('this.dispatchEvent(new CustomEvent("open-file", { detail: file }));','this.file.value = "";\n            this.dispatchEvent(new CustomEvent("open-file", { detail: file }));')
])
replace('js/components/command-bar.js',[('role="img"','aria-hidden="true"'),('    share\n','    share\n')])
replace('js/components/sqlime-editor.js',[
('this.contentEditable = "true";','this.contentEditable = "plaintext-only";'),
('if (handleIndent(this, event)) return;', '''if (event.isComposing) return;
        if (event.key === "Escape") {
            document.querySelector("#execute").focus();
            return;
        }
        if (handleIndent(this, event)) return;'''),
('document.execCommand("insertHTML"', 'document.execCommand("insertText"'),
('return this.innerText;', 'return editorText(this);'),
('this.innerText = newValue;', 'this.textContent = newValue || "";'),
('const selectedQuery = window.getSelection().toString().trim();\n        return selectedQuery || this.innerText;', '''const selection = window.getSelection();
        if (this.contains(selection.anchorNode) && this.contains(selection.focusNode)) {
            const sql = selection.toString().trim();
            if (sql) return sql;
        }
        return this.value;'''),
('if (event.key != "Tab")','if (event.key != "Tab" || event.shiftKey)'),
('// handleIndent indents', '''// Chromium represents multiline insertions as blocks. A trailing filler
// break inside an empty block is the caret position, not another SQL line.
export function editorText(root) {
    let text = "";
    for (const child of root.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) text += child.data;
        else if (child.nodeName === "BR") {
            if (child.nextSibling) text += "\\n";
        } else {
            if (child.previousSibling && child.nodeName === "DIV") text += "\\n";
            text += editorText(child);
        }
    }
    return text;
}

// handleIndent indents''')
])
replace('js/controllers/shortcuts.js',[('if (!event.ctrlKey && !event.metaKey)', 'if (event.isComposing || event.target.closest("dialog") || (!event.ctrlKey && !event.metaKey))')])
