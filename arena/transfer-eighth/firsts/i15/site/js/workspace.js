// Keep text changes cheap. Store the SQLite image separately in the same
// transaction as the drafts whenever the working database changes.
import { DatabasePath } from "./db-path.js";

const folder = new URL(".", document.baseURI).pathname;
const status = document.querySelector("#local-state");
let store;
let lastWrite;
let committed = new Uint8Array();

function report(text, error = false) {
    status.textContent = text;
    status.toggleAttribute("data-error", error);
}

function readLocal() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("sqlime.workspace:" + folder, 1);
        request.onupgradeneeded = () => request.result.createObjectStore("workspace");
        request.onerror = reject;
        request.onsuccess = () => {
            store = request.result;
            const table = store.transaction("workspace").objectStore("workspace");
            const session = table.get("session");
            const bytes = table.get("database");
            table.transaction.onabort = reject;
            table.transaction.oncomplete = () => {
                committed = bytes.result || new Uint8Array();
                resolve(session.result);
            };
        };
    });
}

function writeLocal(session, database, replace = false) {
    const inTransaction = !database.capi.sqlite3_get_autocommit(database.db.pointer);
    if (replace && !inTransaction) {
        committed = database.capi.sqlite3_js_db_export(database.db.pointer);
    }
    if (!store) {
        report("Local save unavailable", true);
        return;
    }
    const tx = store.transaction("workspace", "readwrite");
    const table = tx.objectStore("workspace");
    lastWrite = tx;
    table.put(session, "session");
    if (replace && !inTransaction) table.put(committed, "database");
    tx.oncomplete = () => {
        if (tx === lastWrite) report(inTransaction ? "Uncommitted" : "Saved locally");
    };
    tx.onabort = () => report("Local save failed", true);
}

function databasePath(bytes = committed) {
    return bytes.length ? new DatabasePath(bytes.buffer, "binary") : new DatabasePath("");
}

function download(fileName, contents, type) {
    const link = document.createElement("a");
    link.download = fileName.replace(/[\\/:*?"<>|]/g, "_");
    link.href = URL.createObjectURL(new Blob([contents], { type }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function downloadSQL(query) {
    download((query.name || "query") + ".sql", query.sql, "application/sql;charset=utf-8");
}

function exportWorkspace(session) {
    // A portable file includes the full SQLite database, not its original
    // path, credentials, undo history or SQL that would need to be replayed.
    let binary = "";
    for (let i = 0; i < committed.length; i += 32768) {
        binary += String.fromCharCode(...committed.subarray(i, i + 32768));
    }
    const data = {
        format: "sqlime-workspace",
        version: 1,
        database: { name: session.name, sqliteBase64: btoa(binary) },
        currentId: session.currentId,
        queries: session.queries,
    };
    const name = session.name.replace(/\.(db|sql|sqlite3?)$/i, "");
    download(name + ".sqlime.json", JSON.stringify(data, null, 2), "application/json");
}

async function importWorkspace(file) {
    const data = JSON.parse(await file.text());
    const { database, currentId, queries } = data;
    if (data.format !== "sqlime-workspace" || data.version !== 1 ||
        typeof database?.name !== "string" || typeof database.sqliteBase64 !== "string" ||
        !Array.isArray(queries) || !queries.some(q => q.id === currentId) ||
        !queries.every(q => Number.isInteger(q.id) && typeof q.name === "string" &&
            typeof q.sql === "string" && typeof q.note === "string")) {
        throw new Error("Choose a Sqlime workspace JSON file.");
    }
    const bytes = Uint8Array.from(atob(database.sqliteBase64), ch => ch.charCodeAt(0));
    return {
        session: { name: database.name, currentId, queries, source: "" },
        path: databasePath(bytes),
    };
}

export { readLocal, writeLocal, databasePath, downloadSQL, exportWorkspace, importWorkspace };
