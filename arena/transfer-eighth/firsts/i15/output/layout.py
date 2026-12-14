from pathlib import Path
path = Path("site/index.html")
html = path.read_text().replace('class="header-logo"', 'class="header-logo" aria-label="New database" title="New database"').replace('src="img/favicon-64x64.png"', 'src="img/favicon-64x64.png" alt="Sqlime"').replace('class="db-name"', 'class="db-name" aria-label="Database name"')
html = html.replace('<tool-bar id="toolbar" class="toolbar hidden-mobile"></tool-bar>', '''<div class="header-tools">
                <tool-bar id="toolbar" class="toolbar"></tool-bar>
                <button id="workspace" class="ws-button" aria-haspopup="dialog">
                    Workspace <svg aria-hidden="true"><use href="#down"/></svg>
                </button>
            </div>''')
html = html.replace('        <section class="sqlime-editor-section">','''        <link rel="stylesheet" href="css/result.css">
        <link rel="stylesheet" href="css/status.css">
        <link rel="stylesheet" href="css/workspace.css">
        <aside id="queries" aria-label="Queries">
            <div class="query-heading">
                <h2>Queries <span id="count"></span></h2>
                <button class="ws-button" id="new-query" aria-label="New blank query">
                    <svg aria-hidden="true"><use href="#plus"/></svg> New
                </button>
                <button class="ws-icon mobile" id="close-list" aria-label="Close queries"><svg aria-hidden="true"><use href="#x"/></svg></button>
            </div>
            <div id="query-list"></div>
        </aside>
        <main>
        <section class="sqlime-editor-section" aria-label="Query editor">
            <div class="query-heading">
                <h2 id="current-name" class="desktop"></h2>
                <button id="switch-query" class="ws-button mobile" aria-haspopup="dialog">
                    <svg aria-hidden="true"><use href="#list"/></svg><span></span><svg aria-hidden="true"><use href="#down"/></svg>
                </button>
                <button class="ws-button" id="edit-query" title="Rename, edit note or remove query" aria-label="Edit query name and note">
                    <svg aria-hidden="true"><use href="#pencil"/></svg><span>Edit<span class="desktop"> name &amp; note</span></span>
                </button>
                <button class="ws-button" id="save-query"></button>
            </div>
            <button id="note" hidden title="Edit note"></button>''')
html = html.replace('id="editor" class="sqlime-editor"', 'id="editor" class="sqlime-editor" role="textbox" aria-label="SQL editor" aria-multiline="true" aria-keyshortcuts="Control+Enter Meta+Enter"')
html = html.replace('            <command-bar','''            <div class="editor-footer">
            <command-bar''').replace('</command-bar>', '''</command-bar>
            <span id="local-state" role="status"></span>
            </div>''')
html = html.replace('''        <link rel="stylesheet" href="css/result.css">
        <link rel="stylesheet" href="css/status.css">
        <section class="sqlime-result-section">''','''        <div id="removed" hidden>
            <span role="status"></span><button class="ws-button" id="undo">Undo</button>
            <button class="ws-icon" id="dismiss" aria-label="Dismiss"><svg aria-hidden="true"><use href="#x"/></svg></button>
        </div>
        <section class="sqlime-result-section">''').replace('id="result" class="sqlime-result"', 'id="result" class="sqlime-result" role="region" aria-label="Results" tabindex="0"').replace('id="status" class="sqlime-status"', 'id="status" class="sqlime-status" role="status"')
html = html.replace('''    </div>

    <script src="./js/sqlite/sqlite3.js">''','''        </main>
    </div>

    <dialog id="picker" aria-label="Queries"></dialog>
    <dialog id="details" aria-labelledby="detail-title">
        <form id="query-form">
            <h2 id="detail-title"></h2>
            <label>Query name<input id="query-name" type="text" required autocomplete="off" autofocus></label>
            <label>Note<textarea id="query-note" rows="3"></textarea></label>
            <label id="fork-option" hidden><input type="checkbox" id="keep-both">Keep these edits in the original query too</label>
            <div class="form-actions">
                <button class="ws-button" type="button" id="remove">Remove</button>
                <button class="ws-button" type="button" id="cancel">Cancel</button>
                <button class="ws-button primary" id="submit-query">Save</button>
            </div>
        </form>
    </dialog>
    <dialog id="files" aria-labelledby="files-title">
        <div class="dialog-top">
            <h2 id="files-title">Workspace</h2>
            <button aria-label="Close workspace" class="ws-icon" id="close-files"><svg aria-hidden="true"><use href="#x"/></svg></button>
        </div>
        <button class="file-action" id="export-workspace">
            <svg aria-hidden="true"><use href="#download"/></svg>
            <span>Export workspace (.json)<small id="workspace-size"></small></span>
        </button>
        <button class="file-action" id="import-workspace">
            <svg aria-hidden="true"><use href="#open"/></svg>Open workspace (.json)
        </button>
        <input type="file" id="workspace-file" accept=".json,application/json" hidden>
        <button class="file-action" id="download-query">
            <svg aria-hidden="true"><use href="#file"/></svg>
            <span>Download query (.sql)<small id="sql-name"></small></span>
        </button>
        <div id="phone-tools" class="mobile"></div>
    </dialog>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <symbol id="down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
        <symbol id="plus" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></symbol>
        <symbol id="x" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></symbol>
        <symbol id="pencil" viewBox="0 0 24 24"><path d="m4 15 12-12 5 5-12 12-6 1zM13 6l5 5"/></symbol>
        <symbol id="list" viewBox="0 0 24 24"><path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/></symbol>
        <symbol id="file" viewBox="0 0 24 24"><path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h4"/></symbol>
        <symbol id="download" viewBox="0 0 24 24"><path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/></symbol>
        <symbol id="open" viewBox="0 0 24 24"><path d="M3 19V5h7l2 3h8v3M3 20l3-9h16l-3 9z"/></symbol>
    </svg>
    <script src="./js/sqlite/sqlite3.js">''')
path.write_text(html)
