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
        if (event.key === "Escape") {
            event.preventDefault();
            document.getElementById("execute").focus();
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
        // Chromium puts a placeholder <br> in an empty editable line.
        // innerText would count that break in addition to the enclosing div.
        if (!this.childElementCount) return this.textContent;
        let sql = "";
        for (const node of this.childNodes) {
            if (node.nodeName === "DIV") {
                if (node.previousSibling) sql += "\n";
                if (node.innerHTML !== "<br>") sql += node.innerText;
            } else if (node.nodeName === "BR") {
                if (node.nextSibling && node.nextSibling.nodeName !== "DIV") sql += "\n";
            } else {
                sql += node.textContent;
            }
        }
        return sql;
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

// handleIndent indents text with Tab
function handleIndent(elem, event) {
    if (event.key != "Tab" || event.shiftKey) {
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
