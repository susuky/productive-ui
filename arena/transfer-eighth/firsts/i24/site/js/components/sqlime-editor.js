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
        if (event.isComposing) return;
        if (event.key === "Escape") {
            document.querySelector("#execute").focus();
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

    // Chromium uses divs with a placeholder br for empty lines when it
    // inserts a multiline string. innerText counts that placeholder twice.
    get value() {
        if (!this.childElementCount) {
            const raw = this.textContent;
            return raw.endsWith("\n") && this.restored !== raw ? raw.slice(0, -1) : raw;
        }
        return plainLines(this);
    }
    set value(newValue) {
        this.restored = newValue;
        this.textContent = newValue;
    }

    textOffset(node, offset) {
        const prefix = document.createRange();
        prefix.selectNodeContents(this);
        prefix.setEnd(node, offset);
        return plainLines(prefix.cloneContents()).length;
    }

    get query() {
        const selection = window.getSelection();
        const inEditor = this.contains(selection.anchorNode) && this.contains(selection.focusNode);
        return (inEditor && selection.toString().trim()) || this.value;
    }
}

function plainLines(parent) {
    let value = "";
    for (const node of parent.childNodes) {
        if (node.nodeName === "DIV") {
            if (node.previousSibling) value += "\n";
            value += plainLines(node);
        } else if (node.nodeName === "BR") {
            if (node.nextSibling && node.nextSibling.nodeName !== "DIV") value += "\n";
        } else {
            value += node.textContent;
        }
    }
    return value;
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
