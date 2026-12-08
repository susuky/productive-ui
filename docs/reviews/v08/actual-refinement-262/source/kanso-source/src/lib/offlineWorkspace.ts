import { unzipSync, zipSync, strFromU8, strToU8 } from "fflate";
import * as Y from "yjs";
import { api, type Note, type Notebook } from "./api";
import { getCollab } from "./collab";
import { localNotes } from "./localNotes";
import { appendLocalCaptureFiles } from "./localCapture";
import { readDurableDrafts } from "./durableDraftStore";
import { restoreHtmlDraft } from "./htmlDraft";
import { readTasks } from "./taskSync";
import { readCaptureDrafts, restoreCaptureDrafts, type CaptureDraftBackup } from "./captureDraft";

export const OFFLINE_WORKSPACE = "/__offline/workspace.zip";
const CACHE = "kanso-offline-v1", INDEX = "/__offline/index";
type Archive = { format: string; version: number; exported_at: string; sourceOrigins: string[];
  notes: Note[]; notebooks: any[]; links: any[]; aliases: { title: string; note_id: string }[];
  settings: Record<string, any>; attachments: any[]; htmlAssets: any[];
  personalTasks: { tasks: any[]; completions: any[] }; [key: string]: any };
let savedName: string | undefined;
export async function saveDisplayPreference() {
  const displayName = localStorage.getItem("kanso-name") || "使用者";
  if (savedName === displayName) return;
  await api("/settings", { method: "PATCH", body: JSON.stringify({ displayName }) });
  savedName = displayName;
  window.dispatchEvent(new Event("kanso:portable-preference"));
}

async function fullPack(cache: Cache) {
  const index = await cache.match(INDEX);
  const packs = index ? await index.json() : [];
  return packs.find((pack: any) => pack.status === "ready" && pack.urls?.includes(OFFLINE_WORKSPACE));
}
let refreshing: Promise<void> | undefined;
async function refreshWorkspaceArchive() {
  if (!navigator.onLine || !("caches" in window)) return;
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const cache = await caches.open(CACHE);
    if (!await fullPack(cache)) return;
    const response = await fetch("/api/export/workspace", { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error("離線備份尚未更新；請重新下載完整工作區。");
    await cache.put(OFFLINE_WORKSPACE, response);
  })().finally(() => { refreshing = undefined; });
  return refreshing;
}
// Keep the existing full-workspace download current as normal saves, relations,
// preferences and tasks arrive. Creating the initial cache belongs to the
// existing "download full workspace" action, which also caches the native ZIP.
export function maintainOfflineWorkspace() {
  let timer: ReturnType<typeof setTimeout> | undefined, closed = false;
  const schedule = () => {
    clearTimeout(timer);
    if (!navigator.onLine) return;
    timer = setTimeout(() => {
      if (!closed) void refreshWorkspaceArchive().catch(() => {
        window.dispatchEvent(new Event("kanso:offline-change"));
      });
    }, 1800);
  };
  const events = ["online", "kanso:note", "kanso:graph", "kanso:tasks", "kanso:agent",
    "kanso:course-learning", "kanso:refresh", "kanso:portable-preference"];
  for (const event of events) window.addEventListener(event, schedule);
  schedule();
  return () => { closed = true; clearTimeout(timer); for (const event of events) window.removeEventListener(event, schedule); };
}
const encode = (bytes: Uint8Array) => {
  let value = "";
  for (let index = 0; index < bytes.length; index += 8192)
    value += String.fromCharCode(...bytes.subarray(index, index + 8192));
  return btoa(value);
};
const equalBytes = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((byte, index) => byte === b[index]);
async function project(note: Note, doc: Y.Doc) {
  const content = note.content || {};
  if (note.kind === "document") {
    const { offlineDocumentBlocks } = await import("../components/BlockEditor");
    const conflicts = doc.getMap("documentConflicts");
    return { ...content, blocks: offlineDocumentBlocks(doc.getXmlFragment("document")),
      ...(conflicts.size || content.documentConflicts ? { documentConflicts: [...conflicts.values()] } : {}) };
  }
  if (note.kind === "markdown") return { ...content, markdown: doc.getText("markdown").toString() };
  if (note.kind === "canvas") return { ...content, elements: [...doc.getMap("canvasElements").values()],
    files: doc.getMap("canvasFiles").toJSON(), appState: doc.getMap("canvasMeta").toJSON() };
  if (note.kind === "database") return { ...content,
    properties: doc.getArray("databaseProperties").toJSON(),
    rows: Object.values(doc.getMap("databaseRows").toJSON()),
    ...(doc.getArray("databaseViews").length || content.views
      ? { views: doc.getArray("databaseViews").length ? doc.getArray("databaseViews").toJSON() : content.views } : {}),
    ...(doc.getMap("databaseMeta").size || content.viewSettings
      ? { viewSettings: { ...content.viewSettings, ...doc.getMap("databaseMeta").toJSON() } } : {}) };
  const files: Record<string, any> = {};
  doc.getMap("htmlFiles").forEach((value, path) => { files[path] = value instanceof Y.Text ? value.toString() : value; });
  return { ...content, files, entry: doc.getMap("htmlMeta").get("entry") || "index.html" };
}
function applyTaskDrafts(manifest: Archive) {
  const current = readTasks();
  if (!current.pending) return;
  const previous = new Map((manifest.personalTasks?.tasks || []).map(task => [task.id, task]));
  const now = new Date().toISOString();
  manifest.personalTasks = {
    tasks: current.tasks.map(task => ({
      ...previous.get(task.id), id: task.id, title: task.title,
      due_at: task.dueAt || "", reminder_at: task.reminderAt || "", repeat_rule: task.repeat || "",
      time_zone: task.timeZone || "", repeat_day: task.repeatDay ?? null, note_id: task.noteId || null,
      source_json: task.source ? JSON.stringify(task.source) : null,
      completed_at: task.completedAt || "", last_completed_at: task.lastCompletedAt || "",
      reminder_dismissed_at: task.reminderDismissedAt || "",
      created_at: previous.get(task.id)?.created_at || now, updated_at: now,
    })),
    completions: current.history.map(item => ({
      id: item.id, task_id: item.taskId, title: item.title, due_at: item.dueAt, completed_at: item.completedAt,
    })),
  };
}
export async function downloadOfflineWorkspace() {
  const cache = await caches.open(CACHE);
  const pack = await fullPack(cache), response = await cache.match(OFFLINE_WORKSPACE);
  if (!pack || !response) throw new Error("請連線並下載完整工作區，之後就能離線匯出 ZIP。");
  const entries = unzipSync(new Uint8Array(await response.arrayBuffer()));
  const manifest: Archive = JSON.parse(strFromU8(entries["workspace.json"]));
  if (manifest.format !== "kanso-workspace") throw new Error("請重新下載完整工作區後再匯出。");
  const previous = structuredClone(manifest);
  const drafts = new Map<string, Partial<Note>>(JSON.parse(localStorage.getItem("kanso-unsaved-metadata") || "[]"));
  const pending = await readDurableDrafts<{ id: string }>("kanso:draft:collab-pending:");
  const changedAt = new Map<string, number>();
  for (const entry of pending) changedAt.set(entry.data.id, Math.max(entry.at, changedAt.get(entry.data.id) || 0));
  const locals = localNotes();
  for (const local of locals) {
    if (manifest.notes.some(note => note.id === local.id)) continue;
    const { attachToParent: _attach, graphLink: _link, localAttachments: _files, ...note } = local;
    manifest.notes.push(note);
    if (local.graphLink && !manifest.links.some(link => link.id === local.graphLink!.id))
      manifest.links.push({ id: local.graphLink.id, source: local.graphLink.source, target: local.id,
        type: local.graphLink.type, label: "", source_block: null, target_block: null, created_at: local.created_at });
  }
  for (const note of manifest.notes) {
    const originalTitle = note.title, patch = drafts.get(note.id);
    if (patch) Object.assign(note, patch);
    if (note.title !== originalTitle && !manifest.aliases.some(alias => alias.note_id === note.id && alias.title === originalTitle))
      manifest.aliases.push({ note_id: note.id, title: originalTitle });
    if (note.title !== originalTitle && !manifest.aliases.some(alias => alias.note_id === note.id && alias.title === note.title))
      manifest.aliases.push({ note_id: note.id, title: note.title });
    const path = "documents/" + note.id + ".bin", original = entries[path];
    if (original || locals.some(local => local.id === note.id)) {
      const session = getCollab(note.id, original ? encode(original) : undefined);
      await session.ready;
      // A detached Y.Doc lets serialization combine the persisted native base
      // and the current editor without changing its history or save state.
      const doc = new Y.Doc(), base = new Y.Doc();
      try {
        if (original) { Y.applyUpdate(base, original); Y.applyUpdate(doc, original); }
        Y.applyUpdate(doc, Y.encodeStateAsUpdate(session.doc));
        if (note.kind === "html") restoreHtmlDraft(note.id, doc);
        const current = Y.encodeStateAsUpdate(doc);
        if (!original || !equalBytes(current, Y.encodeStateAsUpdate(base))) {
          note.content = await project(note, doc);
          const { contentPreview } = await import("./offlineArchive.mjs");
          note.excerpt = contentPreview(note.kind, note.content);
          note.updated_at = new Date(Math.max(changedAt.get(note.id) || 0, Date.parse(note.updated_at))).toISOString();
          note.list_updated_at = note.updated_at;
          entries[path] = new Uint8Array(current);
        }
      } finally { doc.destroy(); base.destroy(); }
    }
    if (patch && !changedAt.has(note.id)) { note.updated_at = patch.updated_at || note.updated_at; note.list_updated_at = note.updated_at; }
  }
  await appendLocalCaptureFiles(entries, manifest);
  const attachmentIds = new Set(manifest.attachments.map(file => file.id));
  for (const note of manifest.notes) for (const match of JSON.stringify(note.content).matchAll(/\/attachments\/([^/?#\s"'<>]+)\//g))
    if (!attachmentIds.has(match[1])) throw new Error("新增的附件尚未完成離線下載；請連線並重新下載完整工作區。");
  manifest.settings = { ...manifest.settings, displayName: localStorage.getItem("kanso-name") || manifest.settings.displayName || "使用者" };
  applyTaskDrafts(manifest);
  manifest.exported_at = new Date().toISOString();
  manifest.sourceOrigins = [...new Set([...manifest.sourceOrigins, location.origin])];
  const { writeNativeNoteFiles } = await import("./offlineArchive.mjs");
  writeNativeNoteFiles(entries, manifest, previous);
  appendCaptureDrafts(entries, manifest, await readCaptureDrafts());
  downloadArchive(entries, manifest);
  return { notes: manifest.notes.length, cachedAt: previous.exported_at, exportedAt: manifest.exported_at };
}

function appendCaptureDrafts(entries: Record<string, Uint8Array>, manifest: Archive, drafts: CaptureDraftBackup[]) {
  manifest.captureDrafts = drafts.map(({ files, ...entry }) => ({
    ...entry,
    files: files.map(({ bytes, ...file }, index) => {
      const path = "capture-drafts/" + entry.key + "/" + index;
      entries[path] = new Uint8Array(bytes);
      return { ...file, path };
    }),
  }));
}

function downloadArchive(entries: Record<string, Uint8Array>, manifest: Archive) {
  entries["workspace.json"] = strToU8(JSON.stringify(manifest, null, 2));
  const zip = zipSync(entries), blob = new Blob([new Uint8Array(zip).buffer], { type: "application/zip" });
  const url = URL.createObjectURL(blob), link = document.createElement("a");
  link.href = url; link.download = "kanso-workspace-" + manifest.exported_at.slice(0, 10) + ".zip";
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function downloadWorkspaceWithCaptureDrafts(url: string, drafts: CaptureDraftBackup[], signal?: AbortSignal) {
  const response = await fetch(url, { credentials: "same-origin", signal });
  if (!response.ok) throw new Error("備份下載失敗，請重試。");
  const entries = unzipSync(new Uint8Array(await response.arrayBuffer()));
  const manifest: Archive = JSON.parse(strFromU8(entries["workspace.json"]));
  appendCaptureDrafts(entries, manifest, drafts);
  downloadArchive(entries, manifest);
}

export async function restoreWorkspaceCaptureDrafts(files: File[], previousNotebooks: Set<string>) {
  let restored = 0, restoredFiles = 0;
  const available = await api<Notebook[]>("/notebooks");
  const assigned = new Set<string>();
  for (const file of files) {
    if (!/\.zip$/i.test(file.name)) continue;
    const entries = unzipSync(new Uint8Array(await file.arrayBuffer()));
    if (!entries["workspace.json"]) continue;
    const manifest = JSON.parse(strFromU8(entries["workspace.json"])) as Archive;
    if (manifest.format !== "kanso-workspace" || !manifest.captureDrafts?.length) continue;
    const destinations = new Map<string, string>([["inbox", "inbox"]]);
    const destination = (id: string): string => {
      if (!id || destinations.has(id)) return destinations.get(id) || "inbox";
      const source = manifest.notebooks.find(book => book.id === id);
      if (!source) return id;
      const parent = source.parent_id ? destination(source.parent_id) : null;
      const target = available.find(book => book.id === id && !previousNotebooks.has(id))
        || available.find(book => !previousNotebooks.has(book.id) && !assigned.has(book.id)
          && book.name === source.name && (book.parent_id || null) === parent);
      const mapped = target?.id || id;
      destinations.set(id, mapped); assigned.add(mapped);
      return mapped;
    };
    const drafts: CaptureDraftBackup[] = manifest.captureDrafts.map((entry: any) => ({
      key: entry.key, prefix: entry.prefix, at: entry.at,
      data: { ...entry.data, notebookId: destination(entry.data.notebookId) },
      files: (entry.files || []).map(({ path, ...attachment }: any) => ({
        ...attachment, bytes: new Uint8Array(entries[path]).buffer,
      })),
    }));
    await restoreCaptureDrafts(drafts);
    restored += drafts.length;
    restoredFiles += drafts.reduce((count, draft) => count + draft.files.length, 0);
  }
  return { drafts: restored, files: restoredFiles };
}
