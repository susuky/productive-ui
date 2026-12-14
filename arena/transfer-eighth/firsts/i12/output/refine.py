from pathlib import Path
f=Path("site/css/workspace.css")
s=f.read_text()
s=s.replace('.header h1 {flex:1;flex-wrap:wrap}', '.grid .header h1 {flex:1;display:block;line-height:1.3}').replace('.grid .header-logo {display:grid;', '.grid .header-logo {display:inline-grid;').replace('.grid .header h1 span {display:none}', '.grid .header h1 span {position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}').replace('.grid .header h1 {gap:2px;', '.grid .header h1 {display:flex;gap:2px;')
s=s.replace('align-items:baseline}\n#note','align-items:flex-start}\n#note')
s=s.replace('min-height:clamp(92px,20vh,152px);padding:11px 12px;font-size:15px;line-height:1.45','min-height:clamp(74px,17vh,152px);padding:9px 12px;font-size:15px;line-height:1.4')
s=s.replace('    #rename {flex-basis:6em}', '    #rename {flex-basis:6em}')
s += '''
@media (max-width:800px) and (max-height:540px) {
    .grid .header {padding:3px 0}
    .query-head {padding:2px 3px}
    #note {margin:4px 6px 0;padding:4px 5px;min-height:26px}
    #note span {white-space:normal;-webkit-line-clamp:1}
    .grid #editor {padding:7px 10px}
    .grid .sqlime-commandbar {padding:3px 6px}
    .grid .sqlime-result table :is(th,td) {padding:5px 7px}
}
'''
f.write_text(s)
f=Path('site/js/workspace.js')
s=f.read_text().replace('''        if (source && source !== file.source) return false;''','''        if (source && source !== file.source) {
            if (!file.pristine && !state) {
                state = file;
                current = file.queries.find(q => q.id === file.currentId);
                ui.editor.value = current.sql;
            }
            return false;
        }''')
s=s.replace('''        details.close();
        state.pristine = false;''','''        details.close();
        const replacePreview = state.pristine;
        state.pristine = false;''')
s=s.replace('if (!current.name && (!current.sql || fromEditor.checked))','if (!current.name && (replacePreview || !current.sql || fromEditor.checked))')
s=s.replace('    return { start, reopen, openWorkspace, remember, persist };','''    function reset() {
        if (state && !state.pristine && !confirm("Start from scratch? This clears the local workspace.")) return false;
        localStorage.removeItem(key);
        return true;
    }
    return { start, reopen, openWorkspace, remember, persist, reset };''')
f.write_text(s)
f=Path('site/js/index.js')
s=f.read_text().replace('''    if (ui.editor.value && !confirm("Start from scratch? This clears the local workspace.")) {''','''    if (!drafts.reset()) {''').replace('    localStorage.removeItem("sqlime.workspace." + new URL("./", location.href).pathname);\n','')
f.write_text(s)
