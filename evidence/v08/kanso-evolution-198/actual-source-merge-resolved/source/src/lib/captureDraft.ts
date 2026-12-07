import { uuidv4 } from "lib0/random";
import { draftOwner, ownsDraft } from "./draftStore";
import { draftTransactionDone, openDraftDatabase } from "./durableDraftStore";

export type CaptureDraft = { text: string; title: string; url: string; notebookId: string; files: File[]; submissionId?: string };
export const emptyCapture: CaptureDraft = { text: "", title: "", url: "", notebookId: "", files: [] };
type Entry<T> = { key: string; prefix: string; data: Omit<T, "files">; at: number; owner: string; ownerRegistered: boolean; clientId?: string };
type Attachment = { name: string; type: string; lastModified: number; bytes: ArrayBuffer };

function read<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export class CaptureDraftStore<T extends { text: string; files: File[] } = CaptureDraft> {
  private key = "quick-capture:" + uuidv4();
  private files = emptyCapture.files;
  private queue = Promise.resolve();
  private ownerRegistered = true;
  private clientId?: string;
  constructor(private prefix: string) {
    try { localStorage.setItem("kanso:draft-owner:" + draftOwner, "1"); }
    catch { this.ownerRegistered = false; }
  }
  async recover(): Promise<T | undefined> {
    let clients: { current: string; active: string[] } | undefined;
    try {
      if (navigator.serviceWorker?.controller) {
        const response = await fetch("/__capture/clients", { cache: "no-store" });
        if (response.ok && response.headers.get("Content-Type")?.includes("application/json")) clients = await response.json();
      }
    } catch { /* Existing owner records still apply before the offline worker is ready. */ }
    this.clientId = clients?.current;
    const db = await openDraftDatabase();
    const transaction = db.transaction("drafts", "readwrite");
    const done = draftTransactionDone(transaction), store = transaction.objectStore("drafts");
    const rows: Entry<T>[] = await read(store.index("prefix").getAll(this.prefix));
    const previous = sessionStorage.getItem(this.prefix);
    const available = rows.filter(entry => ownsDraft(entry) || Boolean(clients &&
      (entry.clientId ? !clients.active.includes(entry.clientId)
        : clients.active.every(id => id === clients.current))));
    const entry = available.find(item => item.key === previous) || available.sort((a, b) => b.at - a.at)[0];
    if (!entry) { await done; return; }
    // Claim and read the same entry in one transaction so two tabs cannot adopt it.
    this.key = entry.key;
    store.put({ ...entry, owner: draftOwner, ownerRegistered: this.ownerRegistered, clientId: this.clientId });
    const attachments = await read(store.get(this.key + ":files"));
    await done;
    this.files = (attachments?.files || []).map((file: Attachment) => new File([file.bytes], file.name, file));
    return { ...entry.data, files: this.files } as T;
  }
  flush() { return this.queue; }
  write(draft: T) {
    const persist = async () => {
      const { files, ...data } = draft;
      // WebKit can reject File objects in IndexedDB. Read bytes only when attachments change.
      const changed = files !== this.files;
      const attachments = changed ? await Promise.all(files.map(async file => ({
        name: file.name, type: file.type, lastModified: file.lastModified, bytes: await file.arrayBuffer(),
      }))) : null;
      const db = await openDraftDatabase(), transaction = db.transaction("drafts", "readwrite");
      const done = draftTransactionDone(transaction), store = transaction.objectStore("drafts");
      if (draft.text || files.length) {
        store.put({ key: this.key, prefix: this.prefix, data, at: Date.now(), owner: draftOwner, ownerRegistered: this.ownerRegistered, clientId: this.clientId });
        if (attachments?.length) store.put({ key: this.key + ":files", files: attachments });
        else if (changed) store.delete(this.key + ":files");
      } else {
        store.delete(this.key);
        store.delete(this.key + ":files");
      }
      await done;
      this.files = files;
      try { sessionStorage.setItem(this.prefix, this.key); } catch {}
    };
    this.queue = this.queue.then(persist, persist);
    return this.queue;
  }
}

export type CaptureDraftBackup = Pick<Entry<CaptureDraft>, "key" | "prefix" | "data" | "at"> & { files: Attachment[] };

// Native workspace archives carry the same records that the quick-capture
// store already persists, including drafts owned by another open tab.
export async function readCaptureDrafts(): Promise<CaptureDraftBackup[]> {
  const db = await openDraftDatabase(), transaction = db.transaction("drafts");
  const done = draftTransactionDone(transaction), store = transaction.objectStore("drafts");
  const rows: Entry<CaptureDraft>[] = await read(store.index("prefix").getAll(
    IDBKeyRange.bound("kanso:quick-capture", "kanso:quick-capture\uffff")));
  const attachments = await Promise.all(rows.map(entry => read(store.get(entry.key + ":files"))));
  await done;
  return rows.map((entry, index) => ({
    key: entry.key, prefix: entry.prefix, at: entry.at,
    data: { ...entry.data, notebookId: entry.data.notebookId || localStorage.getItem("kanso-default-notebook") || "inbox" },
    files: attachments[index]?.files || [],
  }));
}

export async function restoreCaptureDrafts(drafts: CaptureDraftBackup[]) {
  if (!drafts.length) return;
  const db = await openDraftDatabase(), transaction = db.transaction("drafts", "readwrite");
  const done = draftTransactionDone(transaction), store = transaction.objectStore("drafts");
  const keys = new Set(await read(store.getAllKeys()));
  const restored: { prefix: string; key: string; at: number }[] = [];
  for (const { files, ...entry } of drafts) {
    const key = keys.has(entry.key) ? "quick-capture:" + uuidv4() : entry.key;
    keys.add(key);
    store.put({ ...entry, key });
    if (files.length) store.put({ key: key + ":files", files });
    restored.push({ prefix: entry.prefix, key, at: entry.at });
  }
  await done;
  for (const entry of restored.sort((a, b) => a.at - b.at))
    sessionStorage.setItem(entry.prefix, entry.key);
}
