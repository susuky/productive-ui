from pathlib import Path
p=Path('site/js/workspace.js')
s=p.read_text().replace('function snapshot() {\n        if (!db) return;', 'function snapshot(executedOn = db) {\n        if (!db || executedOn !== db) return;')
s=s.replace('const previous = data?.queries.filter(q => q.name || q.note || q.sql);','const previous = data?.queries.filter(q => q.name || q.note || q.sql !== q.preview);')
s=s.replace('draft.sql = editor.value;', 'draft.sql = editor.value;\n        draft.preview = draft.sql;')
s=s.replace('if (!saved || (source && source !== saved.source)) return false;', '''if (!saved) return false;
        if (source && source !== saved.source) {
            data = saved;
            return false;
        }
        if (!saved.database.base64 && saved.database.name === "new.db" && !saved.undo?.length &&
            saved.queries.every(q => !q.name && !q.note && !q.sql)) return false;''')
s=s.replace('item.setAttribute("aria-label", title(query));','item.dataset.name = title(query);').replace('<small aria-hidden="true">','<small>')
s=s.replace('if (editor.firstChild && start != null)', 'if (editor.childNodes.length === 1 && editor.firstChild.nodeType === Node.TEXT_NODE && start != null)')
s=s.replace('$("#same-label").hidden = mode !== "saveAs" || current.sql === entrySQL;', '''$("#copy").onchange = () => {
            $("#same-label").hidden = editing || !current.name || current.sql === entrySQL || !$("#copy").checked;
        };
        $("#copy").onchange();''')
s=s.replace('if (mode === "saveAs" && !$("#same").checked)', 'if (!$("#same-label").hidden && !$("#same").checked)')
s=s.replace('if (!data.queries.length) data.queries.push(blank(0));', 'if (!data.queries.length) data.queries.push(blank(1 + Math.max(...undo.map(u => u.query.id))));')
s=s.replace('data.queries.length === 1 && current.id === 0 &&', 'data.queries.length === 1 &&')
s=s.replace('            current.name = newName;', '            delete current.preview;\n            current.name = newName;')
s=s.replace('        if (current.sql !== sql) {\n            current.sql = sql;', '        if (current.sql !== sql) {\n            delete current.preview;\n            current.sql = sql;')
s=s.replace('q.name || q.note || q.sql !== q.preview','q.name || q.note || (q.sql && q.sql !== q.preview)')
p.write_text(s)
p=Path('site/js/components/sqlime-editor.js')
s=p.read_text().replace('? selection.toString().trim()', '? (selection.toString() || selection.getRangeAt(0).toString()).trim()')
p.write_text(s)
p=Path('site/js/index.js')
s=p.read_text().replace('        drafts.snapshot();','        drafts.snapshot(database);')
s=s.replace('ui.status.success(`${result.values.length} rows, took ${elapsed} ms`);','ui.status.success(`${result.values.length} ${result.values.length === 1 ? "row" : "rows"}, took ${elapsed} ms`);')
s=s.replace('    if (!navigator.maxTouchPoints && database && !ui.editor.contains(getSelection().anchorNode))', '    if (!navigator.maxTouchPoints && database && !ui.editor.contains(getSelection().anchorNode))')
s=s.replace('document.querySelector(".grid").inert = true;\nstartFromCurrentUrl()', 'startFromCurrentUrl()')
p.write_text(s)
p=Path('site/css/workspace.css')
s=p.read_text()+'''
@media (max-width:52rem) {
    .header h1 {min-width:min(10rem, 100%)}
    .header .db-name {overflow-wrap:anywhere; min-width:0}
    #tools {flex:none}
    #commands {container-type:inline-size}
    #query-bar, .header, #library {container-type:inline-size}
    #query-bar {row-gap:.15rem}
}
@container (max-width:17rem) {
    #switch-query {min-width:100%; justify-content:flex-start}
    #mobile-title {white-space:normal; overflow-wrap:anywhere}
    #new-query span {display:none}
    #commands .sqlime-commandbar {flex-basis:100%}
}
'''
p.write_text(s)
p=Path('output/journey-replay.mjs')
Path('output/final-flow.mjs').write_text(p.read_text().replace('query-item[aria-label=', 'query-item[data-name='))
p=Path('output/suite.mjs')
Path('output/visible-suite.mjs').write_text(p.read_text().replace("   await p.waitForFunction", "   await p.locator('iframe').evaluate(el=>{el.width=1440;el.height=900})\n   await p.waitForFunction"))
