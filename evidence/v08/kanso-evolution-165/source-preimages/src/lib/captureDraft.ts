import { uuidv4 } from "lib0/random";
import { draftOwner, ownsDraft } from "./draftStore";
import { draftTransactionDone, openDraftDatabase } from "./durableDraftStore";

export type CaptureDraft = { text: string; title: string; url: string; notebookId: string; files: File[]; submissionId?: string };
export const emptyCapture: CaptureDraft = { text: "", title: "", url: "", notebookId: "", files: [] };
type Entry<T> = { key: string; prefix: string; data: Omit<T, "files">; at: number; owner: string; ownerRegistered: boolean };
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
  constructor(private prefix: string) {
    try { localStorage.setItem("kanso:draft-owner:" + draftOwner, "1"); }
    catch { this.ownerRegistered = false; }
  }
  async recover(): Promise<T | undefined> {
    const db = await openDraftDatabase();
    const transaction = db.transaction("drafts", "readwrite");
    const done = draftTransactionDone(transaction), store = transaction.objectStore("drafts");
    const rows: Entry<T>[] = await read(store.index("prefix").getAll(this.prefix));
    const previous = sessionStorage.getItem(this.prefix);
    const available = rows.filter(ownsDraft);
    const entry = available.find(item => item.key === previous) || available.sort((a, b) => b.at - a.at)[0];
    if (!entry) { await done; return; }
    // Claim and read the same entry in one transaction so two tabs cannot adopt it.
    this.key = entry.key;
    store.put({ ...entry, owner: draftOwner, ownerRegistered: this.ownerRegistered });
    const attachments = await read(store.get(this.key + ":files"));
    await done;
    this.files = (attachments?.files || []).map((file: Attachment) => new File([file.bytes], file.name, file));
    return { ...entry.data, files: this.files } as T;
  }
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
        store.put({ key: this.key, prefix: this.prefix, data, at: Date.now(), owner: draftOwner, ownerRegistered: this.ownerRegistered });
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
