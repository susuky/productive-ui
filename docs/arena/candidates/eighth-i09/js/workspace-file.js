// Sqlime keeps one working copy per installation directory. Query edits only
// touch the small draft record. A database change writes both in one transaction.
const directory = new URL(".", location.href).pathname;
const opened = new Promise((resolve, reject) => {
    const req = indexedDB.open("sqlime.workspace:" + directory, 1);
    req.onupgradeneeded = () => req.result.createObjectStore("workspace");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
});

export async function readLocal() {
    const connection = await opened;
    return new Promise((resolve, reject) => {
        const tx = connection.transaction("workspace");
        const store = tx.objectStore("workspace");
        const drafts = store.get("drafts");
        const bytes = store.get("main");
        tx.oncomplete = () => resolve(drafts.result && { drafts: drafts.result, bytes: bytes.result });
        tx.onabort = () => reject(tx.error);
    });
}

export async function writeLocal(drafts, bytes) {
    const connection = await opened;
    return new Promise((resolve, reject) => {
        const tx = connection.transaction("workspace", "readwrite");
        const store = tx.objectStore("workspace");
        store.put(drafts, "drafts");
        if (bytes) store.put(bytes, "main");
        tx.commit();
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
    });
}

function base64(bytes) {
    const parts = [];
    for (let i = 0; i < bytes.length; i += 32768) {
        parts.push(String.fromCharCode(...bytes.subarray(i, i + 32768)));
    }
    return btoa(parts.join(""));
}

function download(fileName, data, type) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([data], { type }));
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export function downloadQuery(query) {
    download((query.name || "query") + ".sql", query.sql, "application/sql;charset=utf-8");
}

export function exportWorkspace(drafts, bytes) {
    const { name, queries, currentId } = drafts;
    const data = {
        format: "sqlime-workspace",
        version: 1,
        database: { name, base64: base64(bytes) },
        currentId,
        queries,
    };
    download(name + ".workspace.json", JSON.stringify(data, null, 2), "application/json");
}

export async function importWorkspace(file) {
    const { format, version, database, queries, currentId } = JSON.parse(await file.text());
    if (format !== "sqlime-workspace" || version !== 1 ||
        typeof database?.name !== "string" || typeof database.base64 !== "string" ||
        !Array.isArray(queries) || !queries.every(q => Number.isSafeInteger(q.id) &&
            [q.name, q.sql, q.note].every(s => typeof s === "string")) ||
        !queries.some(q => q.id === currentId) ||
        new Set(queries.map(q => q.id)).size !== queries.length) {
        throw Error("Invalid Sqlime workspace");
    }
    const bytes = Uint8Array.from(atob(database.base64), c => c.charCodeAt(0));
    return { drafts: { name: database.name, currentId, queries }, bytes };
}
