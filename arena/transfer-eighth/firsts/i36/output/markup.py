from pathlib import Path
p=Path('site/index.html')
s=p.read_text().replace('initial-scale=1.0','initial-scale=1.0, interactive-widget=resizes-content')
s=s.replace('class="header-logo"', 'class="header-logo" title="New database" aria-label="New database"').replace('<img src="img/favicon-64x64.png">','<img src="img/favicon-64x64.png" alt="">')
s=s.replace('<span>SQLite Playground</span> &nbsp;//','<span>SQLite Playground &nbsp;//</span>').replace('id="db-name"','id="db-name" aria-label="Database name"')
s=s.replace('<tool-bar id="toolbar" class="toolbar hidden-mobile"></tool-bar>', '''<div id="desktop-tools"><tool-bar id="toolbar" class="toolbar"></tool-bar></div>
            <button type="button" class="ws-action mobile" id="files" aria-haspopup="dialog">
                Files <svg class="ws-icon" aria-hidden="true"><use href="#chevron"/></svg>
            </button>''')
s=s.replace('        <section class="sqlime-editor-section">','''        <link rel="stylesheet" href="css/workspace.css">
        <svg aria-hidden="true" width="0" height="0" style="position:absolute">
            <symbol id="chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
            <symbol id="plus" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></symbol>
            <symbol id="pencil" viewBox="0 0 24 24"><path d="m16 4 4 4M4 20l5-1 12-12a3 3 0 0 0-4-4L5 15Z"/></symbol>
            <symbol id="download" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></symbol>
            <symbol id="folder" viewBox="0 0 24 24"><path d="M3 19V5h6l3 3h8v3M3 19h16l3-8H6Z"/></symbol>
            <symbol id="close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
        </svg>
        <aside class="sidebar" aria-label="Query workspace">
            <div class="ws-head">
                <h2>Queries</h2>
                <button type="button" class="ws-action" data-new>
                    <svg class="ws-icon" aria-hidden="true"><use href="#plus"/></svg> New query
                </button>
            </div>
            <div id="desktop-list">
                <nav id="query-list" aria-label="Queries"></nav>
            </div>
            <div id="desktop-transfer">
                <div class="transfer" id="transfer">
                    <button type="button" class="ws-action" id="open-workspace" title="Open workspace JSON">
                        <svg class="ws-icon" aria-hidden="true"><use href="#folder"/></svg>Open workspace <small>.json</small>
                    </button>
                    <input type="file" id="workspace-file" hidden accept=".json,application/json">
                    <button type="button" class="ws-action" id="export-workspace" title="Export all queries and the database">
                        <svg class="ws-icon" aria-hidden="true"><use href="#download"/></svg>Export workspace <small>.json</small>
                    </button>
                </div>
            </div>
        </aside>
        <main>
            <div class="ws-head">
                <h2 id="query-title" class="desktop"></h2>
                <button type="button" class="ws-action mobile" id="switch-query" aria-haspopup="dialog" aria-label="Switch queries">
                    <span></span><svg class="ws-icon" aria-hidden="true"><use href="#chevron"/></svg>
                </button>
                <span id="persistence" role="status"></span>
                <button type="button" class="ws-action mobile" data-new aria-label="New query">
                    <svg class="ws-icon" aria-hidden="true"><use href="#plus"/></svg> New
                </button>
                <button type="button" class="ws-action" id="edit-query" aria-haspopup="dialog" title="Edit name and note or remove query">
                    <svg class="ws-icon" aria-hidden="true"><use href="#pencil"/></svg> Edit<span class="desktop"> query</span>
                </button>
            </div>
            <div id="notice" role="status" hidden>
                <span></span>
                <button type="button" class="ws-action" id="undo" hidden>Undo</button>
                <button type="button" class="ws-action" id="dismiss" aria-label="Dismiss">
                    <svg class="ws-icon" aria-hidden="true"><use href="#close"/></svg>
                </button>
            </div>
            <details id="query-note" hidden>
                <summary><span></span></summary>
                <div></div>
            </details>
        <section class="sqlime-editor-section">''')
s=s.replace('id="editor" class="sqlime-editor"', 'id="editor" class="sqlime-editor" role="textbox" aria-label="SQL editor" aria-multiline="true" autocapitalize="off" autocorrect="off"')
s=s.replace('''    </div>

    <script src="./js/sqlite/sqlite3.js">''','''        </main>
    </div>

    <dialog id="query-dialog" aria-labelledby="query-heading">
        <form id="query-form">
            <div class="ws-head">
                <h2 id="query-heading"></h2>
                <button type="button" class="ws-action" data-close aria-label="Close">
                    <svg class="ws-icon" aria-hidden="true"><use href="#close"/></svg>
                </button>
            </div>
            <label for="query-name">Query name</label>
            <input id="query-name" type="text" required autocomplete="off" autofocus>
            <label for="query-description">Note <small>(optional)</small></label>
            <textarea id="query-description" rows="3"></textarea>
            <label class="option" id="copy-option">
                <input id="copy-current" type="checkbox" checked> Use current SQL
            </label>
            <label class="option" id="keep-option">
                <input id="keep-previous" type="checkbox" checked> <span></span>
            </label>
            <div class="ws-buttons">
                <button type="button" class="ws-action" id="remove-query" aria-label="Remove query">Remove</button>
                <button type="button" class="ws-action" data-close>Cancel</button>
                <button type="submit" class="ws-action primary" id="save-query"></button>
            </div>
        </form>
    </dialog>
    <dialog id="queries" aria-labelledby="queries-heading">
        <div class="ws-head">
            <h2 id="queries-heading">Queries</h2>
            <button type="button" class="ws-action" data-close aria-label="Close">
                <svg class="ws-icon" aria-hidden="true"><use href="#close"/></svg>
            </button>
        </div>
        <div id="mobile-list"></div>
    </dialog>
    <dialog id="file-dialog" aria-labelledby="file-heading">
        <div class="ws-head">
            <h2 id="file-heading">Files</h2>
            <button type="button" class="ws-action" data-close aria-label="Close">
                <svg class="ws-icon" aria-hidden="true"><use href="#close"/></svg>
            </button>
        </div>
        <div id="mobile-tools"></div>
        <div id="mobile-transfer"></div>
    </dialog>

    <script src="./js/sqlite/sqlite3.js">''')
p.write_text(s)
p=Path('site/js/components/command-bar.js')
s=p.read_text().replace('</button>`;','''</button>
<button id="download-sql" title="Download current query as a UTF-8 SQL file" aria-label="Download query .sql">
    <svg class="ws-icon" aria-hidden="true"><use href="#download"/></svg> .sql
</button>`;''')
p.write_text(s)
p=Path('site/js/components/toolbar.js')
s=p.read_text().replace('<label title="⌃O or ⌘O"','<label tabindex="0" role="button" title="⌃O or ⌘O"').replace('class="button button--small button-help"', 'class="button button--small button-help" aria-label="About"')
s=s.replace('        this.file.addEventListener', '''        this.btnOpenFile.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                this.file.click();
            }
        });
        this.file.addEventListener''')
s=s.replace('            this.dispatchEvent(new CustomEvent("open-file"', '            this.file.value = "";\n            this.dispatchEvent(new CustomEvent("open-file"')
p.write_text(s)
p=Path('site/js/components/sqlime-editor.js')
s=p.read_text().replace('document.execCommand("insertHTML", false, text);','document.execCommand("insertText", false, text);').replace('if (event.key != "Tab")','if (event.key != "Tab" || event.shiftKey)').replace('    onKeydown(event) {','''    onKeydown(event) {
        // Let keyboard users leave the editor without changing SQL indentation.
        if (event.key === "Escape") {
            this.dispatchEvent(new Event("leave"));
            return;
        }''').replace('const selectedQuery = window.getSelection().toString().trim();','''const selection = window.getSelection();
        const selectedQuery = this.contains(selection.anchorNode) && this.contains(selection.focusNode)
            ? selection.toString().trim() : "";''')
p.write_text(s)
