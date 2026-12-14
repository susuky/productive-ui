// Use the same cells for both the SQL grid and narrow row layout.
function printResult({ columns, values }, schema = false) {
    const fields = columns.map(escapeText);
    const head = fields.map(name => `<th scope="col">${name}</th>`).join("");
    const rows = values.map(row => {
        const cells = row.map((value, index) => {
            const numeric = typeof value === "number" || typeof value === "bigint";
            const content = value == null ? '<em class="literal">NULL</em>'
                : value === "" && !schema ? '<em class="literal">\'\'</em>' : escapeText(value);
            return `<td data-field="${fields[index]}"${numeric ? ' class="number"' : ''}>${content}</td>`;
        });
        return `<tr>${cells.join("")}</tr>`;
    });
    return `<table><thead><tr>${head}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
}

function printTables(tables) {
    const rows = tables.map(table => {
        const name = escapeText(table);
        return `<tr><td><button class="sqlime-link" data-action="showTable" data-arg="${name}">${name}</button></td></tr>`;
    });
    return `<table><thead><tr><th scope="col">table</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
}

function escapeText(value) {
    return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export default { printResult, printTables };
