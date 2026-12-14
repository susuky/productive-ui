from pathlib import Path
p=Path('site/index.html')
s=p.read_text().replace('<sqlime-editor id="editor"','<sqlime-editor id="editor" tabindex="0"').replace('                <sqlime-status id="status" role="status" class="sqlime-status"></sqlime-status>','''                <div class="result-context">
                    <h1 id="reading-title"></h1>
                    <sqlime-status id="status" role="status" class="sqlime-status"></sqlime-status>
                </div>''')
p.write_text(s)
p=Path('site/js/components/sqlime-result.js')
s=p.read_text().replace('        this.full = full;','''        if (full) {
            const name = document.querySelector("#current-name").textContent;
            document.querySelector("#reading-title").textContent =
                name === "Untitled" ? document.querySelector("#db-name").value : name;
        }
        this.full = full;''')
p.write_text(s)
p=Path('site/css/workbench.css')
s=p.read_text().replace('.sources button::first-letter { text-transform: uppercase; }','').replace('#status { flex: 1 1 8em; min-width: 0; }',''' .result-context { flex: 1 1 8em; min-width: 0; }
#reading-title { display: none; font-size: 1rem; margin: 0; color: var(--sqlime-text); }
.results-only #reading-title { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }''').replace('    .header h1 { flex: 1; }','    .header h1 { flex: 1 1 9em; }').replace('    #header-actions { max-width: 47%; }','    #header-actions { max-width: 100%; }').replace('padding: 4px 8px; flex-wrap: nowrap','padding: 4px 8px; flex-wrap: wrap').replace('    .sqlime-editor-section:has(#editor:empty) #editor','    .sqlime-editor-section:has(#editor:empty) #editor').replace('        padding: 9px 10px;','        margin: 9px 0;\n        padding: 0 10px;').replace('        min-height: 74px;', '        min-height: 3lh;').replace('calc(5lh + 18px)','5lh').replace('calc(10lh + 18px)','10lh').replace('calc(3lh + 18px)','3lh').replace('calc(7lh + 18px)','7lh').replace('    max-height: 65dvh;', '    max-height: 65dvh;\n    container-type: inline-size;')
s += '''
@container (width < 19em) {
    #result.records table td { display: block; padding-block: .2em; }
    #result.records td::before { display: block; font-size: .8em; }
}
'''
p.write_text(s)
