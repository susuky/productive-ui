from pathlib import Path
def replace(path,*changes):
 p=Path('site')/path
 t=p.read_text()
 for a,b in changes:
  assert a in t,a
  t=t.replace(a,b)
 p.write_text(t)
replace('index.html',('''                <db-name id="db-name" role="textbox" aria-label="Database name" class="db-name"></db-name>''','''                <div class="database">
                    <db-name id="db-name" role="textbox" aria-label="Database name" class="db-name"></db-name>
                    <span id="persistence" role="status"></span>
                </div>'''),('''                <div id="persistence"></div>
            <sqlime-status id="status" role="status" class="sqlime-status"></sqlime-status>''','''                <sqlime-status id="status" role="status" class="sqlime-status"></sqlime-status>
                <div id="result-actions" hidden>
                    <button id="switch-view" aria-controls="result">
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path class="rows" d="M2 4h3m3 0h10M2 10h3m3 0h10M2 16h3m3 0h10"/>
                            <path class="grid-lines" d="M2 3h16v14H2zM2 8h16M2 12.5h16M8 3v14"/>
                        </svg>
                        <span>Rows</span>
                    </button>
                    <button id="expand" title="Expand results" aria-label="Expand results" aria-controls="result" aria-expanded="false">
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path class="expand" d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6"/>
                            <path class="back" d="M8 3l-6 7 6 7M2 10h16"/>
                        </svg>
                        <span hidden>SQL</span>
                    </button>
                </div>'''),('    <link rel="stylesheet" href="css/workspace.css">','''    <link rel="stylesheet" href="css/workspace.css">
    <link rel="stylesheet" href="css/workbench.css">'''))
replace('js/index.js',('''    let message = `<p>${MESSAGES.invite}<br>or load the ${demo}.</p>`;
    message += `<p>Click the logo anytime to start from scratch.</p>`;
    if (!github.hasCredentials()) {
        const settings = actionButton("visit", "settings", "settings");
        message += `<p>Visit ${settings} to enable sharing.</p>`;
    }''','''    const open = actionButton("openFile", "Open file");
    let message = `<div class="welcome"><p>Run a SQL query or open a database</p>`;
    message += `<div class="sources">${open}${demo}</div>`;
    message += `<p>Use the lime logo to start from scratch.</p>`;
    if (!github.hasCredentials()) {
        const settings = actionButton("visit", "settings", "settings");
        message += `<p>Enable sharing in ${settings}.</p>`;
    }'''),('''    message += `<p>${functions} • ${about}</p>`;''','''    message += `<p>${functions} · ${about}</p></div>`;'''),('    loadDemo: loadDemo,','''    loadDemo: loadDemo,
    openFile: async () => ui.toolbar.btnOpenFile.click(),'''),('    ui.status.info(`${tables.length} tables:`);','    ui.status.info(`${tables.length} tables:`);'),('''ui.status.success(`${result.values.length} rows, took ${elapsed} ms`);''','''const count = result.values.length;
        ui.status.success(`<strong>${count} ${count === 1 ? "row" : "rows"}</strong> · ${elapsed} ms`);'''),('''ui.status.success(`0 rows, took ${elapsed} ms`);''','''ui.status.success(`<strong>0 rows</strong> · ${elapsed} ms`);'''))
replace('js/components/command-bar.js',('''    run
    <svg viewBox="0 0 800 800" aria-hidden="true">''','''    <svg viewBox="0 0 800 800" aria-hidden="true">'''),('''    </svg>
</button>
<button id="save"''','''    </svg>
    Run
</button>
<button id="save"'''),('    share\n','    Share\n'),('    tables\n','    Tables\n'))
