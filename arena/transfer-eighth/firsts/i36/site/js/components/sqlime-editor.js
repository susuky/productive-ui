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
        this.contentEditable = "true";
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
        // Let keyboard users leave the editor without changing SQL indentation.
        if (event.key === "Escape") {
            this.dispatchEvent(new Event("leave"));
            return;
        }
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
        return editorText(this);
    }
    set value(newValue) {
        this.textContent = newValue;
    }

    get query() {
        const selection = window.getSelection();
        const selectedQuery = this.contains(selection.anchorNode) && this.contains(selection.focusNode)
            ? selection.toString().trim() : "";
        return selectedQuery || this.value;
    }
}

// Chromium represents empty lines with <div><br></div>. The break is
// a caret placeholder, and the enclosing block already starts a line.
function editorText(parent) {
    let sql = "";
    for (const node of parent.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
            sql += node.data;
        } else if (node.nodeName === "BR") {
            if (node.nextSibling) sql += "\n";
        } else {
            if (node.previousSibling && node.matches("div, p")) sql += "\n";
            sql += editorText(node);
        }
    }
    return sql;
}

// handleIndent indents text with Tab
function handleIndent(elem, event) {
    if (event.key != "Tab" || event.shiftKey) {
        return false;
    }
    event.preventDefault();
    document.execCommand("insertHTML", false, " ".repeat(TAB_WIDTH));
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
