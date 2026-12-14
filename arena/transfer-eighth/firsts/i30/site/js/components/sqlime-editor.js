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
        if (event.isComposing) return;
        if (event.key === "Escape") {
            event.preventDefault();
            this.nextElementSibling.querySelector("button").focus();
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
        return readSQL(this);
    }
    set value(newValue) {
        this.textContent = newValue || "";
    }

    get query() {
        const selection = window.getSelection();
        const selectedQuery = this.contains(selection.anchorNode) && this.contains(selection.focusNode)
            ? (selection.toString() || selection.getRangeAt(0).toString()).trim()
            : "";
        return selectedQuery || this.value;
    }
}

// Chrome inserts <div><br></div> for an empty paragraph. Its placeholder
// break is not a second SQL newline. Preserve literal line endings and spaces.
export function readSQL(root) {
    if (root.childNodes.length === 1 && root.firstChild.nodeName === "BR") return "";
    let sql = "";
    for (const node of root.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
            sql += node.data;
        } else if (node.nodeName === "BR") {
            sql += "\n";
        } else {
            if (node.previousSibling && node.matches("div, p")) sql += "\n";
            sql += readSQL(node);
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
