from pathlib import Path
page=Path('site/index.html')
s=page.read_text()
s=s.replace('<img src="img/favicon-64x64.png">','<img src="img/favicon-64x64.png" alt="Sqlime">').replace('href="./" class="header-logo"','href="./" class="header-logo" title="Start from scratch" aria-label="Start from scratch"')
s=s.replace('&nbsp;//','<span class="slash">&nbsp;//</span>').replace('<db-name id="db-name"','<db-name role="textbox" aria-label="Database name" title="Rename database" id="db-name"')
s=s.replace('<tool-bar id="toolbar" class="toolbar hidden-mobile"></tool-bar>', '''<div id="tools">
                <tool-bar id="toolbar" class="toolbar"></tool-bar>
                <button id="files" class="action" aria-haspopup="dialog" aria-label="Files and workspace">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18"/></svg>
                    <span class="wide">Workspace</span><span class="compact">Files</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>
                </button>
            </div>''')
s=s.replace('        <section class="sqlime-editor-section">','''        <div id="layout">
        <aside id="side" aria-label="Query library">
            <section id="library" aria-labelledby="queries-title">
                <div class="bar">
                    <h2 id="queries-title">Queries <span id="count"></span></h2>
                    <button id="new-query" class="action">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg> New<span class="compact"> query</span>
                    </button>
                    <button class="action compact close" data-close aria-label="Close queries">×</button>
                </div>
                <div id="search-box" hidden>
                    <input type="search" id="filter" placeholder="Find queries" aria-label="Find queries">
                </div>
                <div id="query-list"></div>
            </section>
        </aside>
        <main>
        <div class="editor-frame">
            <div id="query-bar" class="bar">
                <button class="action compact" id="switch-query" aria-haspopup="dialog">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"/></svg>
                    <span id="mobile-title"></span>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>
                </button>
                <button class="action wide" id="rename" title="Rename query or edit note">
                    <span id="query-title"></span>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16-1 5 5-1L21 7l-4-4ZM14 6l4 4"/></svg>
                </button>
                <button class="action" id="save-query">Save query</button>
                <button class="action" id="note" title="Edit query note" aria-label="Edit query note">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16v12l-6 6H4ZM14 21v-6h6M8 8h8m-8 4h5"/></svg>
                    <span class="wide">Note</span>
                </button>
                <button id="query-menu" class="action" title="More query actions" aria-label="More query actions" aria-haspopup="dialog">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="4" d="M5 12h.01M12 12h.01M19 12h.01"/></svg>
                </button>
            </div>
            <button id="note-preview" hidden></button>
            <section class="sqlime-editor-section" aria-label="SQL editor">''')
s=s.replace('<sqlime-editor id="editor"', '<sqlime-editor id="editor" role="textbox" aria-label="SQL" aria-multiline="true" autocapitalize="off" autocorrect="off"')
s=s.replace('            <command-bar', '''            <div id="commands">
            <command-bar''').replace('</command-bar>','''</command-bar>
            <span id="sync" role="status"></span>
            </div>''')
s=s.replace('        <link rel="stylesheet" href="css/result.css">','''        </div>
        <div id="write-error" class="notice" role="alert" hidden>
            <span>Local save failed</span><button class="action" id="retry">Retry</button>
            <button class="action" id="rescue">Export JSON</button>
        </div>
        <div id="removed" class="notice" hidden>
            <span role="status" id="removed-name"></span>
            <button id="undo" class="action">Undo</button>
            <button class="action close" id="hide-undo" aria-label="Dismiss">×</button>
        </div>
        <link rel="stylesheet" href="css/result.css">''')
s=s.replace('<section class="sqlime-result-section">','<section class="sqlime-result-section" aria-label="Results">').replace('<sqlime-status id="status"', '<sqlime-status id="status" role="status"').replace('<sqlime-result id="result"','<sqlime-result id="result" tabindex="0" role="region" aria-label="SQL results"')
s=s.replace('    </div>\n\n    <script src=', '''        </main>
        </div>
    </div>
    <dialog id="query-picker" aria-label="Queries"></dialog>
    <dialog id="workspace-menu" aria-labelledby="workspace-title">
        <div class="bar"><h2 id="workspace-title">Workspace</h2><button class="action close" data-close aria-label="Close workspace">×</button></div>
        <div id="file-tools"></div>
        <button class="menu-item" id="export-workspace">Export workspace <code>.json</code></button>
        <button class="menu-item" id="import-workspace">Open workspace <code>.json</code></button>
        <input id="import-json" type="file" accept=".json,application/json" hidden>
        <p id="import-error" role="alert" hidden></p>
    </dialog>
    <dialog id="actions" aria-labelledby="action-name">
        <div class="bar"><h2 id="action-name"></h2><button class="action close" data-close aria-label="Close query actions">×</button></div>
        <button class="menu-item" id="edit-query">Rename or edit note</button>
        <button class="menu-item" id="duplicate">New query</button>
        <button class="menu-item" id="download-sql">Download query <code>.sql</code></button>
        <button class="menu-item" id="delete-query">Remove query</button>
        <button class="menu-item" id="restore-query" hidden></button>
    </dialog>
    <dialog id="query-form" aria-labelledby="form-title">
        <form>
            <div class="bar"><h2 id="form-title"></h2><button type="button" data-close class="action close" aria-label="Close">×</button></div>
            <label for="query-name">Query name</label>
            <input id="query-name" required autocomplete="off" autofocus>
            <label for="query-note">Note</label>
            <textarea id="query-note" rows="3"></textarea>
            <label id="copy-label" class="check" hidden><input type="checkbox" id="copy"> Use current SQL</label>
            <label id="same-label" class="check" hidden><input type="checkbox" id="same"><span></span></label>
            <div class="buttons">
                <button type="button" data-close class="action">Cancel</button>
                <button class="action primary" id="submit-query">Save query</button>
            </div>
        </form>
    </dialog>
    <link rel="stylesheet" href="css/workspace.css">

    <script src=''')
page.write_text(s)
components=Path('site/js/components')
p=components/'toolbar.js'
s=p.read_text().replace('<label title','<label role="button" tabindex="0" title').replace('class="button button--small button-help"', 'class="button button--small button-help" aria-label="About Sqlime"').replace('role="img"', 'aria-hidden="true"').replace('        this.file.addEventListener', '''        this.btnOpenFile.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                this.file.click();
            }
        });
        this.file.addEventListener''').replace('            this.dispatchEvent(new CustomEvent','            event.target.value = "";\n            this.dispatchEvent(new CustomEvent')
p.write_text(s)
p=components/'command-bar.js'
p.write_text(p.read_text().replace('role="img"','aria-hidden="true"'))
p=components/'sqlime-editor.js'
s=p.read_text().replace('if (handleIndent', '''if (event.isComposing) return;
        if (event.key === "Escape") {
            event.preventDefault();
            this.nextElementSibling.querySelector("button").focus();
            return;
        }
        if (handleIndent''').replace('document.execCommand("insertHTML", false, text);','document.execCommand("insertText", false, text);').replace('const selectedQuery = window.getSelection().toString().trim();','''const selection = window.getSelection();
        const selectedQuery = this.contains(selection.anchorNode) && this.contains(selection.focusNode)
            ? selection.toString().trim()
            : "";''').replace('if (event.key != "Tab")','if (event.key != "Tab" || event.shiftKey || event.ctrlKey || event.metaKey)')
p.write_text(s)
