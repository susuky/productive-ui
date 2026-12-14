import printer from "../printer.js";

class SqlimeResult extends HTMLElement {
    connectedCallback() {
        this.controls = document.querySelector("#result-actions");
        this.switcher = document.querySelector("#switch-view");
        this.expand = document.querySelector("#expand");
        this.grid = this.closest(".grid");
        this.switcher.onclick = () => {
            // A shorter grid can clamp the scroll position near the last row.
            // If the reader did not scroll, return to the exact prior offset.
            const before = this.scrollTop;
            const prior = this.previousView;
            this.preferredRows = !this.classList.contains("records");
            this.layout();
            if (prior && before === prior.after) this.scrollTop = prior.before;
            this.previousView = { before, after: this.scrollTop };
        };
        this.expand.onclick = () => this.showFull(!this.full);
        this.closest("section").addEventListener("keydown", event => {
            if (event.key === "Escape" && this.full) this.showFull(false);
        });
        new ResizeObserver(() => {
            if (this.clientWidth !== this.width && this.firstElementChild) this.layout();
        }).observe(this);
    }

    print(result, schema = false) {
        if (!result) return this.clear();
        this.render(printer.printResult(result, schema), result.columns.length);
    }

    printTables(tables) {
        this.render(printer.printTables(tables), 1);
    }

    render(html, count) {
        this.previousView = null;
        this.preferredRows = undefined;
        this.innerHTML = html;
        this.controls.hidden = false;
        this.switcher.hidden = count < 2;
        this.scrollTop = this.scrollLeft = 0;
        this.layout(false);
    }

    layout(keepRow = true) {
        // Keep the same record at the top when changing the way rows are read.
        const bounds = this.getBoundingClientRect();
        const anchor = keepRow && document.elementFromPoint(bounds.left + 12,
            bounds.top + (this.classList.contains("records") ? 4 : this.querySelector("thead").offsetHeight + 4)
        )?.closest("tbody tr");
        this.width = this.clientWidth;
        this.classList.remove("records");
        const mobile = matchMedia("(max-width: 750px)").matches;
        if (this.mobile !== mobile) this.preferredRows = undefined;
        this.mobile = mobile;
        const rows = !this.switcher.hidden && (this.preferredRows ?? (mobile && this.scrollWidth > this.width + 1));
        this.classList.toggle("records", rows);
        this.switcher.classList.toggle("to-grid", rows);
        this.switcher.querySelector("span").textContent = rows ? "Grid" : "Rows";
        this.switcher.title = rows ? "Show as a grid" : "Show one record per row";
        if (anchor && this.contains(anchor)) {
            this.scrollTop += anchor.getBoundingClientRect().top - bounds.top -
                (rows ? 0 : this.querySelector("thead").offsetHeight);
        }
    }

    showFull(full) {
        if (full) {
            const name = document.querySelector("#current-name").textContent;
            document.querySelector("#reading-title").textContent =
                name === "Untitled" ? document.querySelector("#db-name").value : name;
        }
        this.full = full;
        this.grid.classList.toggle("results-only", full);
        this.expand.setAttribute("aria-expanded", String(full));
        this.expand.setAttribute("aria-label", full ? "Back to SQL" : "Expand results");
        this.expand.title = this.expand.getAttribute("aria-label");
        this.expand.querySelector("span").hidden = !full;
        if (full) this.focus({ preventScroll: true });
        else this.expand.focus({ preventScroll: true });
    }

    clear() {
        if (this.full) this.showFull(false);
        this.controls.hidden = true;
        this.replaceChildren();
    }
}

customElements.define("sqlime-result", SqlimeResult);
