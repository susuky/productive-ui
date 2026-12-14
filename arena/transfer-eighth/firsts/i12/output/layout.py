from pathlib import Path
base=Path('input/product')
def save(f,src): (Path('site')/f).write_text(src)
def src(f):return (base/f).read_text()
html=src('index.html')
icons = {
'down':'M6 9l6 6 6-6',
'plus':'M12 5v14M5 12h14',
'edit':'M4 20l4.5-1 12-12a2 2 0 0 0 0-3l-.5-.5a2 2 0 0 0-3 0l-12 12L4 20Zm10-13 3.5 3.5',
'list':'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
'menu':'M4 12h.5M12 12h.5M20 12h.5',
'downfile':'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
'open':'M3 19V5h7l2 3h8v3M3 19l3-8h16l-3 8Z',
'close':'M6 6l12 12M6 18 18 6',
'note':'M5 3h14v13l-5 5H5V3Zm4 5h6M9 12h4m1 9v-5h5',
'trash':'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
'copy':'M8 8h12v13H8zM4 16V3h12',
'db':'M4 6c0-5 16-5 16 0S4 11 4 6Zm0 0v12c0 5 16 5 16 0V6M4 12c0 5 16 5 16 0',
'check':'M5 13l4 4 10-11',
}
defs='<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" style="display:none">'+''.join(f'<symbol id="icon-{id}" viewBox="0 0 24 24"><path d="{d}"/></symbol>' for id,d in icons.items())+'</svg>'
html=html.replace('</head>','    <link rel="stylesheet" href="css/workspace.css">\n</head>').replace('<body>','<body>\n    '+defs)
html=html.replace('<div class="grid">','<main class="grid">').replace('    </div>\n\n    <script','        </div>\n    </main>\n\n    <script',1)
html=html.replace('src="img/favicon-64x64.png"','src="img/favicon-64x64.png" alt="Start from scratch"').replace('<span>SQLite Playground</span> &nbsp;//','<span>SQLite Playground &nbsp;//</span>').replace('<db-name ','<db-name role="textbox" aria-label="Database name" ')
html=html.replace('<tool-bar id="toolbar" class="toolbar hidden-mobile"></tool-bar>', '''<div class="header-actions">
                <tool-bar id="toolbar" class="toolbar"></tool-bar>
                <button id="workspace" aria-haspopup="dialog">Workspace @down</button>
            </div>''')
html=html.replace('<link rel="stylesheet" href="css/editor.css">','''<aside id="library" aria-label="Queries">
          <div id="queries">
            <div class="rail-head"><h2>Queries <span data-count></span></h2>
              <button class="add" data-new>@plus New</button>
              <button class="small-icon narrow" data-close aria-label="Close queries">@close</button>
            </div>
            <div id="query-list"></div>
          </div>
        </aside>
        <div class="desk">
        <link rel="stylesheet" href="css/editor.css">''')
html=html.replace('<sqlime-editor id="editor" class="sqlime-editor"></sqlime-editor>', '''<div class="query-head">
                <button class="narrow" id="switcher" aria-label="Switch queries" aria-haspopup="dialog">@list <span data-count></span></button>
                <button id="rename" title="Rename query or edit note" aria-haspopup="dialog"><span></span> @edit</button>
                <button id="save-query" aria-haspopup="dialog">Save query</button>
                <button id="download-sql" class="wide" title="Download current query">@downfile .sql</button>
                <button id="more" class="small-icon" aria-haspopup="dialog" aria-label="Query actions">@menu</button>
            </div>
            <button id="note" hidden aria-label="Edit note">@note <span></span></button>
            <sqlime-editor id="editor" class="sqlime-editor" role="textbox" aria-multiline="true" aria-label="SQL editor"></sqlime-editor>''')
html=html.replace('</command-bar>','''</command-bar>
            <div id="local-status" role="status"><span></span><button id="retry" hidden>Retry</button></div>
            <div id="recovery" role="status" hidden><span></span><button id="undo">Undo</button></div>''')
html=html.replace('id="status"','id="status" role="status"')
html=html.replace('    <script src="./js/sqlite/sqlite3.js">','''    <dialog id="picker" aria-label="Queries"></dialog>
    <dialog id="tools" aria-labelledby="tools-title">
        <div class="dialog-head"><h2 id="tools-title">Workspace</h2><button data-close class="small-icon" aria-label="Close">@close</button></div>
        <div class="group">
          <button id="export">@downfile <span>Export workspace <small>.json</small><small id="scope"></small></span></button>
          <button id="import">@open <span>Open workspace <small>.json</small></span></button>
          <input type="file" id="import-file" accept=".json,application/json" hidden>
          <p id="import-error" role="alert" hidden></p>
        </div>
        <div class="group mobile-tools">
          <button id="open-mobile">@db Open database file</button>
          <button id="url-mobile">Open URL</button>
          <a href="settings.html">Settings</a>
          <a href="about.html">About Sqlime</a>
        </div>
    </dialog>
    <dialog id="query-tools" aria-labelledby="tools-name">
        <div class="dialog-head"><h2 id="tools-name"></h2><button data-close class="small-icon" aria-label="Close">@close</button></div>
        <div class="group">
          <button data-new>@plus New query</button>
          <button id="edit-query">@edit Rename &amp; edit note</button>
          <button id="export-query">@downfile Download query .sql</button>
          <button id="remove" class="danger">@trash Remove query</button>
        </div>
    </dialog>
    <dialog id="details" aria-labelledby="detail-title">
        <form id="details-form">
          <div class="dialog-head"><h2 id="detail-title">Save query</h2><button type="button" data-close class="small-icon" aria-label="Close">@close</button></div>
          <label for="query-name">Query name</label>
          <input id="query-name" autocomplete="off" required>
          <label for="query-note">Note <small>optional</small></label>
          <textarea id="query-note" rows="3"></textarea>
          <label for="from-editor" id="copy-option"><input id="from-editor" type="checkbox"> Use current SQL</label>
          <p id="fork-hint" hidden></p>
          <div class="dialog-actions">
            <button type="button" data-close>Cancel</button>
            <button class="primary" id="commit">Save query</button>
          </div>
        </form>
    </dialog>
    <script src="./js/sqlite/sqlite3.js">''')
for i in icons:
 html=html.replace('@'+i+' ',f'<svg class="icon" aria-hidden="true"><use href="#icon-{i}"/></svg> ').replace('@'+i+'<',f'<svg class="icon" aria-hidden="true"><use href="#icon-{i}"/></svg><')
save('index.html',html)
tb='js/components/toolbar.js'
save(tb,src(tb).replace('class="button button--small button-help"','aria-label="About Sqlime" class="button button--small button-help"').replace('role="img"','aria-hidden="true"').replace('const file = event.target.files[0];','const file = event.target.files[0];\n            event.target.value = "";'))
cb='js/components/command-bar.js'
save(cb,src(cb).replace('role="img"','aria-hidden="true"').replace('title="⌃S or ⌘S"','title="Share on GitHub · ⌃S or ⌘S"'))
