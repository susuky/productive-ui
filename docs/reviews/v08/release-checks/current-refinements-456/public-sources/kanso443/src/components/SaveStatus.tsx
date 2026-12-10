import { t as uiText, useLocale } from "../lib/i18n";
import { useId, useRef } from "react";
import { Check, CloudOff, CloudUpload, LoaderCircle, CircleAlert, RefreshCw } from "lucide-react";
import { getDocumentConflictNote, retrySync, useSyncState, useLocalPersistenceState, useHasPendingSync } from "../lib/collab";
import { useAnchoredPopover } from "../lib/useAnchoredPopover";
import "./SaveStatus.css";

export default function SaveStatus({ pending = false, failed = false, localPending = false, localFailed = false, onRetry, indicator = false, statusId }: {
  pending?: boolean;
  failed?: boolean;
  localPending?: boolean;
  localFailed?: boolean;
  onRetry?: () => void;
  indicator?: boolean;
  statusId?: string;
}) {
  useLocale();
  const sync = useSyncState(), local = useLocalPersistenceState(), hasPendingSync = useHasPendingSync();
  const waiting = pending || hasPendingSync;
  const state = localFailed || local === "error" ? "local-error"
    : localPending || local === "saving" ? "local-saving"
    : sync === "conflict" ? "conflict"
    : (failed && sync !== "offline") || sync === "error" ? "sync-error"
    : sync === "saved" && !waiting ? "saved" : "local-saved";
  const label = state === "local-error" ? uiText("本機尚未儲存") : state === "local-saving" ? uiText("正在存到本機…")
    : state === "conflict" ? uiText("已存本機・有修改衝突") : state === "sync-error" ? uiText("已存本機・同步失敗")
    : state === "saved" ? uiText("已同步") : waiting ? uiText("已存本機・待同步") : uiText("已存本機");
  const compactLabel = state === "local-error" ? uiText("未存本機") : state === "local-saving" ? uiText("儲存中") : state === "saved" ? uiText("已同步") : uiText("已存本機");
  const detail = state === "local-error" ? uiText("這次修改尚未完成本機儲存，請保留此分頁並重試。")
    : state === "local-saving" ? uiText("正在把目前的修改寫入這台裝置。")
    : state === "conflict" ? uiText("修改已保留在這台裝置。開啟筆記，選擇要同步的修改。")
    : state === "sync-error" ? uiText("修改已保留在這台裝置，同步尚未完成。")
    : state === "saved" ? uiText("目前的修改已保存在這台裝置，也已完成同步。")
    : waiting ? (sync === "offline" ? uiText("修改已保留在這台裝置，重新連線後會自動同步。") : uiText("修改已保留在這台裝置，正在等待同步。"))
    : uiText("目前的內容已保存在這台裝置，可以離線繼續閱讀。");
  // Replacing an adjacent DOM child ends Chrome's native typing transaction.
  // Keep icon nodes mounted while status changes; only visibility changes.
  const icon = <>
    <Check size={14} aria-hidden="true" style={{ display: state === "saved" ? undefined : "none" }}/>
    <CloudOff size={14} aria-hidden="true" style={{ display: state === "local-saved" && sync === "offline" ? undefined : "none" }}/>
    <CloudUpload size={14} aria-hidden="true" style={{ display: state === "local-saved" && sync !== "offline" ? undefined : "none" }}/>
    <LoaderCircle size={14} aria-hidden="true" style={{ display: state === "local-saving" ? undefined : "none" }}/>
    <CircleAlert size={14} aria-hidden="true" style={{ display: !["saved", "local-saved", "local-saving"].includes(state) ? undefined : "none" }}/>
  </>;
  const id = useId(), trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const popover = useAnchoredPopover(trigger, panel, 270);
  if (indicator) return <span id={statusId} className={"save-status-indicator is-" + state} data-state={state} data-local-state={localFailed ? "error" : localPending ? "saving" : local} data-sync-state={sync} role="status" aria-live="polite" aria-label={label} title={label}>{icon}<span>{compactLabel}</span></span>;
  return <div className={"save-status is-" + state} data-state={state} data-local-state={localFailed ? "error" : localPending ? "saving" : local} data-sync-state={sync}>
    <span role="status" aria-live="polite" aria-label={label}>
      <button type="button" ref={trigger} className="save-status-trigger" aria-label={label} title={label} popoverTarget={id}>
        {icon}<span className="save-status-label">{label}</span><span className="save-status-compact" aria-hidden="true">{compactLabel}</span>
      </button>
    </span>
    <div id={id} ref={panel} popover="auto" className="save-status-detail" onToggle={popover.onToggle}>
      <strong>{label}</strong><p>{detail}</p>
      {state === "conflict" && <a href={"/?note=" + encodeURIComponent(getDocumentConflictNote() || "")}>{uiText("開啟有衝突的筆記")}</a>}
      {(state === "local-error" || state === "sync-error" || sync === "connecting") && <button type="button" onClick={() => { onRetry?.(); retrySync(); }}>
        <RefreshCw size={14} aria-hidden="true" />{uiText("重試儲存")}</button>}
    </div>
  </div>;
}
