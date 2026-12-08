import { strFromU8, unzipSync } from "fflate";
import { api, type Note } from "./api";
import { OFFLINE_WORKSPACE, saveDisplayPreference } from "./offlineWorkspace";

export const OFFLINE_CACHE = "kanso-offline-v1";
export const OFFLINE_INDEX = "/__offline/index";
export type OfflinePack = {
  id: string; label: string; noteIds: string[]; selectedIds: string[]; notes: (Partial<Note> & {searchText?:string;attachmentTypes?:string[];aliases?:string[]})[]; searchIndexUrl?: string;
  urls: string[]; estimatedBytes: number; downloaded: number; total: number;
  status: "downloading" | "ready" | "paused" | "error"; updatedAt: string; error?: string;
};
type Manifest = Pick<OfflinePack, "id" | "label" | "noteIds" | "selectedIds" | "notes" | "urls" | "estimatedBytes">;
const controllers = new Map<string, AbortController>();
const downloads = new Map<string, Promise<OfflinePack>>();
let writeQueue = Promise.resolve();
const withPackLock = <T>(id: string, action: () => Promise<T>): Promise<T> => navigator.locks
  ? navigator.locks.request("kanso:offline:pack:" + id, action) : action();
const notify = () => {
  window.dispatchEvent(new Event("kanso:offline-change"));
  navigator.serviceWorker?.controller?.postMessage({ type: "kanso:offline-change" });
};
export async function listOfflinePacks(): Promise<OfflinePack[]> {
  if (!("caches" in window)) return [];
  const cache = await caches.open(OFFLINE_CACHE), response = await cache.match(OFFLINE_INDEX);
  const packs: OfflinePack[] = response ? await response.json() : [];
  return packs.map(pack => pack.status === "downloading" && !controllers.has(pack.id) ? { ...pack, status: "paused" } : pack);
}
async function updatePacks(change: (packs: OfflinePack[]) => OfflinePack[] | Promise<OfflinePack[]>) {
  const write = async () => {
    const cache = await caches.open(OFFLINE_CACHE), packs = await change(await listOfflinePacks());
    await cache.put(OFFLINE_INDEX, new Response(JSON.stringify(packs), { headers: { "Content-Type": "application/json" } }));
    notify();
  };
  writeQueue = writeQueue.catch(() => {}).then(() => navigator.locks
    ? navigator.locks.request(OFFLINE_INDEX, write) : write());
  await writeQueue;
}
const savePack = (pack: OfflinePack) => updatePacks(packs => [...packs.filter(item => item.id !== pack.id), pack]);
export function cancelOfflineDownload(id: string) { controllers.get(id)?.abort(); }
export async function downloadOffline(selection: { note_id?: string; notebook_id?: string; workspace?: string }): Promise<OfflinePack> {
  if (!("serviceWorker" in navigator) || !("caches" in window)) throw new Error("請用 HTTPS 或本機網址下載離線筆記");
  let registration = await navigator.serviceWorker.getRegistration();
  if (!registration) registration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  void navigator.storage?.persist?.();
  const params = new URLSearchParams(Object.fromEntries(Object.entries(selection).filter(([, value]) => value) as [string, string][]));
  const manifest = await api<Manifest>("/offline/manifest?" + params);
  if (selection.workspace === "1") {
    await saveDisplayPreference();
    manifest.urls.push(OFFLINE_WORKSPACE);
  }
  const existing = downloads.get(manifest.id);
  if (existing) return existing;
  const task = withPackLock(manifest.id, () => downloadPack(manifest));
  downloads.set(manifest.id, task);
  try { return await task; } finally { if (downloads.get(manifest.id) === task) downloads.delete(manifest.id); }
}
async function downloadPack(manifest: Manifest): Promise<OfflinePack> {
  const controller = new AbortController(); controllers.set(manifest.id, controller);
  const searchIndexUrl = "/__offline/search/" + encodeURIComponent(manifest.id);
  const pack: OfflinePack = { ...manifest, notes: manifest.notes.map(({searchText: _text,...note})=>note), searchIndexUrl, downloaded: 0, total: manifest.urls.length, status: "downloading", updatedAt: new Date().toISOString() };
  const cache = await caches.open(OFFLINE_CACHE), failures: string[] = [];
  try {
    await cache.put(searchIndexUrl,new Response(JSON.stringify(manifest.notes),{headers:{"Content-Type":"application/json"}}));
    await savePack(pack);
  } catch (reason) { controllers.delete(pack.id); throw reason; }
  const aliases = new Map<string, string[]>();
  let cursor = 0, lastUpdate = 0;
  try {
    const workers = await Promise.allSettled(Array.from({ length: 3 }, async () => {
      while (cursor < manifest.urls.length) {
        const address = manifest.urls[cursor++], url = new URL(address, location.origin);
        if (controller.signal.aborted) throw new DOMException("已暫停下載", "AbortError");
        try {
          const immutable = url.origin === location.origin && (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/attachments/"));
          const existing = immutable ? await cache.match(url.href) : undefined;
          if (!existing) {
            const response = await fetch(address === OFFLINE_WORKSPACE ? "/api/export/workspace" : url, { credentials: url.origin === location.origin ? "same-origin" : "omit",
              ...(url.origin === location.origin ? { headers: { "X-Kanso-Offline": "1" } } : { mode: "no-cors" as RequestMode }),
              cache: "reload", signal: controller.signal });
            if (!response.ok && response.type !== "opaque") throw new Error("下載失敗：" + response.status);
            if (url.origin === location.origin && /^\/api\/notes\/[^/]+$/.test(url.pathname) && !url.search) {
              const note: Note = await response.clone().json();
              const { content: _content, yjs_state: _state, ...summary } = note;
              const index = pack.notes.findIndex(item => item.id === note.id);
              if (index >= 0) pack.notes[index] = { ...pack.notes[index], ...summary };
            }
            if (address === OFFLINE_WORKSPACE) {
              const entries = unzipSync(new Uint8Array(await response.clone().arrayBuffer()), {
                filter: entry => entry.name === "workspace.json",
              });
              const workspace = JSON.parse(strFromU8(entries["workspace.json"])) as {
                aliases: { title: string; note_id: string }[];
              };
              for (const alias of workspace.aliases) {
                const names = aliases.get(alias.note_id) || [];
                if (!names.includes(alias.title)) names.push(alias.title);
                aliases.set(alias.note_id, names);
              }
            }
            await cache.put(url.href, response);
          }
          pack.downloaded++;
        } catch (reason) {
          if (controller.signal.aborted) throw reason;
          failures.push(address);
        }
        if (performance.now() - lastUpdate > 500) { lastUpdate = performance.now(); await savePack({ ...pack }); }
      }
    }));
    if (controller.signal.aborted) throw new DOMException("已暫停下載", "AbortError");
    const failedWorker = workers.find(result => result.status === "rejected");
    if (failedWorker?.status === "rejected") throw failedWorker.reason;
    if (aliases.size) {
      const withAliases = <T extends { id?: string }>(note: T) => ({ ...note, aliases: aliases.get(note.id || "") || [] });
      pack.notes = pack.notes.map(withAliases);
      await cache.put(searchIndexUrl, new Response(JSON.stringify(manifest.notes.map(withAliases)), {
        headers: { "Content-Type": "application/json" },
      }));
    }
    pack.status = failures.length ? "error" : "ready";
    pack.error = failures.length ? failures.length + " 個檔案未下載，重試後會補齊" : undefined;
  } catch (reason) {
    pack.status = controller.signal.aborted ? "paused" : "error";
    pack.error = controller.signal.aborted ? undefined : reason instanceof Error ? reason.message : String(reason);
  } finally {
    controllers.delete(pack.id); pack.updatedAt = new Date().toISOString(); await savePack({ ...pack });
  }
  return pack;
}
export async function removeOfflinePack(id: string) {
  cancelOfflineDownload(id);
  await downloads.get(id)?.catch(() => {});
  // Resource ownership and the pack list must change in the same queued operation.
  await withPackLock(id, () => updatePacks(async packs => {
    const pack = packs.find(item => item.id === id);
    if (!pack) return packs;
    const retained = new Set(packs.filter(item => item.id !== id).flatMap(item => item.urls.map(address => new URL(address, location.origin).href)));
    const cache = await caches.open(OFFLINE_CACHE);
    for (const address of pack.urls) if (!retained.has(new URL(address, location.origin).href)) await cache.delete(new URL(address, location.origin).href);
    if (pack.searchIndexUrl) await cache.delete(pack.searchIndexUrl);
    return packs.filter(item => item.id !== id);
  }));
}
export async function clearBrowsingCache() {
  const keys = await caches.keys();
  for (const key of keys) if (key.startsWith("kanso-app-")) await caches.delete(key);
  notify();
}
