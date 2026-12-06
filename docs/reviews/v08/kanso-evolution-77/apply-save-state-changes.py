from pathlib import Path
import json
P=Path('/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-77/candidate/src')
p=P/'lib/collab.ts';s=p.read_text()
def rep(old,new):
 global s
 assert s.count(old)==1,(s.count(old),old[:100])
 s=s.replace(old,new,1)
rep('  readonly initialized: boolean;', '  readonly initialized: boolean;\n  readonly localPersistence: LocalPersistenceState;\n  readonly pendingSync: boolean;')
rep('export type SyncState =', 'export type LocalPersistenceState = "saving" | "saved" | "error";\nexport type SyncState =')
rep('  if (!navigator.onLine) return "offline";\n  const active', '  const active')
rep('  if (pendingEdits.size) return "draft";', '  if (!navigator.onLine) return "offline";\n  if (pendingEdits.size) return "draft";')
rep('export function getDocumentConflictNote() {', '''function localPersistenceState(): LocalPersistenceState {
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
export function getDocumentConflictNote() {''')
rep('  let pendingWrite = Promise.resolve();', '''  let pendingWrite = Promise.resolve();
  let localPersistence: LocalPersistenceState = "saving", persistenceRevision = 0;
  const localSaved = (revision: number) => {
    if (revision !== persistenceRevision || localPersistence === "error") return;
    localPersistence = "saved"; notifySync();
  };
  const localFailed = () => { localPersistence = "error"; notifySync(); };''')
rep('''  doc.on("update", (_update, origin) => {
    if (origin === provider || origin === persistence) return;
    localRevision++;
    try {
      const edits = documentEdits.snapshot();
      pendingWrite = flushLocalUpdates(persistence).then(() =>
        pendingIndex.write({ id, documentEdits: edits })).then(entry => {
        localEntry = { ...entry, prefix: pendingIndex.legacy.prefix };
        setPendingEdit(indexError);
      }).catch(() => { setPendingEdit(indexError, "error"); });
    } catch { setPendingEdit(indexError, "error"); }
  });''', '''  doc.on("update", (_update, origin) => {
    if (origin === persistence) return;
    const revision = ++persistenceRevision;
    if (localPersistence !== "error") localPersistence = "saving";
    notifySync();
    if (origin === provider) {
      void flushLocalUpdates(persistence).then(() => localSaved(revision)).catch(localFailed);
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
  });''')
rep('''    persistenceReady = true;
    const local = localNote(id);''','''    persistenceReady = true;
    const initialRevision = persistenceRevision;
    await flushLocalUpdates(persistence);
    localSaved(initialRevision);
    const local = localNote(id);''')
rep('''    get initialized() {
      return initialized;
    },''','''    get initialized() {
      return initialized;
    },
    get localPersistence() { return localPersistence; },
    get pendingSync() { return !!localEntry || pendingEntries.length > 0 || provider.hasUnsyncedChanges; },''')
p.write_text(s)

p=P/'components/SaveStatus.tsx'
p.write_text('''import { useId, useRef } from "react";
import { Check, CloudOff, CloudUpload, LoaderCircle, CircleAlert, RefreshCw } from "lucide-react";
import { getDocumentConflictNote, retrySync, useSyncState, useLocalPersistenceState, useHasPendingSync } from "../lib/collab";
import { useAnchoredPopover } from "../lib/useAnchoredPopover";
import "./SaveStatus.css";

export default function SaveStatus({ pending = false, failed = false, localPending = false, localFailed = false, onRetry }: {
  pending?: boolean;
  failed?: boolean;
  localPending?: boolean;
  localFailed?: boolean;
  onRetry?: () => void;
}) {
  const sync = useSyncState(), local = useLocalPersistenceState(), hasPendingSync = useHasPendingSync();
  const waiting = pending || hasPendingSync;
  const state = localFailed || local === "error" ? "local-error"
    : localPending || local === "saving" ? "local-saving"
    : sync === "conflict" ? "conflict"
    : failed || sync === "error" ? "sync-error"
    : sync === "saved" && !waiting ? "saved" : "local-saved";
  const label = state === "local-error" ? "本機尚未儲存" : state === "local-saving" ? "正在存到本機…"
    : state === "conflict" ? "已存本機・有修改衝突" : state === "sync-error" ? "已存本機・同步失敗"
    : state === "saved" ? "已同步" : waiting ? "已存本機・待同步" : "已存本機";
  const compactLabel = state === "local-error" ? "未存本機" : state === "local-saving" ? "儲存中" : state === "saved" ? "已同步" : "已存本機";
  const detail = state === "local-error" ? "這次修改尚未完成本機儲存，請保留此分頁並重試。"
    : state === "local-saving" ? "正在把目前的修改寫入這台裝置。"
    : state === "conflict" ? "修改已保留在這台裝置。開啟筆記，選擇要同步的修改。"
    : state === "sync-error" ? "修改已保留在這台裝置，同步尚未完成。"
    : state === "saved" ? "目前的修改已保存在這台裝置，也已完成同步。"
    : waiting ? (sync === "offline" ? "修改已保留在這台裝置，重新連線後會自動同步。" : "修改已保留在這台裝置，正在等待同步。")
    : "目前的內容已保存在這台裝置，可以離線繼續閱讀。";
  const Icon = state === "saved" ? Check : state === "local-saved" ? (sync === "offline" ? CloudOff : CloudUpload)
    : state === "local-saving" ? LoaderCircle : CircleAlert;
  const id = useId(), trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const popover = useAnchoredPopover(trigger, panel, 270);
  return <div className={"save-status is-" + state} data-state={state} data-local-state={localFailed ? "error" : localPending ? "saving" : local} data-sync-state={sync}>
    <span role="status" aria-live="polite" aria-label={label}>
      <button type="button" ref={trigger} className="save-status-trigger" aria-label={label} title={label} popoverTarget={id}>
        <Icon size={14} aria-hidden="true" /><span className="save-status-label">{label}</span><span className="save-status-compact" aria-hidden="true">{compactLabel}</span>
      </button>
    </span>
    <div id={id} ref={panel} popover="auto" className="save-status-detail" onToggle={popover.onToggle}>
      <strong>{label}</strong><p>{detail}</p>
      {state === "conflict" && <a href={"/?note=" + encodeURIComponent(getDocumentConflictNote() || "")}>開啟有衝突的筆記</a>}
      {(state === "local-error" || state === "sync-error" || sync === "connecting") && <button type="button" onClick={() => { onRetry?.(); retrySync(); }}>
        <RefreshCw size={14} aria-hidden="true" />重試儲存
      </button>}
    </div>
  </div>;
}
''')
p=P/'App.tsx';s=p.read_text().replace('Math.max(360, listWidth)', 'Math.max(320, listWidth)')
s=s.replace('const excerpt = listExcerpt(n, n.match_excerpt);','const excerpt = listExcerpt(n, n.match_excerpt);\n              const matchAt = query.trim() ? excerpt.toLocaleLowerCase().indexOf(query.trim().toLocaleLowerCase()) : -1;')
s=s.replace('{excerpt && excerpt !== n.title && <p>{excerpt}</p>}','{excerpt && excerpt !== n.title && <p>{matchAt < 0 ? excerpt : <>{excerpt.slice(0, matchAt)}<mark>{excerpt.slice(matchAt, matchAt + query.trim().length)}</mark>{excerpt.slice(matchAt + query.trim().length)}</>}</p>}')
p.write_text(s)
print(json.dumps({'changed':['lib/collab.ts','components/SaveStatus.tsx','App.tsx']}))
