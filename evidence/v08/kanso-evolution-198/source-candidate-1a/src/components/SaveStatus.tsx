import { useId, useRef } from "react";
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
    : (failed && sync !== "offline") || sync === "error" ? "sync-error"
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
