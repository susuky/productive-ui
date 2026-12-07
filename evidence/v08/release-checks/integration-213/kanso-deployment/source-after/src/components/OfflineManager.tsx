import { t as uiText, useLocale } from "../lib/i18n";
import { useEffect, useState } from "react";
import { Download, Pause, RefreshCw, Trash2 } from "lucide-react";
import { api, type Note, type Notebook } from "../lib/api";
import { cancelOfflineDownload, clearBrowsingCache, downloadOffline, listOfflinePacks, removeOfflinePack, type OfflinePack } from "../lib/offlineLibrary";
import "./search-workflows.css";
import "./OfflineManager.css";

const size = (bytes: number) => bytes >= 1024 ** 3 ? (bytes / 1024 ** 3).toFixed(1) + " GB" : (bytes / 1024 ** 2).toFixed(1) + " MB";
export default function OfflineManager({ notes, notebooks, active, onClose: _onClose }: { notes: Note[]; notebooks: Notebook[]; active?: Note | null; onClose: () => void }) {
  useLocale();
  const [packs, setPacks] = useState<OfflinePack[]>([]), [kind, setKind] = useState<"note" | "notebook" | "workspace">("note");
  const [noteId, setNoteId] = useState(active?.id || notes[0]?.id || ""), [notebookId, setNotebookId] = useState(active?.notebook_id || notebooks[0]?.id || "");
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), [usage, setUsage] = useState<StorageEstimate | null>(null);
  const [packsLoaded, setPacksLoaded] = useState(false);
  const [online, setOnline] = useState(navigator.onLine), [httpsUrl, setHttpsUrl] = useState("");
  const supported = window.isSecureContext && "serviceWorker" in navigator && "caches" in window;
  async function refresh() {
    try {
      const [nextPacks, nextUsage] = await Promise.all([
        listOfflinePacks(), navigator.storage?.estimate?.().catch(() => ({})) || {},
      ]);
      setPacks(nextPacks); setUsage(nextUsage); setPacksLoaded(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : String(reason)); }
  }
  useEffect(() => {
    if (supported) void refresh();
    else api<{httpsUrl:string}>("/offline/capabilities").then(value => setHttpsUrl(value.httpsUrl)).catch(() => {});
    const changed = () => { void refresh(); }, connected = () => setOnline(navigator.onLine);
    window.addEventListener("kanso:offline-change", changed); window.addEventListener("online", connected); window.addEventListener("offline", connected);
    return () => { window.removeEventListener("kanso:offline-change", changed); window.removeEventListener("online", connected); window.removeEventListener("offline", connected); };
  }, []);
  async function download(selection: Parameters<typeof downloadOffline>[0] = kind === "workspace" ? { workspace: "1" } : kind === "note" ? { note_id: noteId } : { notebook_id: notebookId }) {
    setBusy(true); setError("");
    try { const pack = await downloadOffline(selection); if (pack.error) setError(pack.error); }
    catch (reason) { setError(reason instanceof Error ? reason.message : String(reason)); }
    finally { setBusy(false); void refresh(); }
  }
  const availableNotes = [...new Map([...(active ? [active] : []), ...notes].map(note => [note.id, note])).values()];
  if (!supported) return <section className="offline-manager"><p>{uiText("開啟 HTTPS 工作區即可下載筆記到這台裝置。")}</p>{httpsUrl && <a className="primary-action" href={httpsUrl + (active ? "/?note=" + encodeURIComponent(active.id) : "/")}>{uiText("開啟 HTTPS 工作區")}</a>}</section>;
  return <section className="offline-manager">
    <div className={"offline-download-form" + (kind === "workspace" ? " workspace-download" : "")}>
      <select aria-label={uiText("離線下載範圍")} value={kind} onChange={event => setKind(event.target.value as "note" | "notebook" | "workspace")}><option value="note">{uiText("筆記")}</option><option value="notebook">{uiText("筆記本")}</option><option value="workspace">{uiText("完整工作區")}</option></select>
      {kind === "note" ? <select aria-label={uiText("下載的筆記")} value={noteId} onChange={event => setNoteId(event.target.value)}>{availableNotes.map(note => <option key={note.id} value={note.id}>{note.title || uiText("未命名")}</option>)}</select>
        : kind === "notebook" ? <select aria-label={uiText("下載的筆記本")} value={notebookId} onChange={event => setNotebookId(event.target.value)}>{notebooks.map(book => <option key={book.id} value={book.id}>{book.name}</option>)}</select> : null}
      <button className="primary-action" disabled={busy || !online || (kind !== "workspace" && !(kind === "note" ? noteId : notebookId))} onClick={() => void download()}><Download size={16} /><span>{uiText("下載")}</span></button>
    </div>
    <div className="offline-storage"><span aria-live="polite">{usage === null ? uiText("載入中…") : usage.usage === undefined ? uiText("無法讀取儲存空間用量") : <>{size(usage.usage)}{" " + uiText("已使用")}{usage.quota ? " / " + size(usage.quota) : ""}</>}</span>
      {usage?.quota && usage.usage !== undefined && <meter aria-label={uiText("裝置儲存空間用量")} value={usage.usage || 0} min={0} max={usage.quota} />}
      <button type="button" onClick={async () => { try { await clearBrowsingCache(); await refresh(); } catch (reason) { setError(String(reason)); } }}>{uiText("清除瀏覽快取")}</button>
    </div>
    {!online && <div role="status" className="offline-status">{uiText("離線中 · 已下載的筆記可繼續編輯")}</div>}
    {error && <div role="alert" className="search-error">{error}</div>}
    {packsLoaded && !packs.length && <p className="search-empty">{uiText("下載後，筆記與附件會保存在這台裝置")}</p>}
    <div className="offline-packs">{packs.map(pack => <article key={pack.id} className="offline-pack">
      <div><strong>{pack.label}</strong>
        <small>{pack.noteIds.length}{" " + uiText("篇 ·") + " "}{size(pack.estimatedBytes)} · {pack.status === "ready" ? uiText("已下載") : pack.status === "downloading" ? uiText("下載中 ") + pack.downloaded + "/" + pack.total : pack.status === "paused" ? uiText("已暫停") : uiText("下載未完成")}</small>
        {pack.status !== "ready" && <progress max={pack.total} value={pack.downloaded} aria-label={pack.label + uiText(" 下載進度")} />}
        {pack.error && <small role="status">{pack.error}</small>}
      </div>
      {pack.status === "downloading" ? <button onClick={() => cancelOfflineDownload(pack.id)} aria-label={uiText("暫停下載 ") + pack.label}><Pause size={16} /></button>
        : <><button disabled={!online || busy} onClick={() => void download(pack.id === "workspace:all" ? { workspace: "1" } : pack.id.startsWith("note:") ? { note_id: pack.id.slice(5) } : { notebook_id: pack.id.slice(9) })} aria-label={(pack.status === "ready" ? uiText("更新下載 ") : uiText("繼續下載 ")) + pack.label}><RefreshCw size={16} /></button>
          <button onClick={async () => { try { await removeOfflinePack(pack.id); await refresh(); } catch (reason) { setError(String(reason)); } }} aria-label={uiText("移除此裝置下載 ") + pack.label}><Trash2 size={16} /></button></>}
    </article>)}</div>
  </section>;
}
