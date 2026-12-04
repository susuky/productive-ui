import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronRight, FileText, Link2, X } from "lucide-react";
import { api, type Note } from "../lib/api";
import "./GraphRecommendations.css";

export type RecommendationEvidence = { source: string; target: string; concepts: string[] };
export type RecommendationLink = { label?: string; evidence?: RecommendationEvidence };
type Candidate = Note & { virtual?: boolean; course?: { sourceId?: string }; reason: string;
  evidence?: string; sourceEvidence?: string; relationType?: string; concepts?: string[]; semantic?: boolean };
export function RelationEvidence({ evidence, sourceLabel = "目前筆記", targetLabel = "相關內容" }: { evidence?: string | RecommendationEvidence; sourceLabel?: string; targetLabel?: string }) {
  let value: RecommendationEvidence | undefined;
  try { value = typeof evidence === "string" ? JSON.parse(evidence) : evidence; } catch { return null; }
  if (!value?.source || !value?.target) return null;
  return <details className="ks-recommendation-evidence"><summary>查看依據</summary>
    <blockquote><small>{sourceLabel}</small>{value.source}</blockquote>
    <blockquote><small>{targetLabel}</small>{value.target}</blockquote>
  </details>;
}
export default function GraphRecommendations({ noteId, sourceTitle, onConnect, onOpen, compact = false, onMore }: {
  noteId: string;
  sourceTitle?: string;
  onConnect: (source: string, target: string, type: string, detail?: RecommendationLink) => Promise<boolean>;
  onOpen: (note: Candidate) => void;
  compact?: boolean;
  onMore?: () => void;
}) {
  const [nodes, setNodes] = useState<Candidate[]>([]);
  const [expanded, setExpanded] = useState(!compact);
  const expandedRef = useRef(!compact);
  const detailsRef=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    if(!compact || !expanded)return;
    const close=()=>{expandedRef.current=false;setExpanded(false);};
    const pointer=(event:PointerEvent)=>{if(!detailsRef.current?.contains(event.target as Node))close();};
    const key=(event:KeyboardEvent)=>{if(event.key==="Escape")close();};
    document.addEventListener("pointerdown",pointer,true); document.addEventListener("keydown",key,true);
    return()=>{document.removeEventListener("pointerdown",pointer,true);document.removeEventListener("keydown",key,true);};
  },[compact,expanded]);
  const refreshPending = useRef(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [dismissed, setDismissed] = useState<Candidate | null>(null);
  const [retry, setRetry] = useState(0);
  const requestedId = useRef(noteId);
  const abortLoad = useRef<() => void>(() => {});
  useEffect(() => {
    if (requestedId.current !== noteId) { requestedId.current = noteId; setNodes([]); setDismissed(null); setError(""); setLoadError(""); }
    const request = new AbortController();
    setLoading(true);
    setLoadError("");
    const timer = setTimeout(() => {
    api<{ nodes: Candidate[] }>("/graph/suggestions?note=" + encodeURIComponent(noteId), { signal: request.signal })
      .then((value) => { if (!request.signal.aborted) setNodes(value.nodes); })
      .catch(() => { if (!request.signal.aborted) { setNodes([]); setLoadError("相關內容暫時無法載入"); } })
      .finally(() => { if (!request.signal.aborted) setLoading(false); });
    }, compact && !expanded ? 450 : 0);
    abortLoad.current = () => { clearTimeout(timer); request.abort(); };
    return () => { clearTimeout(timer); request.abort(); };
  }, [noteId, retry, compact]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const changed = () => {
      clearTimeout(timer);
      abortLoad.current(); setLoading(true); setNodes([]);
      if (compact && !expandedRef.current) {
        refreshPending.current = true;
        return;
      }
      refreshPending.current = false;
      timer = setTimeout(() => setRetry((value) => value + 1), 350);
    };
    const noteChanged = (event: Event) => {
      const note = (event as CustomEvent).detail;
      if (note?.id === noteId || note?.graphChanged) changed();
    };
    window.addEventListener("kanso:graph", changed);
    window.addEventListener("kanso:refresh", changed);
    window.addEventListener("kanso:note", noteChanged);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("kanso:graph", changed);
      window.removeEventListener("kanso:refresh", changed);
      window.removeEventListener("kanso:note", noteChanged);
    };
  }, [noteId, compact]);
  async function dismiss(node: Candidate, undo = false) {
    setBusy(node.id); setError("");
    try {
      await api("/graph/suggestions/dismiss", { method: undo ? "DELETE" : "POST", body: JSON.stringify({ source: noteId, target: node.id }) });
      if (requestedId.current !== noteId) return;
      setDismissed(undo ? null : node);
      if (undo) setRetry(value => value + 1);
      else setNodes(old => old.filter(item => item.id !== node.id));
    } catch (cause: any) { setError(cause.message || "未能更新，請重試"); }
    finally { setBusy(""); }
  }
  const visibleNodes = loading || loadError ? [] : nodes;
  if (!compact && !loading && !loadError && !nodes.length && !dismissed) return null;
  return <details ref={detailsRef} className="ks-graph-recommendations" open={expanded} onToggle={event => {
    const open = event.currentTarget.open;
    expandedRef.current = open; setExpanded(open);
    if (open && refreshPending.current) {
      refreshPending.current = false;
      abortLoad.current();
      setLoading(true); setNodes([]); setLoadError(""); setRetry(value => value + 1);
    }
  }}>
    <summary><Link2 size={14} aria-hidden="true"/><span>{compact ? "相關教材與筆記" : "可能相關"}</span>{visibleNodes.length > 0 && <span className="connection-count">{visibleNodes.length}</span>}{compact && !expanded && visibleNodes[0] && <span className="connection-preview">{visibleNodes[0].title}</span>}<ChevronRight className="connection-chevron" size={14} aria-hidden="true"/></summary>
    <div className="ks-recommendation-items">
    {loading && !nodes.length && <p className="ks-recommendation-status" role="status">載入中…</p>}
    {loadError && <div className="inline-error" role="alert"><span>{loadError}</span><button type="button" onClick={() => {setLoading(true); setRetry(value => value + 1);}}>重試</button></div>}
    {compact && !loading && !loadError && !nodes.length && !dismissed && <p className="ks-recommendation-status">尚無相關內容</p>}
    {error && <p className="inline-error" role="alert">{error}</p>}
    {dismissed && <div className="ks-suggestion-undo" role="status"><span>已排除「{dismissed.title}」</span><button type="button" disabled={Boolean(busy)} onClick={() => void dismiss(dismissed, true)}>復原</button></div>}
    {(compact ? visibleNodes.slice(0, 3) : visibleNodes).map((node) => <div key={node.id} className="ks-recommendation">
      <div className="ks-neighbor-row">
        <button type="button" className="ks-neighbor-note" onClick={() => onOpen(node)}>
          {node.course || node.virtual ? <BookOpen size={16} aria-hidden="true"/> : <FileText size={16} aria-hidden="true"/>}<span><strong>{node.title}</strong><small>{node.semantic ? (node.evidence || "語義相關") : (node.concepts?.length ? "共同概念：" : "共同詞彙：") + node.reason}</small></span>
        </button>
        <button type="button" aria-label={"連結「" + node.title + "」"} title="建立關係" disabled={Boolean(busy)}
          onClick={async () => {
            setBusy(node.id); setError("");
            try {
              const detail = { label: node.semantic ? "語義關聯" : (node.concepts?.length ? "概念：" : "相關：") + node.reason,
                evidence: { source: node.sourceEvidence || "", target: node.evidence || "", concepts: node.concepts || [] } };
              if (await onConnect(noteId, node.id, node.relationType || "related", detail)) setNodes((old) => old.filter((item) => item.id !== node.id));
            } catch (cause: any) { setError(cause.message || "關係未儲存，請重試"); }
            finally { setBusy(""); }
          }}><Link2 size={15} /><span className="recommendation-connect-label">連結</span></button>
        <button type="button" aria-label={"排除「" + node.title + "」"} title="排除此建議" disabled={Boolean(busy)} onClick={() => void dismiss(node)}><X size={14} /></button>
      </div>
      <RelationEvidence evidence={{ source: node.sourceEvidence || "", target: node.evidence || "", concepts: node.concepts || [] }} sourceLabel={sourceTitle || "目前筆記"} targetLabel={node.title} />
    </div>)}
    {compact && onMore && <button type="button" className="connection-show-all" onClick={onMore}>查看全部關聯</button>}
    </div>
  </details>;
}
