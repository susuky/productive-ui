import printer from "../printer.js";

class SqlimeResult extends HTMLElement {
    connectedCallback() {
        this.layout = document.getElementById("layout");
        this.expand = document.getElementById("expand");
        this.expand.onclick = () => this.setExpanded(this.expand.getAttribute("aria-expanded") !== "true");
        this.parentElement.addEventListener("keydown", event => {
            if (event.key === "Escape" && this.expand.getAttribute("aria-expanded") === "true") {
                this.setExpanded(false);
                this.expand.focus();
            }
        });
        this.layout.onclick = () => this.toggleRows();
        this.observer = new ResizeObserver(() => this.pinColumn());
        this.observer.observe(this);
    }

    disconnectedCallback() {
        this.observer.disconnect();
    }

    setExpanded(expanded) {
        this.expand.setAttribute("aria-expanded", String(expanded));
        this.expand.title = expanded ? "Restore editor" : "Expand results";
        this.expand.setAttribute("aria-label", this.expand.title);
    }

    print(result) {
        const wasReadingRows = this.classList.contains("records");
        this.clear();
        if (!result) return;
        this.innerHTML = printer.printResult(result);
        this.expand.hidden = false;
        const table = this.querySelector("table");
        if (result.columns.length > 1) {
            this.layout.hidden = false;
            this.observer.observe(table);
            if (wasReadingRows) this.toggleRows();
            else this.pinColumn();
        }
    }

    printTables(tables) {
        this.clear();
        this.innerHTML = printer.printTables(tables);
        this.expand.hidden = false;
    }

    // Keep a compact leading key in view without covering the rest of a wide table.
    pinColumn() {
        if (this.layout.hidden || this.classList.contains("records")) return;
        const table = this.querySelector("table");
        const key = table.rows[0].cells[0];
        this.classList.toggle("pinned", table.offsetWidth > this.clientWidth &&
            key.offsetWidth < this.clientWidth * .38);
    }

    toggleRows() {
        const table = this.querySelector("table");
        const rows = table.tBodies[0].rows;
        const toRows = !this.classList.contains("records");
        const edge = this.getBoundingClientRect().top + (toRows ? table.tHead.offsetHeight : 0);
        const row = Array.prototype.find.call(rows, r => r.getBoundingClientRect().bottom > edge + 1) || rows[0];
        if (toRows) {
            this.gridLeft = this.scrollLeft;
            // Use the same cells and headers in both layouts.
            const labels = [...table.tHead.rows[0].cells].map(th => th.textContent);
            if (!rows[0].cells[0].hasAttribute("data-field")) {
                for (const r of rows) {
                    for (const cell of r.cells) cell.dataset.field = labels[cell.cellIndex];
                }
            }
        }
        this.setLayout(toRows);
        if (!toRows) this.pinColumn();
        this.scrollLeft = toRows ? 0 : this.gridLeft;
        this.scrollTop += row.getBoundingClientRect().top - this.getBoundingClientRect().top -
            (toRows ? 0 : table.tHead.offsetHeight);
    }

    setLayout(records) {
        this.classList.toggle("records", records);
        this.layout.querySelector("span").textContent = records ? "Grid" : "Rows";
        this.layout.querySelector(".grid-icon").style.display = records ? "inline" : "none";
        this.layout.querySelector(".rows-icon").style.display = records ? "none" : "inline";
        this.layout.title = records ? "Grid view" : "Rows with field names";
        this.layout.setAttribute("aria-label", this.layout.title);
    }

    clear() {
        const table = this.querySelector("table");
        if (table) this.observer.unobserve(table);
        this.replaceChildren();
        this.classList.remove("pinned");
        this.setLayout(false);
        this.layout.hidden = true;
        this.expand.hidden = true;
        this.setExpanded(false);
        this.scrollTop = this.scrollLeft = 0;
    }
}

customElements.define("sqlime-result", SqlimeResult);
