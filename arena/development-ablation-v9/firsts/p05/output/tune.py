from pathlib import Path
page=Path('site/index.html')
s=page.read_text().replace('<div class="database">','<span class="database">').replace('</span>\n                </div>\n            </h1>', '</span>\n                </span>\n            </h1>')
page.write_text(s)
w=Path('site/css/workspace.css')
w.write_text(w.read_text().replace('.header h1 span { display: none; }','.header h1 > span:not(.database) { display: none; }'))
w=Path('site/css/workbench.css')
s=w.read_text().replace('    #current-note { padding: 6px 10px; min-height: 32px; -webkit-line-clamp: 1; }','''    #current-note {
        display: block;
        white-space: nowrap;
        text-overflow: ellipsis;
        padding: 6px 10px;
        min-height: 32px;
    }''').replace('        max-height: clamp(86px, 23dvh, 180px);','        max-height: calc(5lh + 18px);').replace('    .sqlime-editor:focus { max-height: max(112px, 40dvh); }','    .sqlime-editor:focus { max-height: min(calc(10lh + 18px), 42dvh); }').replace('    .sqlime-editor { max-height: 86px; }','    .sqlime-editor { max-height: calc(3lh + 18px); }\n    .sqlime-editor:focus { max-height: min(calc(7lh + 18px), 43dvh); }').replace('#result.records .number { color: var(--sqlime-blue); }','').replace('    #persistence { font-size: .78rem; line-height: 1.25; }','    #persistence { font-size: .78rem; line-height: 1.25; }\n    .header h1 { flex: 1; }\n    #header-actions { max-width: 47%; }')
w.write_text(s)
p=Path('site/js/printer.js')
s=p.read_text().replace('function printResult({ columns, values }) {','function printResult({ columns, values }, schema = false) {').replace('value === "" ?', 'value === "" && !schema ?')
p.write_text(s)
p=Path('site/js/components/sqlime-result.js')
s=p.read_text().replace('    print(result) {','    print(result, schema = false) {').replace('printer.printResult(result)','printer.printResult(result, schema)').replace('        this.layout();\n    }\n\n    layout() {','        this.layout(false);\n    }\n\n    layout(keepRow = true) {').replace('const anchor = document.elementFromPoint(', 'const anchor = keepRow && document.elementFromPoint(')
p.write_text(s)
p=Path('site/js/index.js')
s=p.read_text().replace('ui.result.print(result);','ui.result.print(result, true);',1)
p.write_text(s)
