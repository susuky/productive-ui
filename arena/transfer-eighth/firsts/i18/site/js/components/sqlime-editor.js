// SQL editor component
const TAB_WIDTH = 2;

class SqlimeEditor extends HTMLElement {
    connectedCallback() {
        if (!this.rendered) {
            this.render();
            this.listen();
            this.rendered = true;
        }
    }

    render() {
        this.contentEditable = "plaintext-only";
        this.spellcheck = false;
    }

    listen() {
        // shortcuts
        this.addEventListener("keydown", this.onKeydown.bind(this));
        // always paste as plain text
        this.addEventListener("paste", this.onPaste.bind(this));
        // first input event
        const onInput = (event) => {
            this.dispatchEvent(new Event("start"));
            this.removeEventListener("input", onInput);
        };
        this.addEventListener("input", onInput);
    }

    // focus sets cursor at the end of the editor
    focus() {
        super.focus();
        document.execCommand("selectAll", false, null);
        document.getSelection().collapseToEnd();
    }

    // clear clears editor contents
    clear() {
        this.value = "";
    }

    onKeydown(event) {
        if (handleIndent(this, event)) return;
        if (handleExecute(this, event)) return;
    }

    onPaste(event) {
        event.preventDefault();
        // get text representation of clipboard
        const text = event.clipboardData.getData("text/plain");
        // insert text manually
        document.execCommand("insertText", false, text);
    }

    get value() {
        return readSql(this);
    }
    set value(newValue) {
        this.textContent = newValue;
        // A final empty line needs a caret position after the last LF.
        if (newValue?.endsWith("\n")) this.append(document.createElement("br"));
    }

    // Store offsets in SQL text, independent of the browser's line wrappers.
    get selection() {
        const sel = document.getSelection();
        if (sel.isCollapsed || !this.contains(sel.anchorNode) || !this.contains(sel.focusNode)) return;
        const prefix = document.createRange();
        prefix.setStart(this, 0);
        const offset = (node, n) => {
            prefix.setEnd(node, n);
            return readSql(prefix.cloneContents()).length;
        };
        return [offset(sel.anchorNode, sel.anchorOffset), offset(sel.focusNode, sel.focusOffset)];
    }

    get query() {
        const selection = window.getSelection();
        if (!this.contains(selection.anchorNode) || !this.contains(selection.focusNode)) return this.value;
        const selectedQuery = selection.toString().trim();
        return selectedQuery || this.value;
    }
}

// Chromium inserts DIVs when pasting multiple lines and a final BR (or a
// separate LF node) for the caret on an empty line. innerText counts those
// placeholders as extra blank SQL lines.
function readSql(root) {
    let sql = "";
    for (const node of root.childNodes) {
        if (node.nodeName === "DIV") {
            if (node.previousSibling) sql += "\n";
            sql += readSql(node);
        } else if (node.nodeName === "BR") {
            if (node.nextSibling) sql += "\n";
        } else if (node !== root.lastChild || node.textContent !== "\n" || !sql.endsWith("\n")) {
            sql += node.textContent;
        }
    }
    return sql;
}

// handleIndent indents text with Tab
function handleIndent(elem, event) {
    if (event.key != "Tab" || event.shiftKey || event.ctrlKey || event.metaKey) {
        return false;
    }
    event.preventDefault();
    document.execCommand("insertText", false, " ".repeat(TAB_WIDTH));
    return true;
}

// handleExecute truggers 'execute' event by Ctrl/Cmd+Enter
function handleExecute(elem, event) {
    // Ctrl+Enter or Cmd+Enter
    if (!event.ctrlKey && !event.metaKey) {
        return false;
    }
    // 10 and 13 are Enter codes
    if (event.keyCode != 10 && event.keyCode != 13) {
        return false;
    }

    event.preventDefault();
    elem.dispatchEvent(new CustomEvent("execute", { detail: elem.query }));
    return true;
}

customElements.define("sqlime-editor", SqlimeEditor);
