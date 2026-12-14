from pathlib import Path
def edit(file,*items):
    p=Path('site/'+file)
    s=p.read_text()
    for old,new in items:
        assert old in s,old
        s=s.replace(old,new,1)
    p.write_text(s)
icons={'down':'M6 9l6 6 6-6','add':'M5 12h14M12 5v14','x':'M6 6l12 12M6 18L18 6','note':'M14 21H4V3h16v12l-6 6v-6h6M8 7h8M8 11h5','more':'M5 12h.1M12 12h.1M19 12h.1','list':'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2','edit':'M4 16L16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4','download':'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5','upload':'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5','remove':'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7','dup':'M8 8h12v13H8zM15 5V3H3v13h2','check':'M4 12l5 5L20 6','file':'M14 3H5v18h14V8zM14 3v6h5M9 13h6M9 17h4','search':'M11 4a7 7 0 1 0 .001 14A7 7 0 0 0 11 4M16 16l5 5'}
sprite='<svg class="symbols" aria-hidden="true">'+''.join(f'<symbol id="i-{i}" viewBox="0 0 24 24"><path d="{d}"/></symbol>' for i,d in icons.items())+'</svg>'
def shape(s):
    for i in icons:
        s=s.replace('@'+i+'@',f'<svg aria-hidden="true" class="icon {i}"><use href="#i-{i}"></use></svg>')
    return s
edit('index.html',
 ('<body>','<body>\n    '+sprite),
 ('<img src="img/favicon-64x64.png">','<img src="img/favicon-64x64.png" alt="Sqlime home">'),
 ('<span>SQLite Playground</span> &nbsp;//','<span>SQLite Playground</span><span> &nbsp;//</span>'),
 ('<db-name id','<db-name aria-label="Database name" role="textbox" id'),
 ('<tool-bar id="toolbar" class="toolbar hidden-mobile"></tool-bar>',shape('''<div id="tools"><tool-bar id="toolbar" class="toolbar"></tool-bar></div>
            <button class="control" id="workspace" popovertarget="workspace-menu">Workspace @down@</button>
            <div id="workspace-menu" class="popup" popover>
                <button id="open-workspace">@upload@ Open workspace (.json)</button>
                <input type="file" id="workspace-file" accept=".json,application/json" hidden>
                <button id="export-workspace">@download@ Export workspace (.json)</button>
                <small id="scope"></small>
                <div id="mobile-tools"></div>
            </div>''')),
 ('<link rel="stylesheet" href="css/editor.css">',shape('''<main>
        <dialog id="queries" aria-labelledby="queries-title">
            <div class="query-tools">
                <h2 id="queries-title">Queries <span id="count"></span></h2>
                <button id="new-query" class="control">@add@ New query</button>
                <button class="mobile control" id="close-queries" aria-label="Close queries">@x@</button>
            </div>
            <div id="search">
                @search@
                <input type="search" id="filter" aria-label="Filter queries" placeholder="Filter queries">
            </div>
            <div id="query-list"></div>
            <div id="no-match" hidden>No matches. <button class="control" id="clear">Clear filter</button></div>
        </dialog>
        <div class="work">
        <link rel="stylesheet" href="css/editor.css">''')),
 ('<sqlime-editor id="editor" class="sqlime-editor"></sqlime-editor>',shape('''<div class="query-head">
                <button class="control mobile" id="switch-query" aria-haspopup="dialog">@list@ <span></span>@down@</button>
                <button id="rename" class="control desktop" title="Rename query"><span></span>@edit@</button>
                <button id="new-mobile" class="mobile control" aria-label="New query">@add@ New</button>
                <button id="note-toggle" class="control" aria-controls="note" aria-expanded="false">@note@ Note</button>
                <button id="download" class="desktop control" title="Download current query as .sql">@download@ .sql</button>
                <button class="control" id="more" popovertarget="query-menu" aria-label="Query actions">@more@</button>
                <div class="popup" id="query-menu" popover>
                    <button id="edit-name">@edit@ Rename query</button>
                    <button id="save-as">@dup@ Save as new query</button>
                    <button id="get-sql">@download@ Download query (.sql)</button>
                    <button id="remove">@remove@ Remove query</button>
                </div>
            </div>
            <textarea id="note" rows="3" placeholder="Write a note for this query…" aria-label="Query note" hidden></textarea>
            <div id="sql-pane">
              <div id="lines" aria-hidden="true"></div>
              <sqlime-editor id="editor" class="sqlime-editor" role="textbox" aria-multiline="true" aria-label="SQL editor" autocapitalize="off" autocorrect="off"></sqlime-editor>
            </div>''')),
 ('<sqlime-status id="status" class="sqlime-status"></sqlime-status>','<sqlime-status id="status" class="sqlime-status" role="status"></sqlime-status>'),
 ('<sqlime-result id="result"', '<sqlime-result tabindex="0" role="region" aria-label="Query results" id="result"'),
 ('    </div>\n\n    <script src=',shape('''        </div>
        </main>
    </div>
    <dialog id="name-dialog" class="modal" aria-labelledby="form-title">
        <form id="name-form">
            <h2 id="form-title">New query</h2>
            <label for="query-name">Query name</label>
            <input id="query-name" autocomplete="off" required autofocus>
            <label id="copy-row"><input type="checkbox" id="copy" checked> Start with current SQL</label>
            <div class="buttons">
                <button type="button" class="control" id="cancel">Cancel</button>
                <button class="control primary" id="confirm">Create query</button>
            </div>
        </form>
    </dialog>
    <dialog id="import-dialog" class="modal" aria-labelledby="import-title">
        <h2 id="import-title">Open workspace?</h2>
        <p id="import-text"></p>
        <p>Export the current workspace first to keep a copy.</p>
        <div class="buttons">
           <button class="control" id="stay" autofocus>Cancel</button>
           <button class="control primary" id="replace">Open workspace</button>
        </div>
    </dialog>
    <div id="undo-box" class="toast" hidden><span role="status"></span><button class="control" id="undo">Undo</button></div>
    <div id="warning" class="toast" hidden><span role="alert"></span><button class="control" id="retry">Retry</button><button class="control" id="dismiss" aria-label="Dismiss">@x@</button></div>
    <link rel="stylesheet" href="css/workspace.css">

    <script src=''')))
edit('js/components/toolbar.js',('<label title=', '<label role="button" tabindex="0" title='),('<input type="file">','<input type="file" aria-label="Open database file">'),('<a href="about.html"','<a aria-label="About Sqlime" href="about.html"'),('this.file.addEventListener("change"', '''this.btnOpenFile.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                this.file.click();
            }
        });
        this.file.addEventListener("change"'''))
edit('js/components/command-bar.js',('    run\n','    <span id="run-text">Run</span>\n'),('    share\n','    Share\n'),('    tables\n','    Tables\n'),('</button>`;','''</button>
<span id="saved" role="status"></span>`;'''))
edit('js/components/sqlime-editor.js',('this.contentEditable = "true"','this.contentEditable = "plaintext-only"'),('        if (handleIndent','''        if (event.isComposing) return;
        if (event.key == "Escape") {
            document.getElementById("execute").focus();
            return;
        }
        if (handleIndent'''),('document.execCommand("insertHTML", false, text);','document.execCommand("insertText", false, text);'),('this.innerText = newValue;','this.textContent = newValue || "";'),('const selectedQuery = window.getSelection().toString().trim();','''const selection = window.getSelection();
        const selectedQuery = this.contains(selection.anchorNode) && this.contains(selection.focusNode)
            && selection.toString().trim();'''),('event.key != "Tab"', 'event.key != "Tab" || event.shiftKey'),('document.execCommand("insertHTML", false, " ".repeat(TAB_WIDTH));','document.execCommand("insertText", false, " ".repeat(TAB_WIDTH));'))
