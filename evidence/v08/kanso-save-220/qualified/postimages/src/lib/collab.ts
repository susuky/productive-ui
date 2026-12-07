import { sessionLocked, sessionLockEvent } from "./sessionLock";
import { DocumentEditTracker, type DocumentEdit } from "../../shared/document-edits.mjs";
import { ownsDraft } from "./draftStore";
import { uuidv4 } from "lib0/random";
import { storeHtmlState } from "./htmlDraft";
import { api } from "./api";
import { currentMember } from "./workspaceMembers";
import { DurableDraftStore, readDurableDrafts, type StoredDurableDraft } from "./durableDraftStore";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import * as Y from "yjs";
import { fromBase64, toBase64 } from "lib0/buffer";
import { localNote, localNotesEvent } from "./localNotes";
import type { Note } from "./types";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { IndexeddbPersistence, fetchUpdates } from "y-indexeddb";
type PendingCollabDraft = { id: string; documentEdits?: DocumentEdit[]; update?: string };
type Session = {
  doc: Y.Doc;
  provider: HocuspocusProvider;
  persistence: IndexeddbPersistence;
  ready: Promise<void>;
  cachedReady: Promise<boolean>;
  readonly initialized: boolean;
  readonly localPersistence: LocalPersistenceState;
  readonly pendingSync: boolean;
  applySnapshot: (encoded: string) => void;
  attach: () => void;
  documentEdits: DocumentEditTracker;
  resumePending: (entries: StoredDurableDraft<PendingCollabDraft>[]) => Promise<void>;
  flush: () => Promise<void>;
  users: number;
  retained: boolean;
  touched: number;
};
const sessions = new Map<string, Session>();
const snapshotRequests = new Map<string, object>();
const syncListeners = new Set<() => void>();
const authenticationErrors = new Set<string>();
const pendingSyncPrefix = "kanso:draft:collab-pending:";
const recovering = new Set<string>();
const deletedDocuments = new Set<string>();
let syncNotification = false;
function notifySync() {
  if (syncNotification) return;
  syncNotification = true;
  queueMicrotask(() => {
    syncNotification = false;
    for (const listener of syncListeners) listener();
  });
}
export type LocalPersistenceState = "saving" | "saved" | "error";
export type SyncState = "saved" | "saving" | "offline" | "connecting" | "error" | "draft" | "conflict";
const pendingEdits = new Map<string, "draft" | "error">();
export function setPendingEdit(id: string, state?: "draft" | "error") {
  if (state) pendingEdits.set(id, state); else pendingEdits.delete(id);
  notifySync();
}
function syncState(): SyncState {
  const active = [...sessions.entries()].filter(([id, session]) => session.users || !deletedDocuments.has(id) && (session.provider.hasUnsyncedChanges || session.doc.getMap("documentConflicts").size));
  if (active.some(([id]) => authenticationErrors.has(id))) return "error";
  if ([...pendingEdits.values()].includes("error")) return "error";
  if (active.some(([, session]) => session.doc.getMap("documentConflicts").size)) return "conflict";
  if (!navigator.onLine) return "offline";
  if (pendingEdits.size) return "draft";
  if (!active.length) return "saved";
  if (transport?.status !== "connected") return "connecting";
  return active.some(([, session]) => !session.initialized || session.provider.hasUnsyncedChanges) ? "saving" : "saved";
}
function subscribeSync(listener: () => void) {
  syncListeners.add(listener);
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    syncListeners.delete(listener);
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}
function localPersistenceState(): LocalPersistenceState {
  const active = [...sessions.values()].filter(session => session.users || session.pendingSync);
  if (active.some(session => session.localPersistence === "error")) return "error";
  return active.some(session => session.localPersistence !== "saved") ? "saving" : "saved";
}
export function useLocalPersistenceState() {
  return useSyncExternalStore(subscribeSync, localPersistenceState, () => "saving" as LocalPersistenceState);
}
export function useHasPendingSync() {
  return useSyncExternalStore(subscribeSync, () => pendingEdits.size > 0 || [...sessions.values()].some(session => session.pendingSync), () => false);
}
export function getDocumentConflictNote() {
  return [...sessions].find(([, session]) => session.doc.getMap("documentConflicts").size)?.[0];
}
export function useSyncState() {
  return useSyncExternalStore(subscribeSync, syncState, () => "connecting" as SyncState);
}
export function flushCollab() {
  return Promise.all([...sessions.values()]
    .filter(session => session.initialized && (session.users || session.pendingSync))
    .map(session => session.flush())).then(() => {});
}
export function retrySync() {
  if (sessionLocked()) return;
  window.dispatchEvent(new Event("kanso:retry-sync"));
  void recoverPendingDocuments();
  for (const [id, session] of sessions) if (!localNote(id) && (session.users || session.provider.hasUnsyncedChanges)) session.attach();
  void transport?.connect().catch(notifySync);
}


async function recoverPendingDocuments() {
  if (!navigator.onLine || sessionLocked()) return;
  let entries: StoredDurableDraft<PendingCollabDraft>[];
  try { entries = await readDurableDrafts<PendingCollabDraft>(pendingSyncPrefix); setPendingEdit("sync-index"); }
  catch { setPendingEdit("sync-index", "error"); return; }
  const ids = [...new Set(entries.map(entry => entry.data?.id).filter(id => typeof id === "string"))];
  await Promise.all(ids.filter(id => !localNote(id) && !recovering.has(id)).map(async id => {
    if (!navigator.onLine || sessionLocked() || localNote(id) || recovering.has(id)) return;
    recovering.add(id);
    try {
      const session = getCollab(id);
      session.retained = true;
      await session.resumePending(entries.filter(entry => entry.data.id === id));
      if (!navigator.onLine || sessionLocked()) recovering.delete(id);
    } catch { recovering.delete(id); notifySync(); }
  }));
}
window.addEventListener("online", retrySync);
window.addEventListener(sessionLockEvent, () => { if (!sessionLocked()) retrySync(); });
queueMicrotask(() => void recoverPendingDocuments());

export function expectCollabSnapshot(id: string) {
  const ticket = {};
  snapshotRequests.set(id, ticket);
  return (snapshot?: string) => {
    if (snapshotRequests.get(id) !== ticket) return;
    snapshotRequests.delete(id);
    const session = sessions.get(id);
    if (session && !sessionLocked() && !localNote(id) && (session.users || !session.initialized)) {
      if (snapshot) session.applySnapshot(snapshot);
      session.attach();
    }
  };
}
let transport: HocuspocusProviderWebsocket | undefined;
function websocket() {
  return transport ??= new HocuspocusProviderWebsocket({
    url: (location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/sync",
    onStatus: notifySync,
  });
}
function prune() {
  // A session created during render is not idle until its first consumer has mounted and released it.
  const idle = [...sessions.entries()]
    .filter(([, s]) => !s.users && s.retained)
    .sort((a, b) => a[1].touched - b[1].touched);
  let excess = idle.length - 12;
  for (const [id, s] of idle) {
    if (deletedDocuments.has(id)) { closeCollab(id); continue; }
    if (s.provider.hasUnsyncedChanges || !s.initialized || recovering.has(id) || s.doc.getMap("documentConflicts").size) continue;
    // Keep cached sessions attached: CLOSE followed by immediate re-authentication
    // on the same socket races the server's asynchronous document cleanup.
    if (excess <= 0) continue;
    closeCollab(id);
    excess--;
  }
}
const deviceKey = "kanso-device";
function defaultDeviceName() {
  const ua = navigator.userAgent;
  if (/iPhone/i.test(ua)) return "iPhone";
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "iPad";
  if (/Android/i.test(ua)) return "Android";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Macintosh/i.test(ua)) return "Mac";
  return "Linux";
}
function readDevice(): { id: string; name: string } {
  try {
    const value = JSON.parse(localStorage.getItem(deviceKey) || "null");
    if (typeof value?.id === "string" && typeof value?.name === "string") return value;
  } catch { /* The device label can be recreated independently of document data. */ }
  const value = { id: uuidv4(), name: defaultDeviceName() };
  try { localStorage.setItem(deviceKey, JSON.stringify(value)); } catch {}
  return value;
}
let device = readDevice();
export function getCollabDevice() { return device; }
export function setCollabDeviceName(name: string) {
  device = { ...device, name: name.trim().slice(0, 48) || defaultDeviceName() };
  localStorage.setItem(deviceKey, JSON.stringify(device));
  for (const session of sessions.values()) session.provider.awareness?.setLocalStateField("kansoDevice", device);
}
window.addEventListener("storage", event => {
  if (event.key !== deviceKey) return;
  device = readDevice();
  for (const session of sessions.values()) session.provider.awareness?.setLocalStateField("kansoDevice", device);
});
const userPalette = [
  "#1f7a5c",
  "#0071e3",
  "#8e44ad",
  "#c96a16",
  "#d93848",
  "#0e7c90",
  "#5856d6",
];
export function colorForName(name: string) {
  let hash = 0;
  const text = String(name || "使用者");
  for (let i = 0; i < text.length; i++)
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  return userPalette[Math.abs(hash) % userPalette.length];
}
async function flushLocalUpdates(persistence: IndexeddbPersistence) {
  await persistence.whenSynced;
  const database = persistence.db;
  if (!database) throw new Error("文件尚未保存在此裝置");
  await new Promise<void>((resolve, reject) => {
    // This read runs after earlier writes to the same object store commit.
    // A pending draft must never get ahead of the Yjs state it describes.
    const transaction = database.transaction("updates", "readonly");
    transaction.objectStore("updates").count();
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () => reject(transaction.error || new Error("文件尚未保存在此裝置"));
  });
}
export function getCollab(id: string, snapshot?: string): Session {
  if (sessionLocked()) throw new Error("請先登入工作區");
  const existing = sessions.get(id);
  if (existing) {
    existing.touched = Date.now();
    if (!localNote(id) && (!snapshotRequests.has(id) || existing.initialized)) existing.attach();
    return existing;
  }
  const doc = new Y.Doc(),
    documentEdits = new DocumentEditTracker(doc),
    persistence = new IndexeddbPersistence("kanso-" + id, doc);
  doc.getMap("documentConflicts").observe(notifySync);
  let initialized = false, persistenceReady = false, loadingPending = false, localRevision = 0;
  const pendingIndex = new DurableDraftStore<PendingCollabDraft>("collab-pending:" + id), indexError = "sync-index:" + id;
  let pendingEntries: StoredDurableDraft<PendingCollabDraft>[] = [], localEntry: StoredDurableDraft<PendingCollabDraft> | undefined;
  let pendingWrite = Promise.resolve();
  let localPersistence: LocalPersistenceState = "saving", persistenceRevision = 0;
  const localSaved = (revision: number) => {
    if (revision !== persistenceRevision || localPersistence === "error") return;
    localPersistence = "saved"; notifySync();
  };
  const localFailed = () => { localPersistence = "error"; notifySync(); };
  const finishPendingSync = () => {
    if (!persistenceReady || loadingPending || sessionLocked() || !provider.isAttached || !provider.synced || provider.hasUnsyncedChanges) return;
    const revision = localRevision;
    void pendingWrite.then(async () => {
      if (localRevision !== revision || loadingPending || sessionLocked() || !provider.isAttached || !provider.synced || provider.hasUnsyncedChanges) return;
      const entries = [...pendingEntries, ...(localEntry ? [localEntry] : [])];
      if (entries.length) await pendingIndex.acknowledge(entries, true);
      pendingEntries = pendingEntries.filter(entry => !entries.includes(entry));
      if (localEntry && entries.includes(localEntry)) localEntry = undefined;
      if (localRevision === revision && !provider.hasUnsyncedChanges) {
        documentEdits.acknowledge();
        setPendingEdit(indexError); recovering.delete(id); queueMicrotask(prune);
      }
    }).catch(() => setPendingEdit(indexError, "error"));
  };
  const stopDeletedRecovery = async () => {
    try { await api("/notes/" + encodeURIComponent(id)); }
    catch (reason) {
      if ((reason as { status?: number }).status !== 404) return;
      await pendingWrite;
      const entries = await readDurableDrafts<PendingCollabDraft>(pendingIndex.legacy.prefix);
      await pendingIndex.acknowledge(entries, true);
      pendingEntries = []; localEntry = undefined;
      provider.detach(); deletedDocuments.add(id); recovering.delete(id); setPendingEdit(indexError);
      if (!sessions.get(id)?.users) authenticationErrors.delete(id);
      queueMicrotask(prune); notifySync();
    }
  };
  let markReady!: () => void;
  const ready = new Promise<void>((resolve) => {
    markReady = () => {
      initialized = true;
      resolve();
      notifySync();
    };
  });
  // A previously opened empty canvas or Markdown file has no Yjs structs.
  // Remember that the server confirmed it before allowing a later offline edit.
  function confirmState() {
    if (!initialized && !doc.store.clients.size)
      void persistence.set("confirmed-empty", 1);
    // A snapshot can arrive before IndexedDB opens. Editing starts once local
    // updates have a live persistence sink and pending stored updates are merged.
    void persistence.whenSynced.then(markReady);
  }
  const provider = new HocuspocusProvider({
    websocketProvider: websocket(),
    name: id,
    // A reopened document must not receive the evicted provider's late CLOSE.
    sessionAwareness: true,
    document: doc,
    onSynced: () => {
      confirmState();
      finishPendingSync();
      queueMicrotask(prune);
    },
    onUnsyncedChanges: ({ number }) => {
      notifySync();
      if (number === 0) { finishPendingSync(); queueMicrotask(prune); }
    },
    onAuthenticated: () => { authenticationErrors.delete(id); deletedDocuments.delete(id); notifySync(); },
    onAuthenticationFailed: () => { authenticationErrors.add(id); recovering.delete(id); notifySync(); void stopDeletedRecovery().catch(() => setPendingEdit(indexError, "error")); },
    // Same-origin /sync WebSocket authenticates via HttpOnly kanso_session cookie.
    token: "",
  });
  doc.on("update", (_update, origin) => {
    if (origin === persistence) return;
    const revision = ++persistenceRevision;
    if (localPersistence !== "error") localPersistence = "saving";
    notifySync();
    if (origin === provider) {
      void flushLocalUpdates(persistence).then(() => pendingWrite).then(() => localSaved(revision)).catch(localFailed);
      return;
    }
    localRevision++;
    try {
      const edits = documentEdits.snapshot();
      pendingWrite = flushLocalUpdates(persistence).then(() =>
        pendingIndex.write({ id, documentEdits: edits })).then(entry => {
        localEntry = { ...entry, prefix: pendingIndex.legacy.prefix };
        localSaved(revision);
        setPendingEdit(indexError);
      }).catch(() => { localFailed(); setPendingEdit(indexError, "error"); });
    } catch { localFailed(); setPendingEdit(indexError, "error"); }
  });
  // IndexedDB abort/error events bubble from the actual write transaction.
  // Keep that failure visible even if a later read barrier completes.
  void persistence.whenSynced.then(() => {
    persistence.db?.addEventListener("abort", localFailed);
    persistence.db?.addEventListener("error", localFailed);
  });
  provider.awareness?.setLocalStateField("kansoDevice", device);
  const displayName = localStorage.getItem("kanso-name") || "使用者";
  const color = colorForName(displayName);
  provider.awareness?.setLocalStateField("user", {
    id: currentMember().id,
    name: displayName,
    color,
    colorLight: color + "33",
  });
  // Offline edits already carry their original Yjs identities in IndexedDB.
  const localReady = Promise.all([persistence.whenSynced, pendingIndex.entries()]).then(async ([, entries]) => {
    const owned = entries.filter(ownsDraft).sort((a, b) => b.at - a.at);
    for (const entry of owned)
      if (entry.data.update) Y.applyUpdate(doc, fromBase64(entry.data.update), "collab-pending-recovery");
    documentEdits.restore(owned.flatMap(entry => entry.data.documentEdits || []));
    pendingEntries = entries.map(entry => ({ ...entry, prefix: pendingIndex.legacy.prefix }));
    persistenceReady = true;
    const initialRevision = persistenceRevision;
    await flushLocalUpdates(persistence);
    localSaved(initialRevision);
    const local = localNote(id);
    if (local) {
      if (!doc.store.clients.size && !await persistence.get("local-initialized"))
        await initializeLocalDocument(doc, local);
      await persistence.set("local-initialized", 1);
      markReady();
    } else if (doc.store.clients.size || await persistence.get("confirmed-empty")) {
      markReady();
      if (session.users && !sessionLocked()) provider.attach();
    }
    finishPendingSync();
    queueMicrotask(prune);
  });
  let appliedSnapshot: string | undefined;
  const session: Session = {
    doc,
    documentEdits,
    attach() {
      void localReady.then(() => {
        if (!sessionLocked() && !localNote(id)) provider.attach();
      }).catch(() => setPendingEdit(indexError, "error"));
    },
    provider,
    persistence,
    ready,
    cachedReady: localReady.then(() => initialized),
    get initialized() {
      return initialized;
    },
    get localPersistence() { return localPersistence; },
    get pendingSync() { return !!localEntry || pendingEntries.length > 0 || provider.hasUnsyncedChanges; },
    async flush() {
      // Ctrl+S must keep the current native update before navigation can
      // terminate IndexedDB transactions. Reuse the pending draft store.
      const revision = persistenceRevision;
      const snapshot = pendingIndex.legacy.write({
        id, update: toBase64(Y.encodeStateAsUpdate(doc)),
        documentEdits: documentEdits.snapshot(),
      });
      await flushLocalUpdates(persistence);
      await pendingWrite;
      if (localPersistence === "error") throw new Error("文件尚未保存在此裝置");
      pendingIndex.legacy.acknowledge([snapshot]);
      localSaved(revision);
    },
    async resumePending(entries) {
      loadingPending = true;
      pendingEntries = entries;
      try {
        await localReady;
        await fetchUpdates(persistence);
        if (!navigator.onLine || sessionLocked() || localNote(id)) return;
        provider.attach();
        void transport?.connect().catch(notifySync);
      } finally {
        loadingPending = false;
        finishPendingSync();
        queueMicrotask(prune);
      }
    },
    applySnapshot(encoded) {
      // Recover local block drafts before applying a server snapshot. An offline
      // reload may receive the source deletion before the editor has mounted.
      void localReady.then(() => {
        if (appliedSnapshot === encoded) return;
        Y.applyUpdate(doc, fromBase64(encoded), provider);
        appliedSnapshot = encoded;
        confirmState();
      }).catch(() => setPendingEdit(indexError, "error"));
    },
    users: 0,
    retained: false,
    touched: Date.now(),
  };
  sessions.set(id, session);
  if (snapshot) session.applySnapshot(snapshot);
  if (!localNote(id) && (!snapshotRequests.has(id) || session.initialized)) session.attach();
  return session;
}
async function initializeLocalDocument(doc: Y.Doc, note: Note) {
  const content = note.content || {};
  if (note.kind === "document" && content.blocks?.length) {
    const { initializeLocalBlocks } = await import("../components/BlockEditor");
    doc.transact(() => initializeLocalBlocks(doc.getXmlFragment("document"), content.blocks), "local-create");
    return;
  }
  doc.transact(() => {
    if (note.kind === "markdown") doc.getText("markdown").insert(0, content.markdown || "");
    else if (note.kind === "html") {
      for (const [path, value] of Object.entries(content.files || {}))
        doc.getMap<Y.Text>("htmlFiles").set(path, new Y.Text(String(value)));
      doc.getMap("htmlMeta").set("entry", content.entry || "index.html");
    } else if (note.kind === "canvas") {
      for (const element of content.elements || []) doc.getMap("canvasElements").set(element.id, element);
      for (const [key, value] of Object.entries(content.files || {})) doc.getMap("canvasFiles").set(key, value);
      for (const [key, value] of Object.entries(content.appState || {})) doc.getMap("canvasMeta").set(key, value);
    } else if (note.kind === "database") {
      doc.getArray("databaseProperties").insert(0, content.properties || []);
      doc.getArray("databaseViews").insert(0, content.views || []);
      for (const row of content.rows || []) doc.getMap("databaseRows").set(row.id, new Y.Map(Object.entries(row)));
      for (const [key, value] of Object.entries(content.viewSettings || {})) doc.getMap("databaseMeta").set(key, value);
    }
  }, "local-create");
}
export async function localNoteSnapshot(id: string) {
  const session = getCollab(id);
  await session.ready;
  return toBase64(Y.encodeStateAsUpdate(session.doc));
}
export const noteCreatedEvent = "kanso:note-created";
export function connectCreatedNote(id: string) {
  const session = sessions.get(id);
  authenticationErrors.delete(id);
  if (session && !sessionLocked()) session.attach();
  window.dispatchEvent(new CustomEvent(noteCreatedEvent, { detail: { id } }));
  notifySync();
}
window.addEventListener(localNotesEvent, () => { notifySync(); void recoverPendingDocuments(); });
window.addEventListener("storage", (event) => {
  if (event.key !== "kanso-local-notes") return;
  for (const [id, session] of sessions)
    if (!localNote(id) && (session.users || session.provider.hasUnsyncedChanges) && !session.provider.isAttached) connectCreatedNote(id);
  notifySync();
});

export function useCollabSession(id: string, snapshot?: string) {
  const session = useMemo(() => getCollab(id, snapshot), [id]);
  useEffect(() => retainCollab(id), [id]);
  useEffect(() => {
    if (snapshot) session.applySnapshot(snapshot);
  }, [session, snapshot]);
  return session;
}

export function retainCollab(id: string) {
  const session = getCollab(id);
  session.users++;
  session.retained = true;
  notifySync();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    session.users = Math.max(0, session.users - 1);
    session.touched = Date.now();
    notifySync();
    queueMicrotask(prune);
  };
}
export function closeCollab(id: string) {
  const s = sessions.get(id);
  if (!s || s.users) return;
  sessions.delete(id);
  authenticationErrors.delete(id);
  recovering.delete(id);
  deletedDocuments.delete(id);
  notifySync();
  s.documentEdits.destroy();
  s.provider.destroy();
  void s.persistence.destroy().finally(() => s.doc.destroy());
  if (!sessions.size) {
    transport?.destroy();
    transport = undefined;
  }
}
export function setCollabName(name: string) {
  localStorage.setItem("kanso-name", name);
  const label = name || "使用者";
  const color = colorForName(label);
  for (const s of sessions.values())
    s.provider.awareness?.setLocalStateField("user", {
    id: currentMember().id,
      name: label,
      color,
      colorLight: color + "33",
    });
}
export function getCollabStats() {
  return {
    sessions: sessions.size,
    active: [...sessions.values()].filter((s) => s.users > 0).length,
    idle: [...sessions.values()].filter((s) => !s.users).length,
  };
}
export function applyText(text: Y.Text, value: string) {
  if (text.toString() === value) return;
  const old = text.toString();
  let start = 0;
  while (
    start < old.length &&
    start < value.length &&
    old[start] === value[start]
  )
    start++;
  let endOld = old.length,
    endNew = value.length;
  while (
    endOld > start &&
    endNew > start &&
    old[endOld - 1] === value[endNew - 1]
  ) {
    endOld--;
    endNew--;
  }
  text.doc?.transact(() => {
    if (endOld > start) text.delete(start, endOld - start);
    if (endNew > start) text.insert(start, value.slice(start, endNew));
  });
}

export async function pauseCollab() {
  for (const session of sessions.values()) session.provider.detach();
  transport?.disconnect();
  await Promise.all([...sessions.values()].map(session => storeHtmlState(session.persistence)));
}
