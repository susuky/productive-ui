from pathlib import Path
p=Path('site/js/components/sqlime-editor.js')
s=p.read_text().replace('return this.innerText;', 'return readSQL(this);').replace('return selectedQuery || this.innerText;', 'return selectedQuery || this.value;')
s=s.replace('// handleIndent indents', '''// Chrome inserts <div><br></div> for an empty paragraph. Its placeholder
// break is not a second SQL newline. Preserve literal line endings and spaces.
export function readSQL(root) {
    if (root.childNodes.length === 1 && root.firstChild.nodeName === "BR") return "";
    let sql = "";
    for (const node of root.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
            sql += node.data;
        } else if (node.nodeName === "BR") {
            sql += "\\n";
        } else {
            if (node.previousSibling && node.matches("div, p")) sql += "\\n";
            sql += readSQL(node);
        }
    }
    return sql;
}

// handleIndent indents''').replace('document.execCommand("insertHTML", false,', 'document.execCommand("insertText", false,')
p.write_text(s)
p=Path('site/js/components/toolbar.js')
p.write_text(p.read_text().replace('<label role="button"', '<label'))
p=Path('site/js/workspace.js')
s=p.read_text().replace('import { MESSAGES }', 'import { readSQL } from "./components/sqlime-editor.js";\nimport { MESSAGES }')
s=s.replace('prefix.toString().length + piece.querySelectorAll("br,div").length;', 'readSQL(piece).length;')
s=s.replace('<strong></strong><small></small>', '<strong></strong><small aria-hidden="true"></small>')
p.write_text(s)
p=Path('site/css/workspace.css')
s=p.read_text().replace('.toolbar, .action {flex-shrink:0}', '.action {flex-shrink:0}\n#tools, .toolbar {min-width:0}\n#tools {flex-wrap:wrap; justify-content:end}')
s=s.replace('font-size:.92em}', 'font-size:max(.75rem, .92em)}')
p.write_text(s)
p=Path('output/journey.mjs')
s=p.read_text().replace("assert.equal(await text('#editor'),sql)", "assert.equal(await p.locator('#editor').evaluate(e=>e.value),sql)")
s=s.replace("await button('#copy-label')", "if(touch)await go('#copy-label');else await p.locator('#copy').press('Space')")
s=s.replace("const copy=await dl('#export-workspace')", "const copy=await dl('#export-workspace','continued-')")
s=s.replace("const dl=async(s)=>", "const dl=async(s,extra='')=>").replace("w+'-'+d.suggestedFilename()", "w+'-'+extra+d.suggestedFilename()")
Path('output/journey-replay.mjs').write_text(s)
