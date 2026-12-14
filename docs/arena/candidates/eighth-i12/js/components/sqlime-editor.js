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

    get value() {
        return plainText(this);
    }
    set value(newValue) {
        const lines = (newValue || "").split("\n");
        if (lines.length === 1) {
            this.textContent = lines[0];
            return;
        }
        this.replaceChildren(...lines.map(text => {
            const row = document.createElement("div");
            if (text) row.textContent = text;
            else row.append(document.createElement("br"));
            return row;
        }));
    }

    get query() {
        const range = this.offsets();
        if (!range) return this.value;
        return this.value.slice(range[0], range[1]).trim() || this.value;
    }

    // Offsets in the plain SQL survive a DOM replacement when switching queries.
    offsets() {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        const range = selection.getRangeAt(0);
        if (!this.contains(range.commonAncestorContainer)) return;
        const count = (node, pos) => {
            if (node === this.firstChild && node.nodeType === Node.TEXT_NODE) return pos;
            const prefix = document.createRange();
            prefix.selectNodeContents(this);
            prefix.setEnd(node, pos);
            return plainText(prefix.cloneContents()).length;
        };
        return [count(range.startContainer, range.startOffset), count(range.endContainer, range.endOffset)];
    }

    restore(range) {
        super.focus({ preventScroll: true });
        if (!this.firstChild) return;
        const locate = offset => {
            if (this.firstChild.nodeType === Node.TEXT_NODE) {
                return [this.firstChild, Math.min(this.firstChild.length, offset)];
            }
            for (const row of this.children) {
                const length = row.textContent.length;
                if (offset <= length || row === this.lastChild) {
                    return length ? [row.firstChild, Math.min(offset, length)] : [row, 0];
                }
                offset -= length + 1;
            }
        };
        window.getSelection().setBaseAndExtent(...locate(range?.[0] ?? Infinity),
            ...locate(range?.[1] ?? Infinity));
    }
}

// Browsers create block rows for Enter and a placeholder break for empty lines.
function plainText(root) {
    let text = "";
    for (const node of root.childNodes) {
        if (node.nodeName === "DIV" && node.previousSibling) text += "\n";
        if (node.nodeName === "BR") {
            if (node.nextSibling && node.nextSibling.nodeName !== "DIV") text += "\n";
        } else {
            text += node.nodeType === Node.TEXT_NODE ? node.data : plainText(node);
        }
    }
    return text;
}

// handleIndent indents text with Tab
function handleIndent(elem, event) {
    if (event.key != "Tab" || event.shiftKey || event.ctrlKey || event.altKey) {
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
