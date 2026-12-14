from pathlib import Path
p=Path("site/js/components/sqlime-editor.js")
s=p.read_text().replace('''        return this.innerText;''','''        // Chromium inserts a placeholder <br> on empty lines and an
        // extra LF after a typed terminal line break. Retain the actual
        // newlines in the SQL without including those editor markers.
        if (this.querySelector("div")) {
            return readLines(this);
        }
        if (this.childNodes.length === 1 && this.firstChild.nodeName === "BR") return "";
        const value = this.innerText;
        return this.lastChild?.nodeType === Node.TEXT_NODE ? value.replace(/\\n\\n$/, "\\n") : value;''')
s=s.replace('''// handleIndent''','''function readLines(root) {
    let value = "";
    for (const node of root.childNodes) {
        if (node.nodeName === "DIV") {
            if (node.previousSibling) value += "\\n";
            value += readLines(node);
        } else if (node.nodeName === "BR") {
            if (node.nextSibling) value += "\\n";
        } else {
            value += node.textContent;
        }
    }
    return value;
}

// handleIndent''')
p.write_text(s)
