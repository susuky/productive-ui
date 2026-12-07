import { uuidv4 } from "lib0/random";
import { fromBase64 } from "lib0/buffer";
import { strToU8, zipSync } from "fflate";
import * as Y from "yjs";
import { api, type Note } from "./api";
import { openDraftDatabase, draftTransactionDone, readDurableDrafts } from "./durableDraftStore";
import { localNotes, type LocalNote } from "./localNotes";

const prefix = "kanso:local-capture-files:";
const offlineCache = "kanso-offline-v1";
type CaptureFile = {
  record: { id: string; note_id: string; name: string; mime: string; size: number; path: string; created_at: string;
    extracted_text: null; extracted_at: null; extracted_locations: null };
  type: string; lastModified: number; bytes: ArrayBuffer;
};
const urlFor = (file: CaptureFile) => "/attachments/" + file.record.id + "/" + encodeURIComponent(file.record.name);

async function filesFor(id: string): Promise<CaptureFile[]> {
  const db = await openDraftDatabase(), tx = db.transaction("drafts"), done = draftTransactionDone(tx);
  const request = tx.objectStore("drafts").get(prefix + id);
  const value = await new Promise<CaptureFile[]>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result?.data || []);
    request.onerror = () => reject(request.error);
  });
  await done;
  return value;
}

// Use the existing durable draft store for original bytes; localStorage keeps only note metadata.
export async function prepareLocalCapture(note: LocalNote, originals: File[]) {
  const files = await Promise.all(originals.map(async (file): Promise<CaptureFile> => {
    const id = uuidv4(), suffix = file.name.match(/\.[^./\\]+$/)?.[0] || "";
    return { record: { id, note_id: note.id, name: file.name, mime: file.type || "application/octet-stream",
      size: file.size, path: id + suffix, created_at: note.created_at,
      extracted_text: null, extracted_at: null, extracted_locations: null },
      type: file.type, lastModified: file.lastModified, bytes: await file.arrayBuffer() };
  }));
  const db = await openDraftDatabase(), tx = db.transaction("drafts", "readwrite"), done = draftTransactionDone(tx);
  tx.objectStore("drafts").put({ key: prefix + note.id, prefix, data: files, at: Date.now() });
  tx.commit(); await done;
  const cache = await caches.open(offlineCache);
  for (const file of files) await cache.put(urlFor(file), new Response(file.bytes, { headers: {
    "Content-Type": file.record.mime, "Content-Length": String(file.record.size),
    "Content-Disposition": "inline; filename*=UTF-8''" + encodeURIComponent(file.record.name),
    "X-Kanso-Local-Attachment": "1",
  } }));
  return { ...note, localAttachments: true as const, content: { ...note.content,
    blocks: [...(note.content.blocks || []), ...files.map(file => ({
      id: uuidv4(),
      type: file.record.mime.startsWith("image/") ? "image" : file.record.mime.startsWith("video/") ? "video"
        : file.record.mime.startsWith("audio/") ? "audio" : "file",
      props: { url: urlFor(file), name: file.record.name, caption: "" },
    }))],
    captureFiles: files.map(file => ({ id: file.record.id, name: file.record.name, type: file.type,
      size: file.record.size, lastModified: file.lastModified })),
  } };
}

export async function appendLocalCaptureFiles(entries: Record<string, Uint8Array>, manifest: { notes: Note[]; attachments: any[] }) {
  const locals = new Set(localNotes().filter(note => note.localAttachments).map(note => note.id));
  for (const entry of await readDurableDrafts<CaptureFile[]>(prefix)) {
    const id = entry.key.slice(prefix.length);
    if (!locals.has(id) || !manifest.notes.some(note => note.id === id)) continue;
    for (const file of entry.data) {
      if (!manifest.attachments.some(item => item.id === file.record.id)) manifest.attachments.push(file.record);
      entries["attachments/" + file.record.path] = new Uint8Array(file.bytes);
    }
  }
}

export async function syncLocalCaptureNote(note: LocalNote, snapshot: string, metadata?: Partial<Note>) {
  const sync = async () => {
    const files = await filesFor(note.id);
    let saved: Note | undefined;
    try { saved = await api<Note>("/notes/" + encodeURIComponent(note.id), { cache: "no-store" }); }
    catch (reason) { if ((reason as { status?: number }).status !== 404) throw reason; }
    if (!saved) {
      if (!files.length) throw new Error("附件尚未讀取完成，請重試儲存。");
      const { offlineDocumentBlocks } = await import("../components/BlockEditor");
      const doc = new Y.Doc();
      let content;
      try {
        Y.applyUpdate(doc, fromBase64(snapshot));
        content = { ...note.content, blocks: offlineDocumentBlocks(doc.getXmlFragment("document")) };
      } finally { doc.destroy(); }
      const { localAttachments: _files, attachToParent: _parent, graphLink: _link, ...native } = note;
      const manifest = { format: "kanso-workspace", version: 3, exported_at: new Date().toISOString(),
        sourceOrigins: [location.origin], notebooks: [], notes: [{ ...native, ...metadata, content }],
        aliases: [{ note_id: note.id, title: metadata?.title || note.title }],
        attachments: files.map(file => file.record), versions: [], links: [] };
      const entries: Record<string, Uint8Array> = {
        "workspace.json": strToU8(JSON.stringify(manifest)),
        ["documents/" + note.id + ".bin"]: fromBase64(snapshot),
      };
      for (const file of files) entries["attachments/" + file.record.path] = new Uint8Array(file.bytes);
      const form = new FormData();
      form.append("files", new File([new Uint8Array(zipSync(entries)).buffer], "kanso-local-capture.zip", { type: "application/zip" }));
      const restored = await api<{ notes: Note[]; errors?: { error: string }[] }>("/import", { method: "POST", body: form });
      if (restored.errors?.length) throw new Error(restored.errors.map(error => error.error).join("、"));
      saved = restored.notes.find(item => item.id === note.id);
      if (!saved) throw new Error("這份記錄尚未完成同步，請重試儲存。");
    }
    // Native import restores into its own notebook tree. This local note keeps the
    // already-existing destination, parent and latest title selected on this device.
    saved = await api<Note>("/notes/" + encodeURIComponent(note.id), { method: "PATCH", body: JSON.stringify({
      title: note.title, notebook_id: note.notebook_id, parentPageId: note.parentPageId || null,
      tags: note.tags, favorite: note.favorite, trashed: note.trashed, source_url: note.source_url, ...metadata,
    }) });
    if (note.graphLink) await api("/notes", { method: "POST", body: JSON.stringify({ id: note.id, graphLink: note.graphLink }) });
    const cache = await caches.open(offlineCache);
    for (const file of files) {
      const response = await cache.match(urlFor(file));
      if (!response?.headers.has("X-Kanso-Local-Attachment")) continue;
      const headers = new Headers(response.headers);
      headers.delete("X-Kanso-Local-Attachment");
      await cache.put(urlFor(file), new Response(response.body, {
        status: response.status, statusText: response.statusText, headers,
      }));
    }
    const db = await openDraftDatabase(), tx = db.transaction("drafts", "readwrite"), done = draftTransactionDone(tx);
    tx.objectStore("drafts").delete(prefix + note.id); tx.commit(); await done;
    return saved;
  };
  // The existing local-note list is shared by tabs. Serialize this one native
  // creation so a second tab observes the first import's preserved note ID.
  return navigator.locks ? navigator.locks.request("kanso:local-capture:" + note.id, sync) : sync();
}
