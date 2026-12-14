// One workspace per installation. Keep editor updates small by writing the
// database image only after SQL runs or the active database changes.
const STORE = "workspace";
const key = new URL("./", document.baseURI).pathname;
const open = new Promise((resolve, reject) => {
    const request = indexedDB.open("Sqlime " + key, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
});

export async function readWorkspace() {
    const db = await open;
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE);
        const draft = tx.objectStore(STORE).get("draft");
        const image = tx.objectStore(STORE).get("image");
        tx.oncomplete = () => resolve(draft.result && { ...draft.result, image: image.result });
        tx.onabort = () => reject(tx.error);
    });
}

export async function writeWorkspace(draft, image) {
    const db = await open;
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        const data = tx.objectStore(STORE);
        data.put(draft, "draft");
        if (image) data.put(image, "image");
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
    });
}

export function committedImage(database) {
    const { capi, db } = database;
    if (!capi.sqlite3_get_autocommit(db.pointer)) return null;
    if (!db.selectValue("pragma page_count")) return new Uint8Array();
    return capi.sqlite3_js_db_export(db.pointer);
}

export function download(filename, data, type) {
    const url = URL.createObjectURL(new Blob([data], { type: type + ";charset=utf-8" }));
    const a = document.createElement("a");
    a.download = filename.replace(/[\\/:*?"<>|]/g, "_");
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function exportJSON(draft, image) {
    let binary = "";
    for (let i = 0; i < image.length; i += 32768) {
        binary += String.fromCharCode(...image.subarray(i, i + 32768));
    }
    const workspace = {
        format: "Sqlime workspace",
        version: 1,
        database: { name: draft.name, base64: btoa(binary) },
        current: draft.current,
        queries: draft.queries,
    };
    download(draft.name + ".workspace.json", JSON.stringify(workspace, null, 2), "application/json");
}

export async function importJSON(file) {
    const { format, version, database, current, queries } = JSON.parse(await file.text());
    if (format !== "Sqlime workspace" || version !== 1 ||
        typeof database?.name !== "string" || !database.name ||
        typeof database.base64 !== "string" || !Array.isArray(queries) ||
        !Number.isInteger(current) || !queries[current] ||
        !queries.every(q => q && typeof q.name === "string" && q.name.trim() &&
            typeof q.sql === "string" && typeof q.note === "string")) {
        throw new Error("Invalid workspace");
    }
    const image = Uint8Array.from(atob(database.base64), c => c.charCodeAt(0));
    return { name: database.name, image, queries, current };
}
