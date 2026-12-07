import { DraftStore, draftOwner, draftChangedEvent, ownsDraft } from "./draftStore";

export type DurableDraftEntry<T> = { key: string; data: T; at: number; owner?: string; ownerRegistered?: boolean; legacy?: string };
let database: Promise<IDBDatabase> | undefined;
function openDatabase() {
  return database ||= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("kanso-editor-drafts", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts", { keyPath: "key" }).createIndex("prefix", "prefix");
    request.onsuccess = () => { request.result.onversionchange = () => { request.result.close(); database = undefined; }; resolve(request.result); };
    request.onerror = () => { database = undefined; reject(request.error); };
  });
}
function completed(transaction: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () => reject(transaction.error || new Error("草稿尚未保留，請重試。"));
  });
}
export { openDatabase as openDraftDatabase, completed as draftTransactionDone };
export class DurableDraftStore<T> {
  readonly legacy: DraftStore<T>;
  private previous: string | null;
  private queue: Promise<unknown> = Promise.resolve();
  private adopted = new Map<string, DurableDraftEntry<T>>();
  private known = new Map<string, number>();
  private dismissed: Map<string, number>;
  private recovered: DurableDraftEntry<T> | null | undefined;
  private lastAt = 0;
  constructor(name: string) {
    this.legacy = new DraftStore<T>(name);
    this.previous = sessionStorage.getItem(this.legacy.prefix);
    this.dismissed = new Map(JSON.parse(sessionStorage.getItem(this.legacy.prefix + "dismissed") || "[]"));
    void openDatabase().catch(() => {});
  }
  private run<R>(operation: () => Promise<R>) {
    const next = this.queue.then(operation, operation);
    this.queue = next.catch(() => {});
    return next;
  }
  private async readEntries(): Promise<DurableDraftEntry<T>[]> {
    const db = await openDatabase(), transaction = db.transaction("drafts"), done = completed(transaction);
    const request = transaction.objectStore("drafts").index("prefix").getAll(this.legacy.prefix);
    const entries = await new Promise<DurableDraftEntry<T>[]>((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    await done;
    const all = [...entries, ...this.legacy.entries().map(entry => ({ ...entry, legacy: entry.value, ownerRegistered: true }))].sort((a, b) => a.at - b.at);
    for (const entry of all) this.known.set(entry.key, entry.at);
    return all;
  }
  entries() { return this.run(() => this.readEntries()); }
  recover() {
    return this.run(async () => {
      const entries = (await this.readEntries()).filter(entry => this.dismissed.get(entry.key) !== entry.at);
      const own = entries.find(entry => entry.key === this.legacy.key);
      if (own) return own;
      if (this.recovered !== undefined) return this.recovered || undefined;
      const entry = entries.find(entry => entry.key === this.previous) || entries.at(-1);
      this.recovered = entry || null;
      if (entry && ownsDraft(entry))
        this.adopted.set(entry.key, entry);
      return entry;
    });
  }
  write(data: T) {
    const value = structuredClone(data), at = Math.max(Date.now(), this.lastAt + 1);
    this.lastAt = at;
    sessionStorage.setItem(this.legacy.prefix, this.legacy.key);
    return this.run(async () => {
      let ownerRegistered = true;
      try { localStorage.setItem("kanso:draft-owner:" + draftOwner, "1"); } catch { ownerRegistered = false; }
      const entry = { key: this.legacy.key, data: value, at, owner: draftOwner, ownerRegistered };
      const db = await openDatabase(), transaction = db.transaction("drafts", "readwrite"), done = completed(transaction);
      transaction.objectStore("drafts").put({ ...entry, prefix: this.legacy.prefix });
      transaction.commit();
      await done;
      this.known.set(entry.key, at);
      window.dispatchEvent(new Event(draftChangedEvent));
      return entry;
    });
  }
  private async remove(entries: DurableDraftEntry<T>[], confirmed = false) {
    const db = await openDatabase(), transaction = db.transaction("drafts", "readwrite"), done = completed(transaction);
    for (const entry of entries) {
      if (!confirmed && entry.key !== this.legacy.key && this.adopted.get(entry.key)?.at !== entry.at) continue;
      if (entry.legacy) {
        if (localStorage.getItem(entry.key) === entry.legacy) localStorage.removeItem(entry.key);
      } else {
        const request = transaction.objectStore("drafts").get(entry.key);
        request.onsuccess = () => { if (request.result?.at === entry.at) transaction.objectStore("drafts").delete(entry.key); };
      }
    }
    await done;
    window.dispatchEvent(new Event(draftChangedEvent));
  }
  acknowledge(entries: DurableDraftEntry<T>[], confirmed = false) { return this.run(() => this.remove(entries, confirmed)); }
  discard() {
    for (const [key, at] of this.known) this.dismissed.set(key, at);
    this.dismissed.set(this.legacy.key, this.lastAt);
    sessionStorage.setItem(this.legacy.prefix + "dismissed", JSON.stringify([...this.dismissed]));
    return this.run(async () => {
      const own = (await this.readEntries()).filter(entry => entry.key === this.legacy.key);
      await this.remove([...own, ...this.adopted.values()]);
      this.recovered = null;
      this.adopted.clear();
    });
  }
}


export type StoredDurableDraft<T> = DurableDraftEntry<T> & { prefix: string };
export async function readDurableDrafts<T>(prefix: string): Promise<StoredDurableDraft<T>[]> {
  const db = await openDatabase(), transaction = db.transaction("drafts"), done = completed(transaction);
  const request = transaction.objectStore("drafts").index("prefix").getAll(IDBKeyRange.bound(prefix, prefix + "\uffff"));
  const entries = await new Promise<StoredDurableDraft<T>[]>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
  });
  await done;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(prefix) || entries.some(entry => entry.key === key)) continue;
    const value = localStorage.getItem(key);
    if (!value) continue;
    try { const stored = JSON.parse(value); entries.push({ key, ...stored, prefix: key.slice(0, key.lastIndexOf(":") + 1), legacy: value, ownerRegistered: true }); } catch {}
  }
  return entries;
}

// A queue may finish after the editor writes again. Only replace the exact
// entry it read; newer edits and other tabs remain available to their owners.
export async function replaceDurableDraft<T>(entry: StoredDurableDraft<T>, data: T | null) {
  const db = await openDatabase(), transaction = db.transaction("drafts", "readwrite"), done = completed(transaction);
  let replaced = false;
  const replace = () => {
    if (data == null) transaction.objectStore("drafts").delete(entry.key);
    else {
      const { legacy: _, ...stored } = entry;
      transaction.objectStore("drafts").put({ ...stored, data, at: Math.max(Date.now(), entry.at + 1) });
    }
    replaced = true;
  };
  if (entry.legacy) {
    if (localStorage.getItem(entry.key) === entry.legacy) replace();
  } else {
    const request = transaction.objectStore("drafts").get(entry.key);
    request.onsuccess = () => { if (request.result?.at === entry.at) replace(); };
  }
  await done;
  if (replaced && entry.legacy && localStorage.getItem(entry.key) === entry.legacy) localStorage.removeItem(entry.key);
  if (replaced) window.dispatchEvent(new Event(draftChangedEvent));
  return replaced;
}
