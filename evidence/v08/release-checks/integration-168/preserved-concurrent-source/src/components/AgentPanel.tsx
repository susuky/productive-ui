import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock3,
  ChevronRight,
  Link2,
  Loader2,
  Maximize2,
  Minimize2,
  Paperclip,
  Plus,
  Send,
  Settings2,
  Square,
  Trash2,
  Copy,
  Pencil,
  RotateCcw,
  FilePlus2,
  FileText,
  Search,
  X,
} from "lucide-react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { agentMarkdownForDisplay, remarkAgentMarkdown } from "../lib/agentMarkdown";
import "./AgentPanel.css";
import { AgentA2ui } from "./AgentA2ui";
import { AgentEditPreview } from "./AgentEditPreview";
import { AgentPermission } from "./AgentPermission";
import { AgentModelPicker } from "./AgentModelPicker";
import { copyText } from "../lib/copyText";
import { internalNoteLink } from "../lib/internalNoteLinks";
import { agentNoteLink } from "../lib/agentNoteLinks";
import { agentReplyMarkdown } from "../lib/agentReply";
import type { Note } from "../lib/api";
type Event = { type: string; [key: string]: any };
type Message = { id: string; role: string; content: string; events: Event[] };
type Thread = {
  id: string;
  title: string;
  updated_at: string;
  running?: boolean;
};
type View =
  | "chat"
  | "history"
  | "settings"
  | "courses"
  | "memory"
  | "skills"
  | "connections";
type Settings = {
  provider: string;
  configured: Record<string, boolean>;
  [key: string]: any;
};
const ACTIVE_THREAD = "kanso:agent:thread";
const EFFORTS = [["auto", "自動"], ["low", "低"], ["medium", "中"], ["high", "高"], ["xhigh", "極高"]] as const;
const EFFORT_KEY = "kanso:agent:reasoning";
type AgyChoice = { value: string; name: string };
type AgyOptions = {
  state: string; authMethod?: string; version?: string; error?: string; url?: string;
  models?: AgyChoice[]; model?: string; efforts?: AgyChoice[]; effort?: string;
};
const effortLabels: Record<string, string> = { low: "低", medium: "中", high: "高", xhigh: "極高", extra: "極高", max: "最大", minimal: "最小", none: "無" };
const providerLabels: Record<string, string> = { auto: "自動", gemini: "Gemini", openai: "OpenAI", codex: "Codex", antigravity: "Antigravity" };
function draftFor(id: string) {
  try {
    return JSON.parse(
      sessionStorage.getItem(`kanso:agent:draft:${id || "new"}`) || "{}",
    );
  } catch {
    return {};
  }
}
export interface AgentPanelProps {
  currentNote?: (Pick<Note, "id" | "title" | "notebook_id"> & Partial<Pick<Note, "kind" | "source">>) | null;
  onOpenNote: (id: string) => void;
  onClose?: () => void;
  standalone?: boolean;
  onToggleStandalone?: () => void;
  initialSelection?: string;
}
function readableAgentError(value: unknown) {
  const message = String(value || "操作失敗");
  if (/助理對話未執行|required MCP servers failed to initialize:\s*kanso\b/i.test(message)) {
    return "助理未能連上筆記，請重新傳送訊息。";
  }
  if (/no credits remaining|API 額度已用完/i.test(message)) {
    return "這個連線的 API 額度已用完，請切換連線或補充額度。";
  }
  if (/model[\s\S]*no longer available/i.test(message)) {
    return "目前無法使用這個模型，請在設定選擇其他模型。";
  }
  if (/\b503\b|currently experiencing high demand|service unavailable|UNAVAILABLE/i.test(message)) {
    return "模型目前忙碌，請稍後重試，或切換模型。";
  }
  return message;
}

async function request(path: string, init: RequestInit = {}) {
  const response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    }),
    body = await response.json();
  if (!response.ok) throw new Error(body.error || body.message || "操作失敗");
  return body;
}
const labels: Record<string, string> = {
  list_workspaces: "查看工作空間",
  list_tasks: "查看任務",
  create_task: "新增任務",
  update_task: "修改任務",
  complete_task: "更新任務狀態",
  list_notebooks: "查看筆記本",
  search_notes: "搜尋筆記",
  read_note: "閱讀筆記",
  create_note: "建立筆記",
  update_note: "修改筆記",
  propose_note_edit: "預覽修改",
  create_block: "新增區塊",
  update_block: "修改區塊",
  delete_block: "刪除區塊",
  create_link: "建立關聯",
  get_backlinks: "查看反向連結",
  query_graph: "查看圖譜",
  create_canvas: "建立白板",
  add_to_canvas: "加入白板",
  read_html_project: "閱讀 HTML",
  update_html_project: "修改 HTML",
  search_courses: "搜尋教材",
  read_lesson: "閱讀教材",
  import_lesson: "匯入教材",
  update_lesson: "修改教材筆記",
  read_course_material: "讀取教材原稿",
  update_course_material: "寫回教材原稿",
  save_memory: "記住偏好",
  list_skills: "查看技能",
  read_skill: "讀取技能",
  present_a2ui: "整理結果",
};
const titles: Record<View, string> = {
  chat: "助理",
  history: "對話",
  settings: "設定",
  courses: "教材",
  memory: "記憶",
  skills: "技能",
  connections: "工具連線",
};
const safeUrl = (url: string) => {
  try {
    const u = new URL(url, location.origin);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "#";
  } catch {
    return "#";
  }
};
type CoursePoint = {
  key: string;
  title: string;
  label: string;
  url: string;
  startSeconds?: number;
  excerpt?: string;
};
type CourseSource = {
  id: string;
  title: string;
  url: string;
  excerpt?: string;
  points?: CoursePoint[];
};
type CourseImport = { id: string; point?: string };

function CoursePoints({
  source,
  adding,
  onImport,
}: {
  source: CourseSource;
  adding: CourseImport | null;
  onImport: (id: string, point?: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [received, setReceived] = useState<CoursePoint[]>();
  const [error, setError] = useState("");
  const points = source.points || received;
  useEffect(() => {
    if (!open || points || error) return;
    const controller = new AbortController();
    request("/api/courses/lesson?" + new URLSearchParams({ id: source.id }), {
      signal: controller.signal,
    })
      .then((lesson) => {
        if (!controller.signal.aborted) setReceived(lesson.points || []);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause.message);
      });
    return () => controller.abort();
  }, [open, source.id, points, error]);
  if (source.points?.length === 0) return null;
  return (
    <details
      className="agent-course-points"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary aria-label={"章節與時間點 · " + source.title}>
        <ChevronRight size={13} aria-hidden="true" />
        章節與時間點
      </summary>
      {open &&
        (error ? (
          <div className="agent-points-status" role="status">
            <span>{error}</span>
            <button onClick={() => setError("")}>重試</button>
          </div>
        ) : !points ? (
          <div className="agent-points-status" role="status">
            <Loader2 size={13} className="agent-spin" />
            載入中
          </div>
        ) : points.length ? (
          <ol>
            {points.map((point) => {
              const importing =
                adding?.id === source.id && adding?.point === point.key;
              return (
                <li key={point.key}>
                  <a
                    href={safeUrl(point.url)}
                    target="_blank"
                    rel="noreferrer"
                    title={point.excerpt || point.title}
                  >
                    <span className="agent-point-time">{point.label}</span>
                    <span>{point.title}</span>
                  </a>
                  <button
                    className="agent-point-add"
                    title="加入片段筆記"
                    aria-label={"加入片段筆記 · " + point.title}
                    disabled={!!adding}
                    onClick={() => onImport(source.id, point.key)}
                  >
                    {importing ? (
                      <Loader2 className="agent-spin" size={15} />
                    ) : (
                      <FilePlus2 size={15} />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="agent-points-status">沒有章節或時間點</div>
        ))}
    </details>
  );
}
export function AgentPanel({
  currentNote,
  onOpenNote,
  onClose,
  standalone = false,
  onToggleStandalone,
  initialSelection,
}: AgentPanelProps) {
  const noteId = currentNote?.id;
  const [view, setView] = useState<View>("chat"),
    [threads, setThreads] = useState<Thread[]>([]),
    [threadId, setThreadId] = useState(
      () => sessionStorage.getItem(ACTIVE_THREAD) || "",
    );
  const [messages, setMessages] = useState<Message[]>([]),
    [input, setInput] = useState(
      () => draftFor(sessionStorage.getItem(ACTIVE_THREAD) || "").text || "",
    ),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [settings, setSettings] = useState<Settings | null>(null),
    [selection, setSelection] = useState(""),
    [saved, setSaved] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [appliedProvider, setAppliedProvider] = useState("openai");
  const [modelChoices, setModelChoices] = useState<Record<string, { id: string; name: string }[]>>({});
  const [modelLoading, setModelLoading] = useState("");
  const [modelError, setModelError] = useState("");
  const [modelSaving, setModelSaving] = useState(false);
  const chosenProvider = appliedProvider === "auto" ? settings?.configured?.gemini_key ? "gemini" : "openai" : appliedProvider;
  const invalidChatModel = ["openai", "codex"].includes(chosenProvider) && /(?:^|-)(?:image|audio|transcribe|tts|realtime|embedding|moderation)(?:-|$)/i.test(settings?.[chosenProvider + "_model"] || "");
  const [agy, setAgy] = useState<AgyOptions | null>(null);
  const [agyModel, setAgyModel] = useState("");
  const [agyEffort, setAgyEffort] = useState("");
  const [agyLoading, setAgyLoading] = useState(false);
  const [agyCode, setAgyCode] = useState("");
  const [agyRefresh, setAgyRefresh] = useState(0);
  const agyOperation = useRef(false);
  const [settingsError, setSettingsError] = useState("");
  const [settingsAttempt, setSettingsAttempt] = useState(0);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState("");
  const [viewAttempt, setViewAttempt] = useState(0);
  const [pendingAction, setPendingAction] = useState("");
  const actionInFlight = useRef(false);
  const [courseQuery, setCourseQuery] = useState(""),
    [courseResults, setCourseResults] = useState<CourseSource[]>([]),
    [addingCourse, setAddingCourse] = useState<CourseImport | null>(null),
    [courseBusy, setCourseBusy] = useState(false),
    [courseSearched, setCourseSearched] = useState(false);
  const [memories, setMemories] = useState<any[]>([]),
    [memoryText, setMemoryText] = useState("");
  const [skills, setSkills] = useState<any[]>([]),
    [skillDraft, setSkillDraft] = useState<any>(null);
  const [connections, setConnections] = useState<any[]>([]),
    [connectionDraft, setConnectionDraft] = useState<any>({
      name: "",
      url: "",
      token: "",
      command: "",
      args: "",
    }),
    [connectionStatus, setConnectionStatus] = useState<Record<string, string>>(
      {},
    );
  const [attachments, setAttachments] = useState<any[]>([]),
    [uploading, setUploading] = useState(false);
  const [includeNote, setIncludeNote] = useState(true);
  const [historyQuery, setHistoryQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const [copied, setCopied] = useState("");
  const [effort, setEffort] = useState(() => {
    const value = localStorage.getItem(EFFORT_KEY);
    return EFFORTS.some(([id]) => id === value) ? value! : "auto";
  });
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const [refreshAttempt, setRefreshAttempt] = useState(0);
  const [savedReplies, setSavedReplies] = useState<Record<string, string>>({});
  const runThread = useRef("");
  const controller = useRef<AbortController | null>(null),
    end = useRef<HTMLDivElement>(null),
    transcript = useRef<HTMLDivElement>(null),
    pinned = useRef(true),
    panel = useRef<HTMLElement>(null),
    inputRef = useRef<HTMLTextAreaElement>(null),
    fileInput = useRef<HTMLInputElement>(null);
  async function loadThreads() {
    setThreads(await request("/api/agent/threads"));
  }
  async function runAction(key: string, action: () => Promise<void>) {
    if (actionInFlight.current) return;
    actionInFlight.current = true;
    setPendingAction(key);
    setError("");
    try {
      await action();
    } catch (reason: any) {
      setError(reason.message || "操作失敗，請重試。");
    } finally {
      actionInFlight.current = false;
      setPendingAction("");
    }
  }
  useEffect(() => {
    void loadThreads().catch((e) => setError(e.message));
    setAttachments(
      draftFor(sessionStorage.getItem(ACTIVE_THREAD) || "").attachments || [],
    );
    return () => controller.current?.abort();
  }, []);
  useEffect(() => {
    let disposed = false;
    setSettingsLoading(true);
    setSettingsError("");
    void request("/api/agent/settings")
      .then((data) => { if (!disposed) { setSettings(data); setAppliedProvider(data.provider); setAgyModel(localStorage.getItem("kanso:agent:agy-model") || data.antigravity_model || ""); } })
      .catch((reason) => { if (!disposed) setSettingsError(reason.message); })
      .finally(() => { if (!disposed) setSettingsLoading(false); });
    return () => { disposed = true; };
  }, [settingsAttempt]);
  useEffect(() => {
    if (settings?.provider !== "antigravity" && appliedProvider !== "antigravity") return;
    const abort = new AbortController();
    setAgyLoading(true);
    void request("/api/agent/antigravity/options?model=" + encodeURIComponent(agyModel), { signal: abort.signal })
      .then((data: AgyOptions) => {
        if (abort.signal.aborted) return;
        setAgy(data);
        if (data.state === "ready") {
          const model = data.model || "";
          if (model !== agyModel) setAgyModel(model);
          const preferred = localStorage.getItem("kanso:agent:agy-effort:" + model) || "";
          setAgyEffort(data.efforts?.some(item => item.value === preferred) ? preferred : data.effort || "");
        }
      })
      .catch(error => { if (!abort.signal.aborted) setAgy({ state: "error", error: error.message }); })
      .finally(() => { if (!abort.signal.aborted) setAgyLoading(false); });
    return () => abort.abort();
  }, [settings?.provider, appliedProvider, agyModel, agyRefresh]);
  async function loadModels(provider: string) {
    if (provider === "antigravity" || modelLoading === provider || modelChoices[provider]?.length) return;
    setModelLoading(provider); setModelError("");
    try {
      const values = await request("/api/agent/models?provider=" + encodeURIComponent(provider));
      setModelChoices(previous => ({ ...previous, [provider]: values }));
    } catch (reason: any) { setModelError(reason.message); }
    finally { setModelLoading(""); }
  }
  async function chooseProvider(provider: string) {
    if (modelSaving || provider === appliedProvider) return;
    setModelSaving(true); setModelError("");
    try {
      const data = await request("/api/agent/settings", { method: "PUT", body: JSON.stringify({ provider }) });
      setSettings(data); setAppliedProvider(data.provider);
      if ((provider === "openai" && !data.configured?.openai_key) || (provider === "gemini" && !data.configured?.gemini_key)) setView("settings");
    } catch (reason: any) { setModelError(reason.message); }
    finally { setModelSaving(false); }
  }
  async function chooseModel(model: string) {
    if (modelSaving || !model) return false;
    setModelSaving(true); setModelError("");
    try {
      const data = await request("/api/agent/settings", { method: "PUT", body: JSON.stringify({ [chosenProvider + "_model"]: model }) });
      setSettings(data);
      return true;
    } catch (reason: any) { setModelError(reason.message); return false; }
    finally { setModelSaving(false); }
  }
  function chooseAgyModel(model: string) {
    if (!model || model === agyModel) return;
    setAgyLoading(true);
    setAgyModel(model);
    localStorage.setItem("kanso:agent:agy-model", model);
    setSaved(false);
  }
  function chooseAgyEffort(value: string) {
    setAgyEffort(value);
    localStorage.setItem("kanso:agent:agy-effort:" + agyModel, value);
  }
  async function agyAction(path: string, method = "POST", body?: object) {
    if (agyOperation.current) return;
    agyOperation.current = true;
    setAgyLoading(true);
    setError("");
    try {
      const data: AgyOptions = await request("/api/agent/antigravity/" + path, { method, ...(body ? { body: JSON.stringify(body) } : {}) });
      setAgy(data);
      if (data.state === "ready") {
        setAgyModel(data.model || "");
        setAgyEffort(data.effort || "");
        setAgyRefresh(n => n + 1);
      } else if (data.state === "starting") {
        setAgyRefresh(n => n + 1);
      }
    } catch (error: any) {
      setAgy({ state: "error", error: error.message });
    } finally {
      agyOperation.current = false;
      setAgyLoading(false);
      setAgyCode("");
    }
  }
  const agyReady = agy?.state === "ready" && !agyLoading && !!agy.model && agy.model === agyModel;
  const agyConnectionLabel = agyLoading || !agy || agy.state === "starting" ? "連線中…"
    : agy.state === "verifying" ? "驗證中…"
    : agy.state === "waiting" ? "等待授權"
    : agy.state === "error" ? (agy.error === "尚未安裝 Antigravity CLI" ? "未安裝 CLI" : "連線失敗")
    : agy.state === "ready" ? "載入模型…"
    : "尚未登入";
  useEffect(() => {
    if (pinned.current && transcript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages, busy, view]);
  useEffect(() => {
    const element = transcript.current;
    if (!element || view !== "chat") return;
    const observer = new ResizeObserver(() => {
      if (pinned.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [view]);
  useEffect(() => {
    if (!inputRef.current) return;
    inputRef.current.style.height = "auto";
    inputRef.current.style.height =
      Math.min(inputRef.current.scrollHeight, 190) + "px";
  }, [input, view]);
  useEffect(() => {
    sessionStorage.setItem(
      `kanso:agent:draft:${threadId || "new"}`,
      JSON.stringify({ text: input, attachments }),
    );
  }, [threadId, input, attachments]);
  useEffect(() => {
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    sessionStorage.setItem(ACTIVE_THREAD, threadId);
    const refresh = async () => {
      if (!threadId || controller.current) return;
      try {
        const data = await request("/api/agent/threads/" + threadId);
        if (disposed || controller.current) return;
        setMessages(data.messages);
        setBusy(data.running);
        if (data.running) timer = setTimeout(refresh, 1000);
      } catch (e: any) {
        if (!disposed) {
          setError(e.message);
          setBusy(false);
        }
      }
    };
    void refresh();
    return () => {
      disposed = true;
      clearTimeout(timer);
    };
  }, [threadId, busy, refreshAttempt]);
  useEffect(() => {
    setIncludeNote(true);
    setSelection("");
  }, [noteId]);
  useEffect(() => {
    if (initialSelection) {
      setSelection(initialSelection.slice(0, 30000));
      setView("chat");
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [initialSelection]);
  useEffect(() => {
    const onAgentSync = (event: Event) => {
      const detail = (event as CustomEvent<{ thread_id?: string; deleted?: boolean }>).detail;
      void loadThreads().catch(() => {});
      if (detail?.thread_id && detail.thread_id === threadId && !controller.current) {
        if (detail.deleted) {
          setThreadId("");
          setMessages([]);
        } else {
          void request("/api/agent/threads/" + detail.thread_id)
            .then((data) => {
              if (sessionStorage.getItem(ACTIVE_THREAD) !== detail.thread_id || controller.current) return;
              setMessages(data.messages || []);
              setBusy(Boolean(data.running));
            })
            .catch(() => {});
        }
      }
    };
    window.addEventListener("kanso:agent", onAgentSync);
    return () => window.removeEventListener("kanso:agent", onAgentSync);
  }, [threadId]);
  useEffect(() => {
    const changed = () => {
      const value = window.getSelection();
      if (
        value &&
        !value.isCollapsed &&
        !panel.current?.contains(value.anchorNode)
      ) {
        const text = value.toString().trim();
        if (text) setSelection(text.slice(0, 30000));
      }
    };
    document.addEventListener("selectionchange", changed);
    return () => document.removeEventListener("selectionchange", changed);
  }, []);
  useEffect(() => {
    let disposed = false;
    setError("");
    setViewError("");
    const source = {
      history: { path: "threads", update: setThreads },
      memory: { path: "memories", update: setMemories },
      skills: { path: "skills", update: setSkills },
      connections: { path: "connections", update: setConnections },
    }[view as "history" | "memory" | "skills" | "connections"];
    setViewLoading(Boolean(source));
    if (source) {
      void request("/api/agent/" + source.path)
        .then((data) => { if (!disposed) source.update(data); })
        .catch((reason) => { if (!disposed) setViewError(reason.message); })
        .finally(() => { if (!disposed) setViewLoading(false); });
    }
    return () => { disposed = true; };
  }, [view, viewAttempt]);
  async function openThread(id: string) {
    if (busy || controller.current || creating) return;
    try {
      const data = await request("/api/agent/threads/" + id);
      setThreadId(id);
      setEditing(null);
      setMessages(data.messages);
      const draft = draftFor(id);
      setInput(draft.text || "");
      setAttachments(draft.attachments || []);
      setSelection("");
      setBusy(data.running);
      pinned.current = true;
      setAtBottom(true);
      setView("chat");
      setError("");
    } catch (e: any) {
      setError(e.message);
    }
  }
  async function newThread(keepDraft = false) {
    setCreating(true);
    try {
      const data = await request("/api/agent/threads", {
        method: "POST",
        body: JSON.stringify({ note_id: noteId }),
      });
      if (!keepDraft) {
        setInput("");
        setAttachments([]);
        setSelection("");
        setIncludeNote(true);
      }
      setMessages([]);
      setEditing(null);
      setView("chat");
      pinned.current = true;
      setAtBottom(true);
      setThreadId(data.id);
      void loadThreads().catch((reason) => setError(reason.message));
      return data.id as string;
    } finally {
      setCreating(false);
    }
  }
  async function send(options?: { content?: string; revision?: { kind: "edit" | "retry"; message_id: string } }) {
    const content = (options?.content ?? input).trim();
    const revision = options?.revision;
    if ((!content && revision?.kind !== "retry") || busy || creating || uploading || modelSaving || invalidChatModel || controller.current) return;
    if (appliedProvider === "antigravity" && !agyReady) { setView("settings"); return; }
    setError("");
    setBusy(true);
    const chosen = selection, files = attachments;
    const compose = !options;
    pinned.current = true;
    setAtBottom(true);
    let id = threadId, assistantId = "", accepted = false;
    const abort = new AbortController();
    controller.current = abort;
    runThread.current = id;
    try {
      if (!id) id = await newThread(true);
      runThread.current = id;
      abort.signal.throwIfAborted();
      const response = await fetch("/api/agent/threads/" + id + "/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          reasoning_effort: appliedProvider === "antigravity" ? (agyEffort || "auto") : effort,
          provider: appliedProvider,
          model: appliedProvider === "antigravity" ? agyModel : settings?.[chosenProvider + "_model"],
          ...(revision ? { revision } : {
            note_id: includeNote ? noteId : null,
            selection: compose ? chosen : "",
            attachments: compose ? files.map((file) => file.id) : [],
          }),
        }),
        signal: abort.signal,
      });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error || "傳送失敗");
      }
      if (!response.body) throw new Error("回覆串流未開啟");
      if (compose) {
        setInput((current) => current === input ? "" : current);
        setSelection((current) => current === chosen ? "" : current);
        setAttachments((current) => current.filter((file) => !files.some((sent) => sent.id === file.id)));
      }
      setEditing(null);
      const reader = response.body.getReader(), decoder = new TextDecoder();
      let pending = "";
      const consume = (text: string) => {
        for (const line of text.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          const event: Event = JSON.parse(line.slice(6));
          if (event.type === "thread") {
            accepted = true;
            id = event.id;
            runThread.current = id;
            assistantId = event.message_id;
            setThreadId(id);
            setMessages((previous) => {
              let prefix = previous;
              let userContent = content;
              if (revision) {
                let index = previous.findIndex((message) => message.id === revision.message_id);
                if (revision.kind === "retry") {
                  while (--index >= 0 && previous[index].role !== "user") {}
                  userContent = previous[index]?.content || content;
                }
                prefix = previous.slice(0, Math.max(0, index));
              }
              return [...prefix,
                { id: event.user_message_id, role: "user", content: userContent, events: event.user_events || [] },
                { id: assistantId, role: "assistant", content: "", events: [] },
              ];
            });
          }
          setMessages((previous) =>
            previous.map((message) =>
              message.id === assistantId
                ? {
                    ...message,
                    content: message.content + (event.type === "delta" ? event.text : ""),
                    events: event.type === "delta" ? message.events : [...message.events, event],
                  }
                : message,
            ),
          );
          if (event.type === "error") setError(event.error);
          if (event.type === "tool_result" && /^(create|update|delete|add|import)_/.test(event.name))
            window.dispatchEvent(new CustomEvent("kanso:refresh"));
        }
      };
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        pending += decoder.decode(part.value, { stream: true });
        let at;
        while ((at = pending.indexOf("\n\n")) >= 0) {
          consume(pending.slice(0, at));
          pending = pending.slice(at + 2);
        }
      }
      pending += decoder.decode();
      if (pending.trim()) consume(pending);
    } catch (e: any) {
      if (e.name !== "AbortError") setError(e.message);
    } finally {
      if (accepted) {
        try {
          const data = await request("/api/agent/threads/" + id);
          setMessages(data.messages);
          setBusy(Boolean(data.running));
        } catch (reason: any) {
          setBusy(false);
          if (!abort.signal.aborted) setError(reason.message);
        }
      } else setBusy(false);
      controller.current = null;
      runThread.current = "";
      setRefreshAttempt((n) => n + 1);
      void loadThreads().catch(() => {});
      inputRef.current?.focus();
    }
  }
  async function stop() {
    const id = runThread.current || threadId;
    try {
      if (id) await request("/api/agent/threads/" + id + "/stop", { method: "POST", body: "{}" });
      controller.current?.abort();
      if (!controller.current && id) {
        const data = await request("/api/agent/threads/" + id);
        setMessages(data.messages);
        setBusy(Boolean(data.running));
      }
    } catch (reason: any) {
      setError(reason.message);
    }
  }
  async function copyReply(message: Message, reply: HTMLElement | null) {
    await copyText(agentReplyMarkdown(message.content, reply, noteReferences, location.origin + "/"));
    setCopied(message.id);
  }
  async function saveReply(message: Message, reply: HTMLElement | null) {
    if (savedReplies[message.id]) {
      onOpenNote(savedReplies[message.id]);
      return;
    }
    try {
      const note = await request("/api/notes", {
        method: "POST",
        body: JSON.stringify({
          kind: "markdown",
          title:
            threads.find((thread) => thread.id === threadId)?.title ||
            "助理筆記",
          notebook_id: currentNote?.notebook_id || "inbox",
          content: { markdown: agentReplyMarkdown(message.content, reply, noteReferences, location.origin + "/") },
        }),
      });
      setSavedReplies((previous) => ({ ...previous, [message.id]: note.id }));
      window.dispatchEvent(new CustomEvent("kanso:refresh"));
      onOpenNote(note.id);
    } catch (e: any) {
      setError(e.message);
    }
  }
  async function clearSecret(key: string) {
    await runAction("settings", async () => {
      const data = await request("/api/agent/settings", {
        method: "PUT",
        body: JSON.stringify({ clear: [key] }),
      });
      setSettings((previous) => previous
        ? { ...previous, configured: data.configured, [key]: "" }
        : data);
    });
  }
  async function saveSettings() {
    if (!settings) return;
    await runAction("settings", async () => {
      const data = await request("/api/agent/settings", {
        method: "PUT",
        body: JSON.stringify({ ...settings, ...(settings.provider === "antigravity" ? { antigravity_model: agyModel } : {}) }),
      });
      setSettings(data);
      setAppliedProvider(data.provider);
      setSaved(true);
    });
  }
  async function searchCourses() {
    if (courseBusy) return;
    setCourseBusy(true);
    setCourseSearched(false);
    setCourseResults([]);
    setError("");
    try {
      const data = await request(
        "/api/courses/search?" +
          new URLSearchParams({ query: courseQuery, limit: "25" }),
      );
      setCourseResults(data.results || []);
      setCourseSearched(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCourseBusy(false);
    }
  }
  async function importLesson(id: string, point?: string) {
    if (addingCourse) return;
    setAddingCourse({ id, point });
    setError("");
    try {
      const note = await request("/api/courses/import", {
        method: "POST",
        body: JSON.stringify({ id, point }),
      });
      window.dispatchEvent(new CustomEvent("kanso:refresh"));
      onOpenNote(note.id);
      if (matchMedia("(max-width: 760px)").matches) onClose?.();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setAddingCourse(null);
    }
  }
  async function attachFiles(files: FileList | null) {
    if (!files) return;
    setUploading(true);
    try {
      for (const file of [...files]) {
        const data = new FormData();
        data.set("file", file);
        if (noteId) data.set("note_id", noteId);
        const response = await fetch("/api/attachments", {
            method: "POST",
            body: data,
          }),
          result = await response.json();
        if (!response.ok) throw new Error(result.error || "附件上傳失敗");
        setAttachments((previous) => [...previous, result]);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }
  const settingsField = (key: string, label: string, type = "text") => (
    <label className="agent-field" key={key}>
      <span>{label}</span>
      <input
        type={type}
        disabled={Boolean(pendingAction)}
        autoComplete={type === "password" ? "new-password" : "off"}
        value={settings?.[key] || ""}
        placeholder={settings?.configured?.[key] ? "已設定" : ""}
        onChange={(event) => {
          setSettings((previous) =>
            previous ? { ...previous, [key]: event.target.value } : previous,
          );
          setSaved(false);
        }}
      />
    </label>
  );
  const noteReferences = messages.flatMap(({ events }) => [
    ...(events.findLast(event => event.type === "sources")?.sources || [])
      .filter((source: any) => source.note_id && source.url)
      .map((source: any) => ({ id: source.note_id, url: source.url })),
    ...events.filter(event => event.type === "tool_result")
      .flatMap(({ result }) => [result, ...(Array.isArray(result?.notes) ? result.notes : [])])
      .filter((note: any) => note?.id && note.note_url)
      .map((note: any) => ({ id: note.id, url: note.note_url })),
  ]);
  const latestReplyError = messages.at(-1)?.events.findLast(event => ["tool_start", "tool_result", "done", "error"].includes(event.type));
  const inlineError = view === "chat" && latestReplyError?.type === "error" && latestReplyError.error === error;
  return (
    <section className="agent-panel" ref={panel} aria-label="Kanso 助理">
      <header className="agent-header">
        {view !== "chat" && (
          <button aria-label="返回助理" onClick={() => setView("chat")}>
            <ArrowLeft size={18} />
          </button>
        )}
        <h2>{titles[view]}</h2>
        <div className="agent-header-actions">
          {view === "chat" && (
            <>
              <button
                title="教材"
                aria-label="教材"
                onClick={() => setView("courses")}
              >
                <BookOpen size={17} />
              </button>
              <button
                title="新對話"
                aria-label="新對話"
                onClick={() =>
                  void newThread().catch((e) => setError(e.message))
                }
                disabled={busy || creating}
              >
                <Plus size={18} />
              </button>
              <button
                title="對話紀錄"
                aria-label="對話紀錄"
                onClick={() => setView("history")}
              >
                <Clock3 size={17} />
              </button>
              <button
                title="助理設定"
                aria-label="助理設定"
                onClick={() => setView("settings")}
              >
                <Settings2 size={17} />
              </button>
            </>
          )}
          {onToggleStandalone && (
            <button
              aria-label={standalone ? "切換回側邊抽屜" : "展開獨立視窗"}
              title={standalone ? "切換回側邊抽屜" : "展開獨立視窗"}
              onClick={onToggleStandalone}
            >
              {standalone ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          )}
          {onClose && (
            <button aria-label="關閉助理" onClick={onClose}>
              <X size={18} />
            </button>
          )}
        </div>
      </header>
      {error && !inlineError && (
        <div className="agent-error" role="alert">
          {readableAgentError(error)}
          <button aria-label="關閉錯誤" onClick={() => setError("")}>
            <X size={14} />
          </button>
        </div>
      )}
      {viewLoading && <div className="agent-load-state" role="status"><Loader2 size={16} className="agent-spin" />載入中…</div>}
      {viewError && <div className="agent-load-state" role="alert"><span>{viewError}</span><button type="button" onClick={() => setViewAttempt((value) => value + 1)}>重試</button></div>}
      {view === "settings" && settingsLoading && <div className="agent-load-state" role="status"><Loader2 size={16} className="agent-spin" />載入設定…</div>}
      {view === "settings" && settingsError && <div className="agent-load-state" role="alert"><span>{settingsError}</span><button type="button" onClick={() => setSettingsAttempt((value) => value + 1)}>重試</button></div>}
      {view === "chat" && (
        <>
          <div
            className="agent-conversation"
            ref={transcript}
            aria-live={busy ? "off" : "polite"}
            onScroll={(event) => {
              const target = event.currentTarget;
              pinned.current =
                target.scrollHeight - target.scrollTop - target.clientHeight <
                80;
              setAtBottom(pinned.current);
            }}
          >
            {!messages.length && (
              <div className="agent-empty">
                <button
                  onClick={() => {
                    setInput("搜尋與目前筆記相關的內容，整理來源並建立關聯。");
                    inputRef.current?.focus();
                  }}
                >
                  <Search size={16} />
                  找相關筆記
                  <ArrowUpRight size={14} />
                </button>
                <button onClick={() => setView("courses")}>
                  <BookOpen size={16} />
                  搜尋教材
                  <ArrowUpRight size={14} />
                </button>
              </div>
            )}
            {messages.map((message) => {
              const sources =
                  message.events.findLast((event) => event.type === "sources")
                    ?.sources || [],
                results = message.events.filter(
                  (event) => event.type === "tool_result",
                ),
                surfaces = message.events.filter(
                  (event) => event.type === "a2ui",
                ),
                last = message.events.findLast((event) =>
                  ["tool_start", "tool_result", "done", "error"].includes(
                    event.type,
                  ),
                );
              const surfaceNoteIds = new Set(surfaces.flatMap((surface: any) =>
                (surface.messages || []).flatMap((entry: any) => entry.surfaceUpdate?.components || []))
                .map((component: any) => component.component?.Button?.action)
                .filter((action: any) => action?.name === "open_note")
                .map((action: any) => action.context?.find((item: any) => item.key === "target")?.value?.literalString));
              const visibleSources = sources.filter((source: any) => !source.note_id || !surfaceNoteIds.has(source.note_id));
              return (
                <article
                  key={message.id}
                  className={"agent-message " + message.role + (last?.type === "error" ? " agent-reply-failed" : "")}
                >
                  {results.length > 0 && (
                    <details className="agent-activity">
                      <summary>{results.length} 個操作</summary>
                      {results.map((event, index) => (
                        <div key={index}>
                          <span>{event.error ? "×" : "✓"}</span>
                          {labels[event.name] || event.name}
                          {event.error && <small>{readableAgentError(event.result?.error)}</small>}
                        </div>
                      ))}
                    </details>
                  )}
                  {editing?.id === message.id ? (
                    <form className="agent-edit-message" onSubmit={(event) => {
                      event.preventDefault();
                      void send({ content: editing.text, revision: { kind: "edit", message_id: message.id } });
                    }}>
                      <textarea aria-label="編輯問題" autoFocus rows={3} value={editing.text}
                        onChange={(event) => setEditing({ id: message.id, text: event.target.value })} />
                      <div className="agent-inline-actions">
                        <button type="button" onClick={() => setEditing(null)}>取消</button>
                        <button className="agent-primary" disabled={busy || !editing.text.trim()}>重新送出</button>
                      </div>
                    </form>
                  ) : message.content && (
                    <div className="agent-markdown">
                      <ReactMarkdown
                        remarkPlugins={message.role === "assistant" ? [remarkGfm, remarkMath, remarkAgentMarkdown] : [remarkGfm]}
                        rehypePlugins={message.role === "assistant" ? [rehypeKatex] : []}
                        urlTransform={(url) => {
                          const target = agentNoteLink(url, location.origin + "/", noteReferences);
                          if (!target) return defaultUrlTransform(url);
                          const query = new URLSearchParams({ note: target.id });
                          if (target.block) query.set("block", target.block);
                          return "/?" + query;
                        }}
                        components={{
                          a: ({ href, children }) => (
                            <a
                              href={safeUrl(href || "")}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(event) => {
                                const target = internalNoteLink(href || "", location.origin + "/");
                                if (target) {
                                  event.preventDefault();
                                  onOpenNote(target.id);
                                }
                              }}
                            >
                              {children}
                            </a>
                          ),
                        }}
                      >
                        {message.role === "assistant" ? agentMarkdownForDisplay(message.content) : message.content}
                      </ReactMarkdown>
                    </div>
                  )}
                  {last?.type === "error" && (
                    <p className="agent-message-error" role={inlineError && message === messages.at(-1) ? "alert" : undefined}>{readableAgentError(last.error)}</p>
                  )}
                  {busy && last?.type === "tool_start" && (
                    <div className="agent-current-tool">
                      <Loader2 size={14} className="agent-spin" />
                      {labels[last.name] || last.name}
                    </div>
                  )}
                  {message.events.filter(event => event.type === "permission_required").map(permission => (
                    <AgentPermission key={permission.id} permission={permission} threadId={threadId}
                      label={labels[permission.name] || permission.name}
                      status={message.events.findLast(event => event.type === "permission_resolved" && event.id === permission.id)?.status} />
                  ))}
                  {results.filter(event => event.result?.edit_proposal).map(event => (
                    <AgentEditPreview key={event.result.edit_proposal.id} initial={event.result.edit_proposal} onOpenNote={onOpenNote} />
                  ))}
                  {surfaces.map((surface, index) => (
                    <AgentA2ui
                      key={index}
                      messages={surface.messages}
                      threadId={threadId}
                      messageId={message.id}
                      onOpenNote={onOpenNote}
                      disabled={busy || creating || uploading}
                      onAction={(content) => void send({ content })}
                    />
                  ))}
                  {visibleSources.length > 0 && (
                    <div className="agent-sources">
                      {visibleSources.map((source: any) =>
                        source.note_id ? (
                          <button
                            key={source.id}
                            data-note-id={source.note_id}
                            onClick={() => onOpenNote(source.note_id)}
                          >
                            <BookOpen size={13} />
                            {source.title}
                          </button>
                        ) : (
                          <div
                            key={source.id || source.url}
                            className="agent-course-citation"
                          >
                            <a
                              href={safeUrl(source.url)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <Link2 size={13} />
                              {source.title}
                            </a>
                            {source.id && (
                              <CoursePoints
                                source={source}
                                adding={addingCourse}
                                onImport={importLesson}
                              />
                            )}
                          </div>
                        ),
                      )}
                    </div>
                  )}
                  {message.events
                    .filter((event) => event.type === "attachment")
                    .map((file) => file.unavailable ? (
                      <span key={file.id} className="agent-file-link">
                        <Paperclip size={12} />{file.name} · 檔案不存在
                      </span>
                    ) : (
                      <a
                        key={file.id}
                        className="agent-file-link"
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Paperclip size={12} />
                        {file.name}
                      </a>
                    ))}
                  {message.role === "user" && editing?.id !== message.id && (
                    <div className="agent-message-actions">
                      <button aria-label="編輯問題" title="編輯問題" disabled={busy || creating}
                        onClick={() => setEditing({ id: message.id, text: message.content })}><Pencil size={14} /></button>
                      {message.events.filter((event) => event.type === "revision").map((event, index) => (
                        <button key={index} disabled={busy || creating} onClick={() => void openThread(event.thread_id)}>
                          <ArrowLeft size={14} />原對話
                        </button>
                      ))}
                    </div>
                  )}
                  {message.role === "assistant" &&
                    (message.content || message.events.length > 0) &&
                    (!busy || message !== messages.at(-1)) && (
                      <div className="agent-message-actions">
                        <button aria-label="重新回答" title="重新回答" disabled={busy || creating}
                          onClick={() => void send({ revision: { kind: "retry", message_id: message.id } })}>
                          <RotateCcw size={14} />
                          {last?.type === "error" && "重新回答"}
                        </button>
                        {(message.content.trim() || surfaces.length > 0) && <>
                        <button
                          aria-label="複製回覆"
                          title="複製回覆"
                          onClick={(event) =>
                            void copyReply(message, event.currentTarget.closest<HTMLElement>(".agent-message")).catch((e) =>
                              setError(e.message),
                            )
                          }
                        >
                          {copied === message.id ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                        <button
                          aria-label={
                            savedReplies[message.id]
                              ? "開啟已儲存筆記"
                              : "將回覆存為筆記"
                          }
                          onClick={(event) => void saveReply(message, event.currentTarget.closest<HTMLElement>(".agent-message"))}
                        >
                          <FilePlus2 size={14} />
                          {savedReplies[message.id] ? "開啟筆記" : "存為筆記"}
                        </button>
                        </>}
                      </div>
                    )}
                </article>
              );
            })}
            {busy && !messages.at(-1)?.content && !messages.at(-1)?.events.some(event => event.type === "permission_required" && !messages.at(-1)?.events.some(resolved => resolved.type === "permission_resolved" && resolved.id === event.id)) && (
              <div className="agent-thinking" role="status">
                <Loader2 size={16} className="agent-spin" />
                <span>處理中…</span>
              </div>
            )}
            <div ref={end} />
          </div>
          {!atBottom && messages.length > 0 && (
            <button
              className="agent-jump"
              aria-label="跳到最新回覆"
              onClick={() => {
                pinned.current = true;
                setAtBottom(true);
                if (transcript.current)
                  transcript.current.scrollTop =
                    transcript.current.scrollHeight;
              }}
            >
              <ArrowDown size={15} />
              最新回覆
            </button>
          )}
          <div className="agent-compose">
            {modelError && <div className="agent-model-error" role="status"><span>{modelError}</span><button onClick={() => { setModelError(""); void loadModels(chosenProvider); }}>重試</button></div>}
            {invalidChatModel && <div className="agent-model-error" role="alert">目前模型用於其他功能，請選擇聊天模型。</div>}
            {currentNote && includeNote && (
              <div className="agent-note-context">
                <FileText size={14} aria-hidden="true" />
                <button
                  className="agent-context-title"
                  onClick={() => onOpenNote(currentNote.id)}
                >
                  {currentNote.title}
                </button>
                <button
                  aria-label="移除目前筆記"
                  onClick={() => setIncludeNote(false)}
                >
                  <X size={13} />
                </button>
              </div>
            )}
            {selection && (
              <div className="agent-selection-box">
                <div className="agent-selection">
                  <span title={selection}>{selection}</span>
                  <button
                    aria-label="移除選取內容"
                    onClick={() => setSelection("")}
                  >
                    <X size={13} />
                  </button>
                </div>
                <div className="agent-selection-actions" role="group" aria-label="選取文字快速操作">
                  {[
                    { label: "改寫", prompt: "請閱讀目前筆記，將選取內容改寫得精簡流暢，提供修改預覽，保留其他內容。" },
                    { label: "補充", prompt: "請根據知識庫與背景補充選取內容的重點與細節：" },
                    { label: "整理", prompt: "請將選取的內容整理成條列重點與摘要：" },
                    { label: "引用", prompt: "請從工作區與教材中找出可佐證或引用選取內容的來源，並附上連結：" },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setInput(item.prompt);
                        inputRef.current?.focus();
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {currentNote && includeNote && !selection && (
              <div className="agent-context-actions" role="group" aria-label="目前筆記快速操作">
                {[
                  { label: "摘要", prompt: "請閱讀目前筆記，整理重點與值得採取的下一步，附上來源連結。" },
                  { label: "相關筆記", prompt: "請閱讀目前筆記並搜尋相關筆記，逐篇閱讀後用比較表整理重要觀點與差異，附上可開啟的來源，說明每篇為什麼相關。" },
                  ...(["document", "markdown"].includes(currentNote.kind || "document") ? [{ label: "安排任務", prompt: "請閱讀目前筆記，把尚未完成的待辦加入任務並連回原筆記。保留已有的任務與排程，避免重複新增。" }] : []),
                  ...(currentNote.source?.provider === "coursehub" ? [{ label: "考考我", prompt: "請閱讀目前教材，出一題可點選作答的理解測驗，作答後解釋答案並引用教材段落。" }] : ["document", "markdown"].includes(currentNote.kind || "document") ? [{ label: "修改預覽", prompt: "請閱讀目前筆記，挑出最值得改善的段落，提供精簡清楚的修改預覽。" }] : []),
                ].map(item => <button key={item.label} disabled={busy || creating} onClick={() => { setInput(item.prompt); inputRef.current?.focus(); }}>{item.label}</button>)}
              </div>
            )}
            {attachments.map((file, index) => (
              <div className="agent-selection" key={file.id}>
                <Paperclip size={12} />
                <span>{file.name}</span>
                <button
                  aria-label={"移除 " + file.name}
                  onClick={() =>
                    setAttachments((previous) =>
                      previous.filter((_, i) => i !== index),
                    )
                  }
                >
                  <X size={13} />
                </button>
              </div>
            ))}
            <textarea
              ref={inputRef}
              aria-label="訊息"
              placeholder="傳送訊息…"
              value={input}
              rows={2}
              disabled={creating}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  void send();
                }
              }}
            />
            <div className="agent-compose-actions">
              {currentNote && !includeNote && (
                <button
                  aria-label="加入目前筆記"
                  title="加入目前筆記"
                  onClick={() => setIncludeNote(true)}
                >
                  <FileText size={16} />
                </button>
              )}
              <input
                ref={fileInput}
                type="file"
                multiple
                hidden
                onChange={(event) => void attachFiles(event.target.files)}
              />
              <button
                aria-label="附加檔案"
                disabled={uploading || creating}
                onClick={() => fileInput.current?.click()}
              >
                {uploading ? (
                  <Loader2 size={16} className="agent-spin" />
                ) : (
                  <Paperclip size={16} />
                )}
              </button>
              <select className="agent-provider" aria-label="聊天 AI 服務" value={appliedProvider}
                disabled={busy || creating || settingsLoading || modelSaving}
                onChange={event => void chooseProvider(event.target.value)}>
                {Object.entries(providerLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              {chosenProvider !== "antigravity" && <AgentModelPicker key={chosenProvider}
                provider={chosenProvider} models={modelChoices[chosenProvider] || []}
                value={settings?.[chosenProvider + "_model"] || ""} disabled={busy || creating || settingsLoading || modelSaving}
                loading={modelLoading === chosenProvider} invalid={invalidChatModel} error={modelError}
                onLoad={() => void loadModels(chosenProvider)} onSelect={chooseModel} />}
              {appliedProvider === "antigravity" ? agyReady ? (
                <>
                  <select className="agent-agy-model" aria-label="Antigravity 模型" title="Antigravity 模型"
                    value={agyModel} disabled={busy || creating || agyLoading}
                    onChange={event => chooseAgyModel(event.target.value)}>
                    {agy?.models?.map(item => <option key={item.value} value={item.value}>{item.name}</option>)}
                  </select>
                  {Boolean(agy?.efforts?.length) && <select className="agent-effort" aria-label="推理程度" title="推理程度"
                    value={agyEffort} disabled={busy || creating || agyLoading}
                    onChange={event => chooseAgyEffort(event.target.value)}>
                    {agy?.efforts?.map(item => <option key={item.value} value={item.value}>推理 · {effortLabels[item.value] || item.name}</option>)}
                  </select>}
                </>
              ) : (
                <button className="agent-model-button" onClick={() => setView("settings")}
                  aria-label={`${agyConnectionLabel}，開啟 Antigravity 連線設定`}
                  title={`${agy?.error || agyConnectionLabel}；開啟連線設定`}>
                  <span aria-live="polite">{agyConnectionLabel}</span><Settings2 size={12} aria-hidden="true" />
                </button>
              ) : (
                <select className="agent-effort" aria-label="推理程度" title="推理程度"
                  value={effort} disabled={busy || creating}
                  onChange={(event) => { setEffort(event.target.value); localStorage.setItem(EFFORT_KEY, event.target.value); }}>
                  {EFFORTS.map(([value, label]) => <option key={value} value={value}>推理 · {label}</option>)}
                </select>
              )}
              {busy ? (
                <button
                  className="agent-send"
                  aria-label="停止回覆"
                  onClick={() => void stop()}
                >
                  <Square size={15} />
                </button>
              ) : (
                <button
                  className="agent-send"
                  aria-label="傳送"
                  disabled={!input.trim() || uploading || creating || modelSaving || settingsLoading || invalidChatModel || (appliedProvider === "antigravity" && !agyReady)}
                  onClick={() => void send()}
                >
                  <Send size={16} />
                </button>
              )}
            </div>
          </div>
        </>
      )}
      {view === "history" && !viewLoading && !viewError && (
        <div className="agent-scroll">
          <label className="agent-history-search">
            <Search size={15} aria-hidden="true" />
            <input
              aria-label="搜尋對話"
              placeholder="搜尋對話"
              value={historyQuery}
              onChange={(event) => setHistoryQuery(event.target.value)}
            />
          </label>
          {!threads.length && <p className="agent-empty-state">還沒有對話</p>}
          {threads.length > 0 && !threads.some((thread) => thread.title.toLocaleLowerCase().includes(historyQuery.toLocaleLowerCase())) && <p className="agent-empty-state">沒有符合的對話</p>}
          {threads
            .filter((thread) =>
              thread.title
                .toLocaleLowerCase()
                .includes(historyQuery.toLocaleLowerCase()),
            )
            .map((thread) => (
              <div className="agent-list-row" key={thread.id}>
                <button
                  className="agent-grow"
                  disabled={busy || creating}
                  onClick={() => void openThread(thread.id)}
                >
                  <span>{thread.title}</span>
                  <small>
                    {new Date(thread.updated_at).toLocaleDateString("zh-TW")}
                    {thread.running ? " · 回覆中" : ""}
                  </small>
                </button>
                <button
                  aria-label={"刪除對話 " + thread.title}
                  disabled={Boolean(pendingAction)}
                  aria-busy={pendingAction === "thread:" + thread.id}
                  onClick={() => void runAction("thread:" + thread.id, async () => {
                    await request("/api/agent/threads/" + thread.id, { method: "DELETE" });
                    if (threadId === thread.id) {
                      setThreadId("");
                      setMessages([]);
                    }
                    setThreads((previous) => previous.filter((item) => item.id !== thread.id));
                  })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
        </div>
      )}
      {view === "settings" && settings && !settingsLoading && !settingsError && (
        <div className="agent-scroll agent-settings">
          <label className="agent-field">
            <span>AI 服務</span>
            <select
              aria-label="AI 服務"
              disabled={Boolean(pendingAction)}
              value={settings.provider}
              onChange={(event) => {
                setSettings({ ...settings, provider: event.target.value });
                setSaved(false);
              }}
            >
              <option value="auto">自動</option>
              <option value="gemini">Gemini</option>
              <option value="openai">OpenAI</option>
              <option value="codex">Codex</option>
              <option value="antigravity">Antigravity</option>
            </select>
          </label>
          {["auto", "gemini"].includes(settings.provider) && <>
          {settingsField("gemini_model", "Gemini 模型")}
          {settingsField("gemini_key", "Gemini API Key", "password")}
          {settings.configured?.gemini_key && (
            <button type="button" className="agent-clear-key" disabled={Boolean(pendingAction)} onClick={() => void clearSecret("gemini_key")}>
              清除已儲存的 Gemini Key
            </button>
          )}
          </>}
          {["auto", "openai"].includes(settings.provider) && <>
          {settingsField("openai_model", "OpenAI 模型")}
          {settingsField("openai_key", "OpenAI API Key", "password")}
          {settings.configured?.openai_key && (
            <button type="button" className="agent-clear-key" disabled={Boolean(pendingAction)} onClick={() => void clearSecret("openai_key")}>
              清除已儲存的 OpenAI Key
            </button>
          )}
          </>}
          {["auto", "codex"].includes(settings.provider) && settingsField("codex_model", "Codex 模型")}
          {settings.provider === "antigravity" && (
            <section className="agent-agy-settings" aria-label="Antigravity 連線">
              <div className="agent-agy-status">
                <span role="status">{agyLoading ? "連線中…" : agy?.state === "ready" ? (agy.authMethod === "api-key" ? "Gemini API Key" : "Google 已登入") : agy?.state === "waiting" ? "等待 Google 授權" : agy?.state === "verifying" ? "驗證中…" : agy?.state === "error" ? "連線失敗" : "尚未登入"}</span>
                <button aria-label="重新整理 Antigravity 連線" disabled={agyLoading || busy}
                  onClick={() => setAgyRefresh(n => n + 1)}><RotateCcw size={14} /></button>
              </div>
              {agy?.error && <p className="agent-message-error" role="alert">{agy.error}</p>}
              {agy?.state === "waiting" && agy.url ? (
                <form className="agent-agy-login" onSubmit={event => { event.preventDefault(); void agyAction("login/complete", "POST", { code: agyCode }); }}>
                  <a className="agent-primary agent-agy-auth-link" href={agy.url} target="_blank" rel="noreferrer">開啟 Google 登入 <ArrowUpRight size={14} /></a>
                  <label className="agent-field"><span>Google 授權碼</span>
                    <input type="password" autoComplete="off" value={agyCode} onChange={event => setAgyCode(event.target.value)} placeholder="授權碼或登入後返回網址" disabled={agyLoading} />
                  </label>
                  <div className="agent-inline-actions">
                    <button type="button" disabled={agyLoading} onClick={() => void agyAction("login", "DELETE")}>取消</button>
                    <button className="agent-primary" type="submit" disabled={!agyCode.trim() || agyLoading}>完成登入</button>
                  </div>
                </form>
              ) : agy?.state === "ready" ? (
                <>
                  <label className="agent-field"><span>模型</span>
                    <select aria-label="Antigravity 模型" value={agyModel} disabled={busy || agyLoading} onChange={event => chooseAgyModel(event.target.value)}>
                      {agy.models?.map(item => <option key={item.value} value={item.value}>{item.name}</option>)}
                    </select>
                  </label>
                  {Boolean(agy.efforts?.length) && <label className="agent-field"><span>推理程度</span>
                    <select aria-label="Antigravity 推理程度" value={agyEffort} disabled={busy || agyLoading} onChange={event => chooseAgyEffort(event.target.value)}>
                      {agy.efforts?.map(item => <option key={item.value} value={item.value}>{effortLabels[item.value] || item.name}</option>)}
                    </select>
                  </label>}
                  {agy.authMethod !== "api-key" && <button type="button" className="agent-clear-key" disabled={agyLoading || busy} onClick={() => void agyAction("logout")}>登出 Google</button>}
                </>
              ) : (
                <button className="agent-primary" disabled={agyLoading || busy} onClick={() => void agyAction("login")}>使用 Google 登入</button>
              )}
            </section>
          )}
          <details className="agent-settings-details">
            <summary>其他連線</summary>
            {["auto", "openai"].includes(settings.provider) && settingsField("openai_base_url", "OpenAI 相容 API 網址")}
            {settingsField("course_url", "Course Hub MCP 網址")}
            {settingsField("course_token", "Course Hub Token", "password")}
            {settings.configured?.course_token && (
              <button type="button" className="agent-clear-key" disabled={Boolean(pendingAction)} onClick={() => void clearSecret("course_token")}>
                清除已儲存的 Course Hub Token
              </button>
            )}
          </details>
          <button className="agent-primary" disabled={Boolean(pendingAction)} aria-busy={pendingAction === "settings"} onClick={() => void saveSettings()}>
            {pendingAction === "settings" ? "儲存中…" : saved ? (
              <>
                <Check size={15} />
                已儲存
              </>
            ) : (
              "儲存"
            )}
          </button>
          <div className="agent-settings-links">
            <button onClick={() => setView("memory")}>
              記憶<span>›</span>
            </button>
            <button onClick={() => setView("skills")}>
              技能<span>›</span>
            </button>
            <button onClick={() => setView("connections")}>
              工具連線<span>›</span>
            </button>
          </div>
        </div>
      )}
      {view === "courses" && (
        <div className="agent-scroll">
          <form
            className="agent-search"
            onSubmit={(event) => {
              event.preventDefault();
              void searchCourses();
            }}
          >
            <input
              aria-label="搜尋教材"
              placeholder="搜尋教材"
              value={courseQuery}
              onChange={(event) => setCourseQuery(event.target.value)}
            />
            <button type="submit" disabled={courseBusy}>
              {courseBusy ? (
                <Loader2 size={16} className="agent-spin" />
              ) : (
                "搜尋"
              )}
            </button>
          </form>
          {courseBusy && <p className="agent-empty-state" role="status">搜尋中…</p>}
          {courseSearched && !courseResults.length && <p className="agent-empty-state" role="status">沒有符合的教材</p>}
          {courseResults.map((source) => (
            <article key={source.id} className="agent-course-result">
              <header className="agent-course-heading">
                <a href={safeUrl(source.url)} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
                <button
                  onClick={() => void importLesson(source.id)}
                  disabled={!!addingCourse}
                  title="將整份教材加入筆記"
                  aria-label="加入筆記"
                >
                  {addingCourse?.id === source.id && !addingCourse.point ? (
                    <Loader2 size={16} className="agent-spin" />
                  ) : (
                    <FilePlus2 size={16} />
                  )}
                </button>
              </header>
              {source.excerpt && <p>{source.excerpt}</p>}
              <CoursePoints
                source={source}
                adding={addingCourse}
                onImport={importLesson}
              />
            </article>
          ))}
        </div>
      )}
      {view === "memory" && !viewLoading && !viewError && (
        <div className="agent-scroll">
          <form
            className="agent-memory-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (!memoryText.trim()) return;
              void runAction("memory", async () => {
                const content = memoryText.trim();
                const { id } = await request("/api/agent/memories", {
                  method: "POST",
                  body: JSON.stringify({ content }),
                });
                setMemoryText("");
                setMemories((previous) => [{ id, content }, ...previous]);
              });
            }}
          >
            <textarea
              aria-label="新增記憶"
              disabled={Boolean(pendingAction)}
              placeholder="希望助理記住的事"
              value={memoryText}
              onChange={(event) => setMemoryText(event.target.value)}
            />
            <button className="agent-primary" disabled={!memoryText.trim() || Boolean(pendingAction)} aria-busy={pendingAction === "memory"}>
              {pendingAction === "memory" ? "儲存中…" : "新增"}
            </button>
          </form>
          {memories.map((memory) => (
            <div className="agent-list-row" key={memory.id}>
              <p className="agent-grow">{memory.content}</p>
              <button
                aria-label="刪除記憶"
                disabled={Boolean(pendingAction)}
                onClick={() => void runAction("memory:" + memory.id, async () => {
                  await request("/api/agent/memories/" + memory.id, { method: "DELETE" });
                  setMemories((previous) => previous.filter((item) => item.id !== memory.id));
                })}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      {view === "skills" && !viewLoading && !viewError && (
        <div className="agent-scroll">
          {skillDraft ? (
            <form
              className="agent-skill-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (!skillDraft.name.trim()) return;
                void runAction("skill", async () => {
                  const draft = { ...skillDraft, name: skillDraft.name.trim() };
                  const { id } = await request("/api/agent/skills", {
                    method: "POST",
                    body: JSON.stringify(draft),
                  });
                  setSkills((previous) => [...previous.filter((item) => item.id !== id), { ...draft, id }]
                    .sort((a, b) => a.name.localeCompare(b.name, "zh-Hant")));
                  setSkillDraft(null);
                });
              }}
            >
              <label className="agent-field">
                <span>名稱</span>
                <input
                  disabled={Boolean(pendingAction)}
                  value={skillDraft.name}
                  onChange={(event) =>
                    setSkillDraft({ ...skillDraft, name: event.target.value })
                  }
                />
              </label>
              <label className="agent-field">
                <span>指令</span>
                <textarea
                  rows={12}
                  disabled={Boolean(pendingAction)}
                  value={skillDraft.content}
                  onChange={(event) =>
                    setSkillDraft({
                      ...skillDraft,
                      content: event.target.value,
                    })
                  }
                />
              </label>
              <div className="agent-inline-actions">
                <button type="button" disabled={Boolean(pendingAction)} onClick={() => setSkillDraft(null)}>
                  取消
                </button>
                <button
                  className="agent-primary"
                  disabled={!skillDraft.name.trim() || Boolean(pendingAction)}
                  aria-busy={pendingAction === "skill"}
                >
                  {pendingAction === "skill" ? "儲存中…" : "儲存"}
                </button>
              </div>
            </form>
          ) : (
            <>
              <button
                className="agent-primary"
                onClick={() =>
                  setSkillDraft({ name: "", content: "", enabled: true })
                }
              >
                <Plus size={15} />
                新增技能
              </button>
              {skills.map((skill) => (
                <div className="agent-list-row" key={skill.id}>
                  <label className="agent-skill-toggle"><input
                    type="checkbox"
                    aria-label={"啟用 " + skill.name}
                    checked={!!skill.enabled}
                    disabled={Boolean(pendingAction)}
                    onChange={(event) => {
                      const patch = { ...skill, enabled: event.target.checked };
                      void runAction("skill:" + skill.id, async () => {
                        await request("/api/agent/skills", { method: "POST", body: JSON.stringify(patch) });
                        setSkills((previous) => previous.map((item) => item.id === skill.id ? patch : item));
                      });
                    }}
                  /></label>
                  <button
                    className="agent-grow"
                    onClick={() => setSkillDraft(skill)}
                  >
                    {skill.name}
                  </button>
                  <button
                    aria-label={"刪除 " + skill.name}
                    disabled={Boolean(pendingAction)}
                    onClick={() => void runAction("skill:" + skill.id, async () => {
                      await request("/api/agent/skills/" + skill.id, { method: "DELETE" });
                      setSkills((previous) => previous.filter((item) => item.id !== skill.id));
                    })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      )}
      {view === "connections" && !viewLoading && !viewError && (
        <div className="agent-scroll">
          {connections.map((connection) => (
            <div className="agent-connection" key={connection.id}>
              <strong>{connection.name}</strong>
              <small>
                {connection.config.url || connection.config.command}
              </small>
              <div className="agent-inline-actions">
                <button
                  disabled={connectionStatus[connection.id] === "連線中…"}
                  onClick={async () => {
                    try {
                      setConnectionStatus((previous) => ({
                        ...previous,
                        [connection.id]: "連線中…",
                      }));
                      const result = await request(
                        "/api/agent/connections/" + connection.id + "/test",
                        { method: "POST", body: "{}" },
                      );
                      setConnectionStatus((previous) => ({
                        ...previous,
                        [connection.id]: result.tools.length + " 個工具",
                      }));
                    } catch (e: any) {
                      setConnectionStatus((previous) => ({
                        ...previous,
                        [connection.id]: e.message,
                      }));
                    }
                  }}
                >
                  測試連線
                </button>
                <button
                  aria-label={"刪除 " + connection.name}
                  disabled={Boolean(pendingAction)}
                  onClick={() => void runAction("connection:" + connection.id, async () => {
                    await request("/api/agent/connections/" + connection.id, { method: "DELETE" });
                    setConnections((previous) => previous.filter((item) => item.id !== connection.id));
                  })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              {connectionStatus[connection.id] && (
                <p role="status">{connectionStatus[connection.id]}</p>
              )}
            </div>
          ))}
          <form
            className="agent-connection-form"
            onSubmit={(event) => {
              event.preventDefault();
              void runAction("connection", async () => {
                const { name, url, token, command, args } = connectionDraft;
                const config = command
                  ? { command, args: args ? JSON.parse(args) : [] }
                  : { url, token };
                const { id } = await request("/api/agent/connections", {
                  method: "POST",
                  body: JSON.stringify({ name, config }),
                });
                const { token: _token, ...displayConfig } = config;
                setConnections((previous) => [...previous, { id, name, config: displayConfig, configured_token: Boolean(token) }]
                  .sort((a, b) => a.name.localeCompare(b.name, "zh-Hant")));
                setConnectionDraft({ name: "", url: "", token: "", command: "", args: "" });
              });
            }}
          >
            <label className="agent-field">
              <span>名稱</span>
              <input
                disabled={Boolean(pendingAction)}
                value={connectionDraft.name}
                onChange={(event) =>
                  setConnectionDraft({
                    ...connectionDraft,
                    name: event.target.value,
                  })
                }
              />
            </label>
            <label className="agent-field">
              <span>MCP 網址</span>
              <input
                type="url"
                disabled={Boolean(pendingAction)}
                value={connectionDraft.url}
                onChange={(event) =>
                  setConnectionDraft({
                    ...connectionDraft,
                    url: event.target.value,
                  })
                }
              />
            </label>
            <label className="agent-field">
              <span>Token</span>
              <input
                type="password"
                autoComplete="new-password"
                disabled={Boolean(pendingAction)}
                value={connectionDraft.token}
                onChange={(event) =>
                  setConnectionDraft({
                    ...connectionDraft,
                    token: event.target.value,
                  })
                }
              />
            </label>
            <details className="agent-settings-details">
              <summary>本機命令</summary>
              <label className="agent-field">
                <span>執行檔</span>
                <input
                  disabled={Boolean(pendingAction)}
                value={connectionDraft.command}
                  onChange={(event) =>
                    setConnectionDraft({
                      ...connectionDraft,
                      command: event.target.value,
                    })
                  }
                />
              </label>
              <label className="agent-field">
                <span>參數 JSON</span>
                <input
                  disabled={Boolean(pendingAction)}
                value={connectionDraft.args}
                  onChange={(event) =>
                    setConnectionDraft({
                      ...connectionDraft,
                      args: event.target.value,
                    })
                  }
                />
              </label>
            </details>
            <button
              className="agent-primary"
              disabled={
                Boolean(pendingAction) || !connectionDraft.name.trim() ||
                !(connectionDraft.url || connectionDraft.command)
              }
              aria-busy={pendingAction === "connection"}
            >
              {pendingAction === "connection" ? "儲存中…" : "新增連線"}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
export default AgentPanel;
