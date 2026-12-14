from pathlib import Path
p=Path('site/js/components/sqlime-editor.js')
s=p.read_text().replace('this.contentEditable = "plaintext-only";','this.contentEditable = "true";')
s=s[:s.index('        // Chromium')] + '''        return editorText(this);
    }
    get selectionStart() {
        const range = getSelection().getRangeAt(0);
        const prefix = document.createRange();
        prefix.selectNodeContents(this);
        prefix.setEnd(range.startContainer, range.startOffset);
        return editorText(prefix.cloneContents()).length;
    }
''' + s[s.index('    set value('):]
s=s.replace('const TAB_WIDTH = 2;', '''const TAB_WIDTH = 2;

// In a contenteditable element each empty line is a block containing a caret
// placeholder (<br>). The block separator already accounts for that newline.
function editorText(root) {
    let text = "";
    for (const node of root.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) text += node.data;
        else if (node.nodeName === "BR") {
            if (node.nextSibling && node.nextSibling.nodeName !== "DIV") text += "\\n";
        } else {
            if (node.nodeName === "DIV" && node.previousSibling) text += "\\n";
            text += editorText(node);
        }
    }
    return text;
}''')
p.write_text(s)
p=Path('site/js/workspace.js')
s=p.read_text()
s=s[:s.index('        const range = selection.getRangeAt(0);')] +'''        const start = editor.selectionStart;
''' +s[s.index('        const end = start + selection'):]
p.write_text(s)
