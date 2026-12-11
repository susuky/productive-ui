import NoteFind from "./components/NoteFind";
import { getFormatLocale } from "./lib/i18n";
import CaptureAttachment from "./components/CaptureAttachment";
import OfflineManager from "./components/OfflineManager";
import LanguageSelector from "./components/LanguageSelector";
import { t as uiText, useLocale } from "./lib/i18n";
import { chooseSaveDestination, type SaveDestination } from "./lib/saveFile";
import { downloadOfflineWorkspace, downloadWorkspaceWithLocalChanges, restoreWorkspaceCaptureDrafts, saveDisplayPreference, maintainOfflineWorkspace } from "./lib/offlineWorkspace";
import type { SearchPanelState } from "./components/SearchPanel";
import { importableCanvasFile } from "./lib/nativeCanvasImport";
import { discardImportUpload, importFailureMessage, uploadImportFiles, type ImportUploadFailure } from "./lib/importUpload";
import "./components/import-transfer.css";
import { expenseTargetFromId, expenseTargetId } from "./lib/expenseNavigation";
import "./components/note-list-order.css";
import KnowledgeDesk from "./components/KnowledgeDesk";
import WorkspaceDirectory from "./components/WorkspaceDirectory";
import NoteExportMenu from "./components/NoteExportMenu";
import NativeAppMenu from "./components/NativeAppMenu";
import "./components/active-workspace.css";
import { Compass } from "lucide-react";
import { useWorkspaceLayout, type EditorPane, type WorkspaceMode } from "./lib/useWorkspaceLayout";
import WorkspaceEditors, { WorkspaceModeMenu } from "./components/WorkspaceEditors";
import { resolveBlockTarget } from "./lib/blockIdentity";
import { Pin, PinOff } from "lucide-react";
import { prepareOpening, openingDatabaseIds, prefetchOpening, takePrefetchedOpening, loadDatabaseEditor, type OpeningData } from "./lib/workspaceOpening";
import WorkspaceMentions from "./components/WorkspaceMentions";
import DocumentEditors from "./components/DocumentEditors";
import DatabaseCreate from "./components/DatabaseCreate";
import { setLocalPreference } from "./lib/localPreference";
import { uuidv4 } from "lib0/random";
import { sessionLocked, sessionLockKey, sessionLockEvent, setSessionLocked } from "./lib/sessionLock";
import {
  Fragment,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Type,
  FileText,
  Inbox,
  Clock,
  Star,
  Network,
  PenTool,
  Plus,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  PanelLeft,
  PanelLeftClose,
  ArrowLeft,
  ChevronLeft,
  PanelRightClose,
  Maximize2,
  Minimize2,
  SquarePen,
  MoreHorizontal,
  History,
  Link2,
  List,
  Download,
  Upload,
  Trash2,
  Settings,
  Moon,
  Sun,
  X,
  Check,
  Folder,
  Tag,
  ArrowUpDown,
  Sparkles,
  Menu,
  CornerDownLeft,
  WifiOff,
  ListChecks,
  CircleHelp,
  PlayCircle,
  ArrowDownUp,
  CheckCircle2,
  CircleAlert,
  Columns2,
  CalendarDays,
  SlidersHorizontal,
  FolderSync,
  GripVertical,
  Archive,
} from "lucide-react";
import { copyText } from "./lib/copyText";
import { TrashScopeBar } from "./components/TrashScopeBar";
import { CaptureDraftStore, emptyCapture, readCaptureDrafts, type CaptureDraftBackup, type CaptureDraft } from "./lib/captureDraft";
import { splitCaptureText, captureTextBlocks } from "../shared/capture-text.mjs";
import { prepareLocalCapture, syncLocalCaptureNote } from "./lib/localCapture";
import { isComposingKey } from "./lib/keyboard";
import { internalNoteLink } from "./lib/internalNoteLinks";
import { expectCollabSnapshot, getCollab, setCollabName, localNoteSnapshot, connectCreatedNote, pauseCollab, flushCollab } from "./lib/collab";
import { localNote, localNotes, localNotesEvent, newLocalNote, rememberLocalNote, forgetLocalNote, type LocalNote, type GraphNoteLink } from "./lib/localNotes";
import {
  kindIcons,
  kindLabels,
  listExcerpt,
  noteDate,
  shortcutLabel,
  type NoteTab,
} from "./lib/workspaceNotes";
import { useWorkspaceTabs, type OpenMode } from "./lib/useWorkspaceTabs";
import {
  CommandPalette,
  type PaletteAction,
} from "./components/CommandPalette";
import DocumentTags from "./components/DocumentTags";
import { NoteTabs } from "./components/NoteTabs";
import SaveStatus from "./components/SaveStatus";
import DevicePresence from "./components/DevicePresence";
import { CourseLearningBar } from "./components/CourseLearning";
import PersonalTasks, { TaskReminderNotice } from "./components/PersonalTasks";
import DatabasePropertySyncNotice from "./components/DatabasePropertySyncNotice";
import NoteConnections from "./components/NoteConnections";
import type { GraphRange } from "./components/GraphView";
import { PageTrail, WorkspaceTree, type TrailItem } from "./components/WorkspaceNavigation";
import { DocumentTitle, NoteSurface } from "./components/NoteSurface";
import NoteIcon from "./components/NoteIcon";
import NotionImportReview, { type ImportReview, type ImportDecisions } from "./components/NotionImportReview";
import { NoteAppearanceControls, NoteAppearanceDialog } from "./components/NoteAppearance";
import { noteCover, openNoteAppearance } from "./lib/noteAppearance";
import FeatureBoundary from "./components/FeatureBoundary";
import type { SecondaryState } from "./components/SecondaryNote";
import "./components/reading-workflows.css";
import "./components/Settings.css";
import LinkHoverPreview from "./components/LinkHoverPreview";
const SecondaryNote = lazy(() => import("./components/SecondaryNote"));
const SearchPanel = lazy(() => import("./components/SearchPanel"));
const TemplatesPanel = lazy(() => import("./components/ReadingWorkflows").then(module => ({ default: module.TemplatesPanel })));
const WorkspacePresets = lazy(() => import("./components/ReadingWorkflows").then(module => ({ default: module.WorkspacePresets })));
const VaultPanel = lazy(() => import("./components/ReadingWorkflows").then(module => ({ default: module.VaultPanel })));
import { NoteRowMenu } from "./components/NoteRowMenu";
import { useContextMenu } from "./components/ContextMenu";
import NotebookPicker from "./components/NotebookPicker";
import NotebookSelect from "./components/NotebookSelect";
import { blockHeadings, type OutlineHeading } from "./lib/documentOutline";
import OutlineNavigation from "./components/OutlineNavigation";
import {
  api,
  getBootstrap,
  type Note,
  type Notebook,
  type NoteKind,
  type Bootstrap,
} from "./lib/api";
const VersionContent = lazy(() => import("./components/VersionContent"));
const RecordProperties = lazy(() => import("./components/RecordProperties"));
const ExpenseLedger = lazy(() => import("./components/ExpenseLedger"));
const editorModules = {
  document: () => import("./components/BlockEditor"),
  markdown: () => import("./components/MarkdownEditor"),
  html: () => import("./components/HtmlEditor"),
  canvas: () => import("./components/CanvasEditor"),
  database: loadDatabaseEditor,
};
const MarkdownEditor = lazy(editorModules.markdown);
const HtmlEditor = lazy(editorModules.html);
const CanvasEditor = lazy(editorModules.canvas);
const DatabaseEditor = lazy(editorModules.database);
const GraphView = lazy(() => import("./components/GraphView"));
const AgentPanel = lazy(() => import("./components/AgentPanel"));
const loadCourseMaterials = () => import("./components/CourseMaterials");
const CourseMaterials = lazy(loadCourseMaterials);
function preloadNoteEditor(note: Note) {
  const source = note.source || note.content?.source;
  const load = source?.provider === "coursehub" && source.file ? loadCourseMaterials : editorModules[note.kind];
  // Fetch the requested editor alongside note data, before the first workspace layout.
  void load().catch(() => {});
}
const mobileViewport = "(max-width: 760px)";
const tutorialLessons = [
  { get title() { return uiText("書櫃、資料列與檢視"); }, file: "tutorial-notion" },
  { get title() { return uiText("搜尋、編輯與整理"); }, file: "tutorial-workspace" },
  { get title() { return uiText("Markdown 與互動教材"); }, file: "tutorial-editors" },
  { get title() { return uiText("圖譜、白板與 AI 助理"); }, file: "tutorial-connections" },
];

type ImportProblem = { name: string; error: string; attachment_id?: string };
type ImportConfirmation = { decisions: ImportDecisions; notebookId: string };
type ImportRetry = { files: File[]; confirmation?: ImportConfirmation; uploadId?: string };
type TransferFeedback = {
  title: string;
  problems?: ImportProblem[];
  warnings?: ImportProblem[];
  retrying?: string;
  pending?: boolean;
  backupRetry?: { requestId?: string };
  importPhase?: "uploading" | "cancelling" | "applying";
  progress?: { loaded: number; total: number };
  importRetry?: ImportRetry;
  cancelUploadId?: string;
};
type BackupUpdate = {
  requestId: string; state: string; stage?: string; count?: number;
  missingCount?: number; missingAssets?: (string | { path: string })[];
  error?: string; downloadUrl?: string;
};

type Scope =
  | "all"
  | "inbox"
  | "recent"
  | "favorites"
  | "trash"
  | "notebook"
  | "tag"
  | "canvas";
type ListLocation = { scope: Scope; id: string };
const listSortKey = (scope: Scope, id = "") => scope === "notebook" || scope === "tag" ? scope + ":" + id : scope === "canvas" ? "kind:canvas" : scope;
function storedListSorts(): Record<string,string> {
  try {
    const values=JSON.parse(localStorage.getItem("kanso-list-sorts") || "{}") || {};
    const saved=JSON.parse(localStorage.getItem("kanso-navigation") || "null");
    const legacy=localStorage.getItem("kanso-sort");
    if (!Object.keys(values).length && legacy && legacy !== "updated" && saved?.scope) values[listSortKey(saved.scope,saved.id)]=legacy;
    return values;
  } catch { return {}; }
}
function noteListDate(note: Note, created = false) {
  return created ? note.list_created_at ?? note.created_at : note.list_updated_at ?? note.updated_at;
}
const scopeLabels: Record<string, string> = {
  get all() { return uiText("所有筆記"); },
  get inbox() { return uiText("收件匣"); },
  get recent() { return uiText("最近"); },
  get favorites() { return uiText("收藏"); },
  get trash() { return uiText("垃圾桶"); },
  get canvas() { return uiText("白板"); },
};
const emptyScopeText: Partial<Record<Scope, string>> = {
  get favorites() { return uiText("尚未收藏筆記"); },
  get recent() { return uiText("沒有最近開啟的筆記"); },
  get canvas() { return uiText("還沒有白板"); },
  get trash() { return uiText("垃圾桶是空的"); },
};
function listLocation(params: URLSearchParams): ListLocation | undefined {
  if (params.get("view") !== "list") return;
  const scope = params.get("scope");
  if (!scope) return;
  if (scope === "notebook" || scope === "tag") {
    const id = params.get("id");
    if (id) return { scope, id };
  } else if (Object.hasOwn(scopeLabels, scope)) return { scope: scope as Scope, id: "" };
}
type NoteFilter = { scope: Scope; notebookId: string; tag: string };
function matchesCategory(note: Note, { scope, notebookId, tag }: NoteFilter) {
  return (
    (scope === "trash" ? note.trashed : !note.trashed) &&
    (scope !== "favorites" || note.favorite) &&
    (scope !== "inbox" || note.notebook_id === "inbox") &&
    (scope !== "notebook" || (notebookId.startsWith("page-folder-")
      ? note.parentPageId === notebookId.slice(12)
      : note.notebook_id === notebookId && (notebookId.startsWith("notion-folder-") || (!note.parentPageId && (!note.notionRole || note.notionRole === "page"))))) &&
    (scope !== "tag" || note.tags?.includes(tag)) &&
    (scope !== "canvas" || note.kind === "canvas")
  );
}
function noteFromTab(tab: NoteTab): Note {
  return {
    ...tab,
    workspace_id: "",
    created_at: "",
    updated_at: tab.updated_at || "",
    excerpt: tab.excerpt || "",
    tags: tab.tags || [],
    favorite: !!tab.favorite,
    trashed: !!tab.trashed,
  };
}
function withNoteMetadata(note: Note, metadata: Note) {
  if (note.id !== metadata.id || metadata.updated_at < note.updated_at) return note;
  const { content, yjs_state, ...fields } = metadata;
  // A same-revision summary may come from an older offline cache. Preserve the
  // full note's navigation, including empty ancestry returned by a fresh read.
  const navigation = metadata.updated_at === note.updated_at && note.breadcrumbs !== undefined
    ? { notebook_id: note.notebook_id, breadcrumbs: note.breadcrumbs, parentPageId: note.parentPageId,
        children: note.children, record: note.record, notionRole: note.notionRole }
    : {};
  return { ...note, ...fields, ...navigation };
}
function Modal({
  open,
  onClose,
  title,
  children,
  className = "",
  headerActions,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  headerActions?: ReactNode;
}) {
  useLocale();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (open && ref.current && !ref.current.open) {
      ref.current.showModal();
      ref.current
        .querySelector<HTMLElement>("[data-initial-focus]")
        ?.focus({ preventScroll: true });
    } else if (!open && ref.current?.open) ref.current?.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={"modal " + className}
      onClose={(event) => {
        if (event.target === event.currentTarget && !event.currentTarget.open) onClose();
      }}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modal-inner">
        <header className="modal-header">
          <h2>{title}</h2>
          {headerActions}
          <button aria-label={uiText("關閉")} className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        {open ? children : null}
      </div>
    </dialog>
  );
}
function Loading({ excerpt }: { excerpt?: string }) {
  useLocale();
  return (
    <div className="loading-surface" role="status" aria-label={uiText("開啟筆記")}>
      <span className="sr-only">{uiText("開啟中")}</span>
      <div className="loading-document" aria-hidden="true">
        {excerpt && <p className="opening-excerpt">{excerpt}</p>}
        <span className="skeleton-line" />
        <span className="skeleton-line short" />
      </div>
    </div>
  );
}
function Resizer({
  name,
  controls,
  width,
  min,
  max,
  defaultWidth,
  onResize,
}: {
  name: string;
  controls: string;
  width: number;
  min: number;
  max: number;
  defaultWidth: number;
  onResize: (value: number) => void;
}) {
  useLocale();
  return (
    <div
      className="pane-resizer"
      role="separator"
      aria-label={name}
      aria-controls={controls}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(width)}
      aria-valuetext={Math.round(width) + " px"}
      title={name + uiText(" · 點兩下還原")}
      onDoubleClick={() => onResize(defaultWidth)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          onResize(
            (e.currentTarget.previousElementSibling?.getBoundingClientRect()
              .width || 220) + (e.key === "ArrowLeft" ? -16 : 16),
          );
        }
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        const width =
            e.currentTarget.previousElementSibling?.getBoundingClientRect()
              .width || 220,
          start = e.clientX;
        const move = (ev: PointerEvent) => onResize(width + ev.clientX - start),
          stop = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", stop);
            window.removeEventListener("pointercancel", stop);
          };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", stop);
        window.addEventListener("pointercancel", stop);
      }}
    />
  );
}
function graphRangeFromAddress(params: URLSearchParams): GraphRange {
  const value = Number(params.get("depth"));
  const depth = [1, 2, 3].includes(value) ? value : 0;
  return { depth, root: depth ? params.get("root") || params.get("note") || undefined : undefined };
}
const captureOpenKey = "kanso-quick-capture-open";

export default function App() {
  useLocale();
  const [requiresAuth, setRequiresAuth] = useState(sessionLocked),
    [accessCode, setAccessCode] = useState(""),
    [authBusy, setAuthBusy] = useState(false),
    [displayName, setDisplayName] = useState(
      localStorage.getItem("kanso-name") || "使用者",
    );
  useEffect(() => maintainOfflineWorkspace(), []);
  const [boot, setBoot] = useState<Bootstrap | null>(null),
    [notes, setNotes] = useState<Note[]>([]),
    [total, setTotal] = useState(0),
    [notebooks, setNotebooks] = useState<Notebook[]>([]),
    [active, setActive] = useState<Note | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const authMethod = boot?.authMethod || localStorage.getItem("kanso-auth-method") || "token";
  const [scope, setScope] = useState<Scope>("all"),
    [notebookId, setNotebookId] = useState(""),
    [tag, setTag] = useState(""),
    [query, setQuery] = useState(""),
    [listFilterOpen, setListFilterOpen] = useState(false),
    [sort, setSort] = useState("created"),
    [includeArchive, setIncludeArchive] = useState(false),
    [browseOnly,setBrowseOnly]=useState(false),
    [knowledgeDesk, setKnowledgeDesk] = useState(false),
    [expenseRequest, setExpenseRequest] = useState<{ databaseId: string; rowId: string; properties?: Record<string, unknown> } | null>(null),
    [deskReading, setDeskReading] = useState(() => Boolean(history.state?.fromDesk)),
    [graph, setGraph] = useState(false),
    [graphLocation, setGraphLocation] = useState<GraphRange & { entry: number }>({ depth: 0, entry: 0 }),
    [courseLibrary, setCourseLibrary] = useState(false),
    [tasksView, setTasksView] = useState(false),
    [courseLibraryMounted, setCourseLibraryMounted] = useState(false),
    [wideListShown, setWideListShown] = useState(false),
    [agent, setAgent] = useState(false),
    [agentStandalone, setAgentStandalone] = useState(false),
    [agentSelection, setAgentSelection] = useState(""),
    [compact, setCompact] = useState(() => matchMedia(mobileViewport).matches),
    [mobileDetail, setMobileDetail] = useState(false),
    [mobileNav, setMobileNav] = useState(false);
  const { layout, setLayout, navHidden, setNavHidden, listHidden, setListHidden, focusMode, setFocusMode,
    navWidth, setNavWidth, listWidth, setListWidth, headerCollapsed, setHeaderCollapsed,
    editorPanes, setEditorPanes, splitDirection, setSplitDirection, paneSizes, setPaneSizes,
    mobilePane, setMobilePane, panel, setPanel, panelWidth, setPanelWidth, sidePeekWidth, setSidePeekWidth, pinnedContext, setPinnedContext } = useWorkspaceLayout();
  const [materialToolbarHost, setMaterialToolbarHost] = useState<HTMLDivElement | null>(null);
  const [contextDepth, setContextDepth] = useState(1);
  const contextNote = pinnedContext || active;
  const workspaceMode: WorkspaceMode = focusMode ? "write" : panel === "graph" ? "graph" : panel === "links" ? "research" : editorPanes.length ? "compare" : "browse";
  const [themePref, setThemePref] = useState<"light" | "dark" | "system">(() => {
      const saved = localStorage.getItem("kanso-theme");
      return saved === "dark" || saved === "system" ? saved : "light";
    }),
    [systemDark, setSystemDark] = useState(() =>
      matchMedia("(prefers-color-scheme: dark)").matches,
    );
  const theme: "light" | "dark" =
    themePref === "system" ? (systemDark ? "dark" : "light") : themePref;
  const setTheme = useCallback((next: "light" | "dark" | "system") => {
    document.documentElement.classList.add("theme-switching");
    setThemePref(next);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.documentElement.classList.remove("theme-switching"),
      ),
    );
  }, []);
  const [capture, setCapture] = useState(false),
    [captureDraft, setCaptureDraft] = useState<CaptureDraft>(emptyCapture),
    [storedCapture, setStoredCapture] = useState(false),
    [captureError, setCaptureError] = useState(""),
    [captureBusy, setCaptureBusy] = useState(false),
    [shareDraft, setShareDraft] = useState(""),
    [command, setCommand] = useState(false),
    [commandNewTab, setCommandNewTab] = useState(false),
    [moveNotes, setMoveNotes] = useState<{ ids: string[]; current?: string } | null>(null),
    [chooseNotebookParent, setChooseNotebookParent] = useState(false),
    [renameNote, setRenameNote] = useState<{ id: string; title: string } | null>(null),
    [editingTags, setEditingTags] = useState(""),
    [jump, setJump] = useState<{ id: string; block: string } | null>(null),
    [opening, setOpening] = useState(false),
    [documentHost, setDocumentHost] = useState<HTMLDivElement | null>(null),
    [copiedNote, setCopiedNote] = useState(""),
    [settings, setSettings] = useState(false),
    [tutorials, setTutorials] = useState(false),
    [courseMaterials, setCourseMaterials] = useState<{ file: string; path?: string; sourceId?: string; lessonId?: string } | null>(null),
    [coursePreviewRevision, setCoursePreviewRevision] = useState(0),
    [courseNotes, setCourseNotes] = useState(false),
    [tutorialIndex, setTutorialIndex] = useState(0),
    [transferFeedback, setTransferFeedback] = useState<TransferFeedback | null>(null),
    [newNotebook, setNewNotebook] = useState(false),
    [notebookName, setNotebookName] = useState(""),
    [notebookParent, setNotebookParent] = useState(""),
    [renamingNotebook, setRenamingNotebook] = useState(""),
    [confirmDeleteNotebook, setConfirmDeleteNotebook] = useState(false),
    [confirmPermanentDelete, setConfirmPermanentDelete] = useState(""),
    [savingSnapshot, setSavingSnapshot] = useState(false),
    [workspaceDragOver, setWorkspaceDragOver] = useState(false),
    [captureDragOver, setCaptureDragOver] = useState(false);
  // A native image drag may advertise Files even though it started in Kanso.
  const localDrag = useRef(false);
  const dropHintTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function clearDropHint() {
    clearTimeout(dropHintTimer.current);
    setWorkspaceDragOver(false);
    setCaptureDragOver(false);
  }
  function showDropHint() {
    clearTimeout(dropHintTimer.current);
    setWorkspaceDragOver(true);
    // Native drags may disappear into an iframe or be cancelled by the OS,
    // without sending dragend to this document.
    dropHintTimer.current = setTimeout(clearDropHint, 900);
  }
  useEffect(() => {
    const start = () => { localDrag.current = true; clearDropHint(); };
    const finish = () => { localDrag.current = false; clearDropHint(); };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") finish(); };
    const pointer = (event: PointerEvent) => {
      if (!(event.target instanceof Element && event.target.closest(".workspace-drop-card button"))) finish();
    };
    const leave = (event: DragEvent) => {
      if (!event.relatedTarget && (event.clientX <= 0 || event.clientY <= 0 ||
        event.clientX >= innerWidth || event.clientY >= innerHeight)) clearDropHint();
    };
    const hidden = () => { if (document.hidden) finish(); };
    document.addEventListener("dragstart", start, true);
    // Capture runs even when the editor consumes a drop.
    document.addEventListener("drop", clearDropHint, true);
    document.addEventListener("dragend", finish, true);
    document.addEventListener("dragleave", leave, true);
    document.addEventListener("pointerdown", pointer, true);
    document.addEventListener("keydown", key, true);
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("blur", finish);
    return () => {
      clearTimeout(dropHintTimer.current);
      document.removeEventListener("dragstart", start, true);
      document.removeEventListener("drop", clearDropHint, true);
      document.removeEventListener("dragend", finish, true);
      document.removeEventListener("dragleave", leave, true);
      document.removeEventListener("pointerdown", pointer, true);
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("blur", finish);
    };
  }, []);
  function workspaceFileDrag(event: { dataTransfer: DataTransfer; target: EventTarget | null; defaultPrevented: boolean }) {
    return !localDrag.current && !event.defaultPrevented &&
      event.dataTransfer.types.includes("Files") &&
      !event.dataTransfer.types.some(type => type.startsWith("kanso/") || type.startsWith("application/x-kanso")) &&
      !(event.target instanceof Element && event.target.closest(".bn-editor, .markdown-source, .cm-editor, [contenteditable=true], dialog[open], .capture-dropzone, .modal"));
  }

  const [importReview, setImportReview] = useState<{
    files: File[]; reviews: ImportReview[]; notebookId: string; error?: string;
  } | null>(null);
  const [importReviewBusy, setImportReviewBusy] = useState(false);
  const importRequest = useRef<{ controller: AbortController; phase: "uploading" | "cancelling" | "applying" } | null>(null);
  const [searchPanel, setSearchPanel] = useState<{query: string; savedId?: string} | null>(null);
  const searchPanelState = useRef<SearchPanelState | null>(null);
  const [offlineManager, setOfflineManager] = useState(false);
  const [templatesPanel, setTemplatesPanel] = useState(false);
  const [workspacesPanel, setWorkspacesPanel] = useState(false);
  const [vaultPanel, setVaultPanel] = useState(false);
  const [secondary, setSecondary] = useState<SecondaryState | null>(null);
  const [databaseCreate, setDatabaseCreate] = useState<{parentPageId?:string;notebookId?:string}|null>(null);
  useEffect(() => {
    const open = (event: Event) => {
      const detail = (event as CustomEvent<SecondaryState>).detail;
      if (!detail?.id) return;
      event.preventDefault(); void openSecondary({ id: detail.id, mode: detail.mode === "split" ? "split" : detail.mode === "center" ? "center" : "side", block: detail.block });
    };
    window.addEventListener("kanso:open-note-preview", open);
    return () => window.removeEventListener("kanso:open-note-preview", open);
  }, []);
  const [appearanceTarget, setAppearanceTarget] = useState<{note: Note; field: "icon" | "cover"; notebook?: boolean} | null>(null);
  useEffect(() => {
    let sequence = 0, live = true;
    const open = (event: Event) => {
      const detail = (event as CustomEvent<{id: string; field: "icon" | "cover"}>).detail;
      if (!detail?.id || !["icon", "cover"].includes(detail.field)) return;
      event.preventDefault();
      const request = ++sequence;
      void api<Note>("/notes/" + encodeURIComponent(detail.id)).then(note => {
        if (live && request === sequence) setAppearanceTarget({ note, field: detail.field });
      }).catch(reason => { if (live && request === sequence) report(reason); });
    };
    window.addEventListener("kanso:open-note-appearance", open);
    return () => { live = false; window.removeEventListener("kanso:open-note-appearance", open); };
  }, []);
  const [listDrop, setListDrop] = useState<{id:string;placement:"before"|"after"}|null>(null);
  const [listDragging, setListDragging] = useState("");
  const scopedSorts = useRef(storedListSorts());
  function rememberListSort(value:string) {
    scopedSorts.current = {...scopedSorts.current, [listSortKey(scope,listId)]:value};
    setLocalPreference("kanso-list-sorts", JSON.stringify(scopedSorts.current));
    setSort(value);
  }
  function listSortFor(next:Scope,id:string,book?:Notebook,settings=boot?.settings) {
    const key=listSortKey(next,id);
    return scopedSorts.current[key] || (settings?.noteListOrder?.[key]?.length ? "manual" : book?.page || book?.notionRoot ? "source" : "created");
  }
  const rowContext = useContextMenu<Note>();
  const rowMenu = rowContext.target ? { ...rowContext.target, note: rowContext.target.value } : null;
  const [selected, setSelected] = useState<Set<string>>(new Set()),
    [selecting, setSelecting] = useState(false),
    [backlinks, setBacklinks] = useState<any>({ linked: [], unlinked: [], related: [] }),
    [versions, setVersions] = useState<any[]>([]),
    [version, setVersion] = useState<any>(null),
    [panelLoading, setPanelLoading] = useState(false),
    [panelError, setPanelError] = useState(""),
    [panelRetry, setPanelRetry] = useState(0),
    [versionSelection, setVersionSelection] = useState<any>(null),
    [versionLoading, setVersionLoading] = useState(false),
    [versionError, setVersionError] = useState(""),
    [restoringVersion, setRestoringVersion] = useState(false),
    [linkingMention, setLinkingMention] = useState(""),
    [outline, setOutline] = useState<OutlineHeading[]>([]),
    [treeDisclosure, setTreeDisclosure] = useState<Record<string, boolean>>({}),
    [scrollTop, setScrollTop] = useState(0),
    [listHeight, setListHeight] = useState(700),
    [online, setOnline] = useState(navigator.onLine),
    [newMenu, setNewMenu] = useState(false),
    [dropNotebook, setDropNotebook] = useState(""),
    [tagsExpanded, setTagsExpanded] = useState(() => localStorage.getItem("kanso-tags-expanded") === "true"),
    [fontSize, setFontSize] = useState(
      +(localStorage.getItem("kanso-font-size") || 17),
    ),
    [preferredNotebook, setDefaultNotebook] = useState(
      localStorage.getItem("kanso-default-notebook") || "inbox",
    );
  const [shortcuts, setShortcuts] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("kanso-shortcuts") ||
          '{"new":"Ctrl+N","capture":"Ctrl+Shift+Space","command":"Ctrl+K"}',
      );
    } catch {
      return { new: "Ctrl+N", capture: "Ctrl+Shift+Space", command: "Ctrl+K" };
    }
  });
  const [shortcutError, setShortcutError] = useState("");
  const [metadataSaving, setMetadataSaving] = useState(0);
  const [titlePending, setTitlePending] = useState(false);
  const [htmlPending, setHtmlPending] = useState(false);
  const [initialFailedSaves] = useState(() => {
    try {
      const saved = localStorage.getItem("kanso-unsaved-metadata") || sessionStorage.getItem("kanso-unsaved-metadata") || "[]";
      localStorage.setItem("kanso-unsaved-metadata", saved);
      sessionStorage.removeItem("kanso-unsaved-metadata");
      return new Map<string, Partial<Note>>(JSON.parse(saved));
    } catch { return new Map<string, Partial<Note>>(); }
  });
  const failedSaves = useRef(initialFailedSaves);
  const failedMetadataIds = useRef(new Set(initialFailedSaves.keys()));
  const [metadataDraftCount, setMetadataDraftCount] = useState(initialFailedSaves.size);
  const [localNoteCount, setLocalNoteCount] = useState(() => localNotes().length);
  const localNoteWrites = useRef<Promise<void> | null>(null);
  const metadataWrites = useRef(new Map<string, Promise<Note | undefined>>());
  const [failedSaveCount, setFailedSaveCount] = useState(initialFailedSaves.size);
  const metadataLocalErrors = useRef(new Set<string>());
  const [metadataLocalErrorCount, setMetadataLocalErrorCount] = useState(0);
  const [detailError, setDetailError] = useState<{ id: string; block?: string; message: string; summary?: Note } | null>(null);
  const wideWorkspace = knowledgeDesk || graph || courseLibrary || tasksView;
  const agentDocked = agent && !agentStandalone;
  const effectiveListHidden = agentDocked || (wideWorkspace ? !wideListShown : !browseOnly && (listHidden || deskReading));
  useEffect(() => setHtmlPending(false), [active?.id]);
  const hasNotionLibrary = useRef(false);
  const catalogs = useRef<{ all: Map<string, Note> | null; trash: Map<string, Note> | null }>({
    all: null,
    trash: null,
  });
  const bootstrapStates = useRef(new Map<string, { updatedAt: string; state: string }>());
  const workspaceNeedsRefresh = useRef(!navigator.onLine);
  const currentNotes = useRef(notes);
  currentNotes.current = notes;
  const listVisible = !effectiveListHidden && (!compact || !mobileDetail);
  const listVisibleRef = useRef(listVisible);
  listVisibleRef.current = listVisible;
  const scrollAnchor = useRef<{ id: string; top: number; inset: number } | null>(null);
  const listRequest = useRef<AbortController | null>(null),
    detailRequest = useRef<AbortController | null>(null),
    versionRequest = useRef<AbortController | null>(null);
  const detailRevisions = useRef(new Map<string, string>());
  const cache = useRef(new Map<string, Note>()),
    activeId = useRef(""),
    activeMetadata = useRef<Note | null>(null),
    deferredNote = useRef<{ id: string; block?: string; summary?: Note } | null>(null),
    listRef = useRef<HTMLDivElement>(null),
    importRef = useRef<HTMLInputElement>(null),
    captureFileRef = useRef<HTMLInputElement>(null),
    captureStore = useRef<CaptureDraftStore | null>(null),
    captureVisible = useRef(false),
    captureOpening = useRef(false),
    captureDraftWrites = useRef<Promise<void>>(Promise.resolve()),
    savedCaptureFiles = useRef<File[] | null>(null),
    panelTrigger = useRef<HTMLElement | null>(null),
    panelClose = useRef<HTMLButtonElement>(null),
    pendingTitle = useRef<{
      id: string;
      value: string;
      timer: ReturnType<typeof setTimeout>;
    } | null>(null),
    searchRun = useRef(0),
    openRun = useRef(0),
    navigationRun = useRef(0),
    keyAction = useRef<any>({});
  const readingCaptureRef = useRef<(() => void) | null>(null);
  const htmlFlushRef = useRef<(() => Promise<void>) | null>(null);
  const secondaryFlushRef = useRef<(() => Promise<void>) | null>(null);
  const paneFlushes = useRef(new Map<string, { current: (() => Promise<void>) | null }>());
  const paneTransitions = useRef(new Map<string, number>());
  function paneFlush(key: string) {
    if (!paneFlushes.current.has(key)) paneFlushes.current.set(key, { current: null });
    return paneFlushes.current.get(key)!;
  }
  function beginPaneTransition(key: string) {
    const request = (paneTransitions.current.get(key) || 0) + 1;
    paneTransitions.current.set(key, request);
    return () => paneTransitions.current.get(key) === request;
  }
  async function flushEditors() {
    await htmlFlushRef.current?.(); await secondaryFlushRef.current?.();
    await Promise.all(editorPanes.map(pane => paneFlushes.current.get(pane.key)?.current?.()));
  }
  const secondaryOpening = useRef(0);
  function beginSecondaryTransition() {
    const request = ++secondaryOpening.current;
    return () => request === secondaryOpening.current;
  }
  async function openSecondary(next: SecondaryState) {
    const current = beginSecondaryTransition();
    try {
      const target = next.block ? await resolveBlockTarget(next.id, next.block) : { noteId: next.id, blockId: next.block };
      if (!current()) return;
      next = { ...next, id: target.noteId, block: target.blockId };
      if (next.mode === "split") {
        if (wideWorkspace || !mobileDetail || !active || deferredNote.current) {
          await openNote(activeId.current || deferredNote.current?.id || next.id);
          if (!current()) return;
        }
        setGraph(false); setCourseLibrary(false); setTasksView(false);
        setMobileDetail(true); setMobileNav(false); setAgent(false);
        if (compact) setPanel("");
        const key = uuidv4();
        setEditorPanes(previous => [...previous, { ...next, key, pinned: true }]);
        setPaneSizes([]); setMobilePane(key); setFocusMode(false);
        return;
      }
      await secondaryFlushRef.current?.();
      if (current()) setSecondary(next);
    } catch (reason) { report(reason); }
  }
  function closeEditorPane(key: string) {
    setEditorPanes(previous => previous.filter(pane => pane.key !== key));
    setPaneSizes([]); setMobilePane("primary");
    paneFlushes.current.delete(key); paneTransitions.current.delete(key);
  }
  const tabs = useWorkspaceTabs();
  const notebookNames = useMemo(
    () => new Map(notebooks.map((n) => [n.id, n.name])),
    [notebooks],
  );
  const booksById = useMemo(() => new Map(notebooks.map((book) => [book.id, book])), [notebooks]);
  const defaultNotebook = booksById.has(preferredNotebook) ? preferredNotebook : "inbox";
  const listId = scope === "notebook" ? notebookId : scope === "tag" ? tag : "";
  const defaultCreateKind: NoteKind = scope === "canvas" && !wideWorkspace && (!mobileDetail || active?.kind === "canvas") ? "canvas" : "document";
  const createDestination = knowledgeDesk ? defaultNotebook : scope === "notebook" ? notebookId : scope === "inbox" ? "inbox" : defaultNotebook;
  const createLabel = defaultCreateKind === "canvas" ? uiText("新增白板") : booksById.get(createDestination)?.page ? uiText("新增子頁") : uiText("新增筆記");
  const captureNotebook = booksById.has(captureDraft.notebookId) ? captureDraft.notebookId : defaultNotebook;
  const { text: captureText, files: captureFiles, url: captureUrl, title: captureTitle } = captureDraft;
  const hasCaptureDraft = captureStore.current || shareDraft
    ? Boolean(captureText.trim() || captureTitle.trim() || captureUrl.trim() || captureFiles.length)
    : storedCapture;
  const captureLabel = uiText("快速記錄") + (hasCaptureDraft ? " · " + uiText("草稿") : "");
  useEffect(() => {
    let active = true;
    void readCaptureDrafts().then(drafts => {
      if (active) setStoredCapture(drafts.some(draft => draft.prefix === "kanso:quick-capture" && (draft.data.text.trim() || draft.files.length)));
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const captureWebPage = !captureFiles.length && !captureUrl && /^https?:\/\/\S+$/i.test(captureText.trim());
  const booksByPage = useMemo(() => new Map(notebooks.flatMap((book) => book.page ? [[book.page.id, book] as const] : [])), [notebooks]);
  const selectedBook = scope === "notebook" ? booksById.get(notebookId) : undefined;
  const sourceList = !!(selectedBook?.notionRoot || selectedBook?.page);
  // Only explicit tree disclosure actions expand a workspace.
  const collapsed = useMemo(() => new Set(notebooks.filter(book => !treeDisclosure[book.id]).map(book => book.id)), [notebooks, treeDisclosure]);
  const allNotes = useMemo(() => {
    const m = new Map((boot?.notes || []).map((n) => [n.id, n]));
    for (const n of notes) m.set(n.id, n);
    if (active) m.set(active.id, active);
    return [...m.values()];
  }, [boot?.notes, notes, active?.id, active?.title, active?.updated_at, active?.kind, active?.notebook_id, active?.trashed, active?.favorite, active?.icon, active?.cover, active?.coverPosition, active?.fontStyle, active?.smallText, active?.pageFullWidth]);
  const allNotesById=useMemo(()=>new Map(allNotes.map(note=>[note.id,note])),[allNotes]);
  const tagNames = useMemo(() => boot?.tags
    ? boot.tags.map((entry) => entry.name).sort((a, b) => a.localeCompare(b, "zh-Hant"))
    : [...new Set(allNotes.flatMap((note) => note.tags || []))],
  [boot?.tags, allNotes]);
  const courseSource = active?.source || active?.content?.source;
  const hasCourseMaterial = courseSource?.provider === "coursehub" && Boolean(courseSource.file);
  const readingCourse = hasCourseMaterial && !courseNotes;
  const hasExpenseLedger = Boolean((active?.expenseLedger || active?.content?.expenseLedger)?.databaseId);
  const readingExpense = hasExpenseLedger;
  const report = (e: any) => {
    if (e.status === 401) setRequiresAuth(true);
    else setError(e.message || String(e));
  };
  function cacheNote(n: Note) {
    cache.current.delete(n.id);
    cache.current.set(n.id, n);
    while (cache.current.size > 20) {
      const first = cache.current.keys().next().value!;
      cache.current.delete(first);
      detailRevisions.current.delete(first);
    }
  }
  const listQuery = useMemo(() => {
    const params = new URLSearchParams({
      limit: "500",
      presentation: "pages",
      scope: ["notebook", "tag", "canvas"].includes(scope) ? "all" : scope,
      q: query,
      ...(query.trim() ? { search_expenses: "1", context: "blocks" } : {}),
      sort,
      ...(includeArchive && query.trim() ? {include_archived:"true"} : {}),
    });
    if (scope === "notebook") params.set("notebook_id", notebookId);
    if (scope === "tag") params.set("tag", tag);
    if (scope === "canvas") params.set("kind", "canvas");
    return params.toString();
  }, [scope, notebookId, tag, query, sort, includeArchive]);
  const [displayedQuery, setDisplayedQuery] = useState(listQuery);
  const initialListLoaded = useRef(false);
  const [listError, setListError] = useState<{ query: string; message: string; more?: boolean } | null>(null);
  const [pageLoading, setPageLoading] = useState(false);
  const listFailure = listError?.query === listQuery ? listError : null;
  const localRows = useMemo(() => {
    if (displayedQuery === listQuery || query) return null;
    const book = scope === "notebook" ? booksById.get(notebookId) : undefined;
    const children = book?.rootPages || book?.childPages;
    if (book && children) {
      return children.map(page => allNotesById.get(page.id)
        || noteFromTab({ ...page, notebook_id: notebookId }));
    }
    const catalog = catalogs.current[scope === "trash" ? "trash" : "all"];
    return catalog
      ? [...catalog.values()].filter((note) => matchesCategory(note, { scope, notebookId, tag }))
      : null;
  }, [displayedQuery, listQuery, notes, scope, notebookId, tag, query, booksById, allNotes]);
  const listRows = localRows ?? (displayedQuery === listQuery ? notes : []);
  const listTotal = localRows?.length ?? total;
  const listMatchesQuery = displayedQuery === listQuery || localRows !== null;
  const pageRequest = useRef<AbortController | null>(null),
    filterRef = useRef({ scope, notebookId, tag, query, listQuery });
  filterRef.current = { scope, notebookId, tag, query, listQuery };
  function rememberCatalog(scope: "all" | "trash", rows: Note[], total: number) {
    catalogs.current[scope] = rows.length === total && (scope === "trash" || !hasNotionLibrary.current)
      ? new Map(rows.map((note) => [note.id, note]))
      : null;
  }
  function rememberBootstrap(data: Bootstrap) {
    localStorage.setItem("kanso-auth-method", data.authMethod || "token");
    const local = localNotes().filter((note) => !data.notes.some((item) => item.id === note.id));
    data.notes = [...local, ...data.notes];
    if (local.length && data.counts) data.counts = { ...data.counts, all: (data.counts.all || 0) + local.filter((note) => !note.trashed).length };
    hasNotionLibrary.current = data.notebooks.some((book) => book.notionRoot);
    const states = new Map<string, { updatedAt: string; state: string }>();
    data.notes = data.notes.map((note) => {
      if (!note.yjs_state) return note;
      const { yjs_state, ...summary } = note;
      states.set(note.id, { updatedAt: note.updated_at, state: yjs_state });
      return summary;
    });
    bootstrapStates.current = states;
    rememberCatalog("all", data.notes, data.counts?.all);
    rememberCatalog("trash", [], data.counts?.trash);
  }
  function rememberMetadata(note: Note) {
    const { content, yjs_state, ...summary } = note;
    catalogs.current[note.trashed ? "all" : "trash"]?.delete(note.id);
    catalogs.current[note.trashed ? "trash" : "all"]?.set(note.id, summary);
  }
  function showServerNote(note: Note, previous: Note | null) {
    const draft = failedSaves.current.get(note.id);
    // A save acknowledgement may canonicalize whitespace. Preserve the active native edit until blur.
    const titleEditing = document.activeElement?.matches(".note-primary .document-title");
    return { ...note, ...draft, ...((pendingTitle.current?.id === note.id || titleEditing) && previous?.id === note.id ? { title: previous.title } : {}) };
  }
  function syncSummaries(rows: Note[]) {
    return rows.map((row) => {
      const cached = cache.current.get(row.id);
      const known = activeId.current === row.id ? activeMetadata.current : cached;
      const note = { ...(known && known.updated_at > row.updated_at ? withNoteMetadata(row, known) : row), ...failedSaves.current.get(row.id) };
      if (cached) cache.current.set(note.id, withNoteMetadata(cached, note));
      tabs.updateNote(note);
      rememberMetadata(note);
      if (activeId.current === note.id) {
        activeMetadata.current = note;
        setActive((old) => old?.id === note.id ? showServerNote(withNoteMetadata(old, note), old) : old);
      }
      return note;
    });
  }
  function acceptDetail(note: Note, atRequest?: Note | null) {
    if (note.yjs_state) detailRevisions.current.set(note.id, note.updated_at);
    const current = activeId.current === note.id ? activeMetadata.current : cache.current.get(note.id);
    if (current && (current.updated_at > note.updated_at || (atRequest !== undefined && current !== atRequest))) {
      note = withNoteMetadata(note, current);
    }
    cacheNote(note);
    rememberMetadata(note);
    tabs.updateNote(note);
    if (activeId.current === note.id) {
      activeMetadata.current = note;
      setActive((old) => showServerNote(note, old));
    }
    return note;
  }
  function rememberResult(rows: Note[], total: number) {
    const { scope, query } = filterRef.current;
    if (!query && (scope === "all" || scope === "trash")) rememberCatalog(scope, rows, total);
  }
  async function signIn() {
    if (authMethod === "google") { location.assign("/auth/login"); return; }
    setAuthBusy(true);
    setError("");
    try {
      await api("/auth", {
        method: "POST",
        body: JSON.stringify({ token: accessCode }),
      });
      await setSessionLocked(false);
      location.reload();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setAuthBusy(false);
    }
  }
  async function signOut() {
    setRequiresAuth(true);
    setError("");
    await setSessionLocked(true);
    try {
      await pauseCollab();
      if (authMethod === "google") {
        const response = await fetch("/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        if (!response.ok) throw new Error(uiText("登出未完成，請再試一次"));
        const result = await response.json();
        location.assign(result.logoutUrl);
      } else await api("/auth/logout", { method: "POST", body: "{}" });
    } catch (e) { report(e); }
  }
  useEffect(() => {
    const lock = () => {
      if (!sessionLocked()) return;
      setRequiresAuth(true);
      setError("");
      detailRequest.current?.abort();
      listRequest.current?.abort();
      pageRequest.current?.abort();
      void pauseCollab().catch(report);
    };
    const storage = (event: StorageEvent) => { if (event.key === sessionLockKey) lock(); };
    window.addEventListener("storage", storage);
    window.addEventListener(sessionLockEvent, lock);
    return () => {
      window.removeEventListener("storage", storage);
      window.removeEventListener(sessionLockEvent, lock);
    };
  }, []);
  useEffect(() => {
    const name = boot?.settings?.displayName;
    if (typeof name === "string") { setDisplayName(name); setCollabName(name); }
  }, [boot?.settings?.displayName]);
  const refresh = useCallback(async (afterReconnect = false) => {
    try {
      const data = await getBootstrap();
      rememberBootstrap(data);
      data.notes = syncSummaries(data.notes);
      setBoot(data);
      setNotebooks(data.notebooks);
      const id = activeId.current;
      if (afterReconnect && id && !data.notes.some((note) => note.id === id)) {
        const detail = await api<Note>("/notes/" + encodeURIComponent(id) + "?yjs=1");
        acceptDetail(detail);
      }
    } catch (e) {
      report(e);
    }
  }, []);
  const loadList = useCallback(async (loadedCount = 0) => {
    if (filterRef.current.listQuery !== listQuery) return;
    const params = new URLSearchParams(listQuery);
    if (loadedCount > Number(params.get("limit"))) params.set("limit", String(loadedCount));
    const run = ++searchRun.current;
    listRequest.current?.abort();
    pageRequest.current?.abort();
    pageRequest.current = null;
    setPageLoading(false);
    const request = new AbortController();
    listRequest.current = request;
    setListError(null);
    try {
      const r = await api<{ notes: Note[]; total: number }>("/notes?" + params, { signal: request.signal });
      if (request.signal.aborted || run !== searchRun.current || filterRef.current.listQuery !== listQuery) return;
      const local = localNotes().filter((note) => matchesCategory(note, filterRef.current)
        && (!filterRef.current.query || (note.title + " " + note.excerpt).toLocaleLowerCase().includes(filterRef.current.query.toLocaleLowerCase()))
        && !r.notes.some((item) => item.id === note.id));
      const rows = syncSummaries([...local, ...r.notes]);
      r.total += local.length;
      rememberResult(rows, r.total);
      const list = listRef.current;
      if (loadedCount && list?.scrollTop) {
        const row = Array.from(list.querySelectorAll<HTMLElement>(".note-row")).find(
          (item) => item.offsetTop <= list.scrollTop && item.offsetTop + item.offsetHeight > list.scrollTop,
        );
        const id = row?.querySelector<HTMLElement>(".note-open")?.dataset.noteId;
        if (row && id) scrollAnchor.current = { id, top: list.scrollTop, inset: list.scrollTop - row.offsetTop };
      }
      setNotes(rows);
      setTotal(r.total);
      setDisplayedQuery(listQuery);
    } catch (e) {
      if (!request.signal.aborted && run === searchRun.current && filterRef.current.listQuery === listQuery) {
        const reason = e as { status?: number; message?: string };
        if (reason.status === 401) report(e);
        else if (!navigator.onLine) {
          const known = new Map([...currentNotes.current, ...localNotes()].map((note) => [note.id, note]));
          const rows = syncSummaries([...known.values()].filter((note) => matchesCategory(note, filterRef.current)
            && (!filterRef.current.query || (note.title + " " + note.excerpt).toLocaleLowerCase().includes(filterRef.current.query.toLocaleLowerCase()))));
          setNotes(rows);
          setTotal(rows.length);
          setDisplayedQuery(listQuery);
        } else setListError({ query: listQuery, message: reason.message || String(e) });
      }
    }
  }, [listQuery]);
  async function loadMore() {
    if (displayedQuery !== listQuery || scope === "recent" || pageRequest.current || notes.length >= total)
      return;
    const request = new AbortController();
    pageRequest.current = request;
    setPageLoading(true);
    setListError(null);
    const run = searchRun.current;
    const params = new URLSearchParams(listQuery);
    const pendingIds = new Set(localNotes().map((note) => note.id));
    params.set("offset", String(notes.filter((note) => !pendingIds.has(note.id)).length));
    try {
      const r = await api<{ notes: Note[]; total: number }>("/notes?" + params, { signal: request.signal });
      if (!request.signal.aborted && run === searchRun.current && filterRef.current.listQuery === listQuery) {
        const page = currentNotes.current;
        const loaded = new Set(page.map((item) => item.id));
        const combined = [...page, ...syncSummaries(r.notes).filter((item) => !loaded.has(item.id))];
        const pending = new Set(localNotes().map((note) => note.id));
        const count = r.total + combined.filter((note) => pending.has(note.id)).length;
        rememberResult(combined, count);
        setNotes(combined);
        setTotal(count);
      }
    } catch (e) {
      if (!request.signal.aborted && run === searchRun.current && filterRef.current.listQuery === listQuery) {
        const reason = e as { status?: number; message?: string };
        if (reason.status === 401) report(e);
        else setListError({ query: listQuery, message: reason.message || String(e), more: true });
      }
    } finally {
      if (pageRequest.current === request) {
        pageRequest.current = null;
        setPageLoading(false);
      }
    }
  }
  function showCommands(beside = false) {
    setMobileNav(false);
    setNewMenu(false);
    setCommandNewTab(beside);
    setCommand(true);
  }
  function updateGraphRange(range: GraphRange, mode: OpenMode = "current", entry = false) {
    navigationRun.current++;
    const root = range.depth ? range.root || activeId.current : undefined;
    const depth = root ? range.depth : 0;
    setGraphLocation(previous => ({ root, depth, entry: previous.entry + Number(entry) }));
    const params = new URLSearchParams({ view: "graph" });
    if (activeId.current) params.set("note", activeId.current);
    if (depth && root) { params.set("root", root); params.set("depth", String(depth)); }
    tabs.address("/?" + params, mode);
  }
  async function showKnowledgeDesk(mode: OpenMode = "current") {
    readingCaptureRef.current?.();
    const navigation = ++navigationRun.current;
    await flushEditors();
    if (navigation !== navigationRun.current) return;
    await flushTitle();
    if (navigation !== navigationRun.current) return;
    setKnowledgeDesk(true);
    setGraph(false);
    setCourseLibrary(false);
    setTasksView(false);
    setWideListShown(false);
    setPanel("");
    setFocusMode(false);
    setMobileDetail(true);
    setMobileNav(false);
    tabs.address("/?view=home", mode);
  }
  async function showGraph(mode: OpenMode = "current", range: GraphRange = { depth: 0 }, noteId = activeId.current) {
    readingCaptureRef.current?.();
    const navigation = ++navigationRun.current;
    await flushEditors();
    if (navigation !== navigationRun.current) return;
    await flushTitle();
    if (navigation !== navigationRun.current) return;
    if (noteId && noteId !== activeId.current) {
      activeId.current = noteId;
      const tab = tabs.tabs.find(item => item.id === noteId) || tabs.recent.find(item => item.id === noteId);
      const known = localNote(noteId) || cache.current.get(noteId) || allNotes.find(note => note.id === noteId)
        || (tab ? noteFromTab(tab) : undefined);
      deferredNote.current = { id: noteId, summary: known };
      activeMetadata.current = known || null;
      setActive(known || noteFromTab({ id: noteId, title: "未命名", kind: "document", notebook_id: "" }));
    }
    setKnowledgeDesk(false);
    setCourseLibrary(false);
    setTasksView(false);
    setWideListShown(false);
    setGraph(true);
    setPanel("");
    setMobileDetail(true);
    setMobileNav(false);
    updateGraphRange(range, mode, true);
  }
  async function showCourseLibrary(mode: OpenMode = "current") {
    readingCaptureRef.current?.();
    const navigation = ++navigationRun.current;
    await flushEditors();
    if (navigation !== navigationRun.current) return;
    await flushTitle();
    if (navigation !== navigationRun.current) return;
    setKnowledgeDesk(false);
    setGraph(false);
    setCourseLibraryMounted(true);
    setCourseLibrary(true);
    setTasksView(false);
    setWideListShown(false);
    setPanel("");
    setFocusMode(false);
    setMobileDetail(true);
    setMobileNav(false);
    const params = new URLSearchParams({ view: "course" });
    if (activeId.current) params.set("note", activeId.current);
    tabs.address("/?" + params, mode);
  }
  async function showTasks(mode: OpenMode = "current") {
    readingCaptureRef.current?.();
    const navigation = ++navigationRun.current;
    await flushEditors();
    if (navigation !== navigationRun.current) return;
    await flushTitle();
    if (navigation !== navigationRun.current) return;
    setGraph(false);
    setKnowledgeDesk(false);
    setCourseLibrary(false);
    setTasksView(true);
    setWideListShown(false);
    setPanel("");
    setFocusMode(false);
    setMobileDetail(true);
    setMobileNav(false);
    const params = new URLSearchParams({ view: "tasks" });
    if (activeId.current) params.set("note", activeId.current);
    tabs.address("/?" + params, mode);
  }
  useEffect(() => {
    const open = (event: Event) => {
      sessionStorage.setItem("kanso:planned-task", JSON.stringify((event as CustomEvent).detail || {}));
      void keyAction.current.tasks();
    };
    window.addEventListener("kanso:plan-task", open);
    return () => window.removeEventListener("kanso:plan-task", open);
  }, []);
  function closeCourseLibrary() {
    setCourseLibrary(false);
    setTasksView(false);
    if (activeId.current) void openNote(activeId.current, undefined, "replace");
    else {
      setMobileDetail(false);
      tabs.address("/", "replace");
    }
  }
  async function showNoteList(mode: OpenMode = "current", noteId = deferredNote.current?.id || activeId.current, destination = { scope, id: listId }) {
    readingCaptureRef.current?.();
    const navigation = ++navigationRun.current;
    await flushEditors();
    if (navigation !== navigationRun.current) return;
    setBrowseOnly(!noteId);
    if(!noteId){setPanel("");setDetailError(null);setOpening(false);detailRequest.current?.abort();}
    setKnowledgeDesk(false);
    setCourseLibrary(false);
    setTasksView(false);
    setGraph(false);
    setDeskReading(false);
    setListHidden(false);
    if (agentDocked) setAgent(false);
    setMobileDetail(false);
    setFocusMode(false);
    const params = new URLSearchParams({ view: "list", scope: destination.scope });
    if (destination.id) params.set("id", destination.id);
    if (noteId) params.set("note", noteId);
    tabs.address("/?" + params, mode);
  }
  function closeTab(id: string) {
    const next = tabs.close(id);
    if (next) void openNote(next, undefined, "replace");
  }
  async function flushTitle() {
    const edit = pendingTitle.current;
    if (!edit) return;
    clearTimeout(edit.timer);
    pendingTitle.current = null;
    setTitlePending(false);
    await patchNote(edit.id, { title: edit.value.trim() || "未命名" });
  }
  const navigationIntent = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function warmPage(id: string) {
    clearTimeout(navigationIntent.current);
    id = expenseTargetFromId(id)?.databaseId || id;
    if (id === activeId.current || cache.current.has(id)) return;
    const summary=allNotesById.get(id)||booksByPage.get(id)?.page;
    if(summary)preloadNoteEditor(summary as Note);
    navigationIntent.current = setTimeout(() => prefetchOpening(id), 60);
  }
  const currentOpenNote = useRef(openNote);
  currentOpenNote.current = openNote;
  const openEditorNote = useCallback((id: string, block?: string) => currentOpenNote.current(id, block), []);
  useEffect(() => {
    const open = (event: Event) => {
      const target = (event as CustomEvent<{ databaseId: string; rowId?: string; properties?: Record<string, unknown> }>).detail;
      if (!target?.databaseId) return;
      event.preventDefault();
      void currentOpenNote.current(target.databaseId, undefined, "current", undefined, false, undefined, target.rowId || "new", target.properties);
    };
    window.addEventListener("kanso:open-expense", open);
    return () => window.removeEventListener("kanso:open-expense", open);
  }, []);
  function changeExpenseAddress(noteId: string, rowId?: string) {
    const params = new URLSearchParams(location.search);
    if (params.get("note") !== noteId || activeId.current !== noteId) return;
    if (rowId) params.set("expense", rowId);
    else params.delete("expense");
    tabs.address(location.pathname + "?" + params + location.hash, "replace");
  }
  function changeExpenseViewAddress(noteId: string, view: string, filters?: { period?: string; category?: string; month?: string; query?: string; missingOnly?: boolean }) {
    const params = new URLSearchParams(location.search);
    if (params.get("note") !== noteId || activeId.current !== noteId) return;
    if (view === "overview") params.delete("expenseView");
    else params.set("expenseView", view);
    for (const [key, value] of Object.entries({
      expensePeriod: filters?.period, expenseCategory: filters?.category, expenseMonth: filters?.month,
      expenseQuery: filters?.query, expenseMissing: filters?.missingOnly ? "1" : "",
    })) {
      if (value) params.set(key, value); else params.delete(key);
    }
    tabs.address(location.pathname + "?" + params + location.hash, "replace");
  }
  async function openNote(
    id: string,
    block?: string,
    mode: OpenMode = "current",
    initialSummary?: Note,
    retry = false,
    viewId?: string,
    expenseId?: string,
    expenseProperties?: Record<string, unknown>,
  ) {
    if (!id) return;
    const keepList = !compact && (mode === "initial" ? !listHidden : !wideWorkspace && !effectiveListHidden);
    const expenseTarget = initialSummary?.expenseTarget || expenseTargetFromId(id);
    if (expenseTarget) { id = expenseTarget.databaseId; expenseId = expenseTarget.rowId; initialSummary = undefined; }
    const route = new URLSearchParams(location.search);
    if (!expenseId && (mode === "initial" || mode === "history" || retry) && route.get("note") === id) expenseId = route.get("expense") || undefined;
    setExpenseRequest({ databaseId: id, rowId: expenseId || "", properties: expenseProperties });
    setBrowseOnly(false);
    clearTimeout(navigationIntent.current);
    const navigation = ++navigationRun.current;
    if (block) {
      const target = await resolveBlockTarget(id, block);
      if (navigation !== navigationRun.current) return;
      if (target.noteId !== id) { id = target.noteId; initialSummary = undefined; }
      block = target.blockId;
    }
    const deferred = deferredNote.current?.id === id;
    const changed = activeId.current !== id;
    if (changed) {
      readingCaptureRef.current?.();
      // Fetch the destination alongside the previous editor's local flush.
      // Hover/focus already starts the same cancellable request.
      if (!block && !cache.current.has(id) && !localNote(id)) prefetchOpening(id);
      const known = initialSummary || allNotesById.get(id) || booksByPage.get(id)?.page;
      if (known) preloadNoteEditor(known as Note);
      await flushEditors();
      if (navigation !== navigationRun.current) return;
      // Title edits are already persisted locally. Do not put the network save on the navigation path.
      void flushTitle().catch(report);
      setOutline([]);
      setCourseNotes(false);
    } else if (block === "course-resume" || block?.startsWith("course-text:") || block?.startsWith("course-annotation:")) {
      await flushEditors();
      if (navigation !== navigationRun.current) return;
      setCourseNotes(false);
    }
    deferredNote.current = null;
    activeId.current = id;
    const old = localNote(id) || cache.current.get(id);
    const priorTab = tabs.recent.find((n) => n.id === id) || tabs.tabs.find((n) => n.id === id);
    const summary = initialSummary || catalogs.current.all?.get(id) || catalogs.current.trash?.get(id)
      || allNotesById.get(id) || (priorTab?.notebook_id ? noteFromTab(priorTab) : undefined);
    const available = old && summary ? withNoteMetadata(old, summary) : old || summary;
    const embedded = bootstrapStates.current.get(id);
    const meta = available && embedded && !available.yjs_state && embedded.updatedAt === available.updated_at
      ? { ...available, yjs_state: embedded.state }
      : available;
    if (changed) activeMetadata.current = meta || null;
    if (meta) {
      preloadNoteEditor(meta);

    }
    tabs.visit(
      meta || { id, title: "未命名", kind: "document", notebook_id: "" },
      mode,
    );
    const params = new URLSearchParams({ note: id });
    const previousAddress = new URLSearchParams(location.search);
    if (previousAddress.get("view") === "home" || (mode === "initial" || mode === "history") && history.state?.fromDesk) setDeskReading(true);
    const selectedView = viewId || (previousAddress.get("note") === id ? previousAddress.get("dbView") : "");
    if ((mode === "initial" || mode === "history" || retry) && previousAddress.get("note") === id) {
      for (const key of ["expenseView", "expensePeriod", "expenseCategory", "expenseMonth", "expenseQuery", "expenseMissing"]) {
        const value = previousAddress.get(key);
        if (value) params.set(key, value);
      }
    }
    if (selectedView) params.set("dbView", selectedView);
    if (block) params.set("block", block);
    if (expenseId) params.set("expense", expenseId);
    const restoringList = (mode === "initial" || mode === "history" || retry) && previousAddress.get("view") === "list";
    if (keepList) setDeskReading(false);
    const materialSource = meta?.source || meta?.content?.source;
    if ((meta?.kind === "canvas" || meta?.kind === "document"
      || materialSource?.provider === "coursehub" && materialSource.file) && !restoringList && !keepList) setDeskReading(true);
    tabs.address(restoringList ? location.pathname + location.search : "/?" + params, mode);
    setKnowledgeDesk(false);
    setGraph(false);
    setCourseLibrary(false);
    setTasksView(false);
    setMobileDetail(!restoringList);
    setMobileNav(false);
    setNewMenu(false);
    setPanel(previous => ["links", "graph"].includes(previous) ? previous : "");
    // Reloading this workspace keeps its selected pane; a different note link opens the primary pane.
    if (mode !== "initial" || id !== localStorage.getItem("kanso-active-note")) setMobilePane("primary");
    setVersion(null);
    setJump(block ? { id, block } : null);
    setLocalPreference("kanso-active-note", id);
    if (!changed && active?.id === id && !deferred && !retry && !detailError) return;
    setDetailError(null);
    const run = ++openRun.current;
    detailRequest.current?.abort();
    const request = new AbortController();
    detailRequest.current = request;
    if (changed || retry) setActive(meta ? showServerNote(meta, null) : null);
    const atRequest = activeMetadata.current;
    if (localNote(id)) {
      acceptDetail(localNote(id)!);
      setOpening(false);
      return;
    }
    setOpening(!old);
    const completeSnapshot = expectCollabSnapshot(id);
    if (!old && meta && !meta.trashed) {
      const localSession = getCollab(id, meta.yjs_state);
      if (meta.yjs_state) localSession.applySnapshot(meta.yjs_state);
      void (async () => {
        // Only an existing local/bootstrap snapshot can bypass HTTP. A fresh
        // WebSocket snapshot has no page metadata or embedded database bundle.
        const cached = !!meta.yjs_state || localSession.initialized || await localSession.cachedReady;
        if (!cached || request.signal.aborted || run !== openRun.current) return;
        await Promise.all([localSession.ready, editorModules[meta.kind]()]);
        if (!request.signal.aborted && run === openRun.current) setOpening(false);
      })().catch(() => {});
    }
    try {
      const params = new URLSearchParams({ yjs: "1" });
      const revision = detailRevisions.current.get(id);
      if (old?.yjs_state && revision) params.set("known", revision);
      if (!old && navigator.onLine) params.set("opening", "1");
      let response: Note & { unchanged?: boolean; openingData?: OpeningData };
      try {
        const prefetched = !old && params.has("opening") ? takePrefetchedOpening(id) : undefined;
        response = await (prefetched || api("/notes/" + encodeURIComponent(id) + "?" + params, { signal: request.signal }));
      } catch (error: any) {
        if (!params.has("opening") || request.signal.aborted || (!error.offline && navigator.onLine && error.name !== "AbortError")) throw error;
        params.delete("opening");
        response = await api("/notes/" + encodeURIComponent(id) + "?" + params, { signal: request.signal });
      }
      const { openingData, ...note } = response;
      if (request.signal.aborted || run !== openRun.current) return;
      if (note.expenseHomeId && note.expenseHomeId !== id) {
        tabs.forget(new Set([id]));
        const target = note.expenseHomeId;
        const expenseLocation = new URLSearchParams(location.search);
        await openNote(target, undefined, "replace", undefined, false, undefined, expenseId, expenseProperties);
        if (activeId.current === target) {
          const params = new URLSearchParams(location.search);
          let restored = false;
          for (const key of ["expenseView", "expensePeriod", "expenseCategory", "expenseMonth", "expenseQuery", "expenseMissing"]) {
            const value = expenseLocation.get(key);
            if (value) { params.set(key, value); restored = true; }
          }
          if (note.expenseHomeCategory && !expenseId && !expenseLocation.has("expenseCategory")) {
            params.set("expenseCategory", note.expenseHomeCategory); restored = true;
          }
          if (restored) {
            tabs.address("/?" + params, "replace");
            setExpenseRequest({databaseId:target,rowId:expenseId || "",properties:expenseProperties});
          }
        }
        return;
      }
      const redirect = note.expenseRedirect || note.content?.expenseRedirect;
      if (redirect?.databaseId && redirect?.rowId) {
        tabs.forget(new Set([id]));
        await openNote(redirect.databaseId, undefined, "replace", undefined, false, undefined, redirect.rowId);
        return;
      }
      const materialSource = note.source || note.content?.source;
      if (((note.expenseLedger || note.content?.expenseLedger)?.databaseId
        || materialSource?.provider === "coursehub" && materialSource.file) && !restoringList) setDeskReading(true);
      preloadNoteEditor(note);

      completeSnapshot(note.yjs_state);
      if (!old && note.yjs_state && (note.kind === "document" || note.kind === "database")) {
        await Promise.all([
          prepareOpening(note, openingData, request.signal),
          editorModules[note.kind](),
          ...(openingDatabaseIds(note).length ? [editorModules.database()] : []),
        ]);
        if (request.signal.aborted || run !== openRun.current) return;
      }
      if (old && note.unchanged) {
        const { unchanged, ...metadata } = note;
        acceptDetail({ ...old, ...metadata }, atRequest);
      } else acceptDetail(note, atRequest);
    } catch (e: any) {
      if (!request.signal.aborted && run === openRun.current) {
        if (!old && (!summary || e.status)) {
          setActive(null);
          setDetailError({ id, block, summary, message: e.message || uiText("無法開啟筆記") });
        }
        if (e.status === 401 || old && navigator.onLine) report(e);
      }
    } finally {
      completeSnapshot();
      if (run === openRun.current) setOpening(false);
    }
  }
  function revealCreatedNote(note: Note) {
    if (matchesCategory(note, filterRef.current)) {
      setQuery("");
      return;
    }
    if (note.trashed) selectList("trash", "");
    else if (note.parentPageId) selectList("notebook", "page-folder-" + note.parentPageId);
    else if (note.notebook_id === "inbox") selectList("inbox", "");
    else if (note.notebook_id) selectList("notebook", note.notebook_id);
    else selectList("all", "");
  }
  async function addLocalNote(note: LocalNote, mode: OpenMode = "current", syncBeforeOpen = false) {
    try { rememberLocalNote(note); }
    catch (error) {
      if (!navigator.onLine) throw new Error(uiText("裝置無法儲存筆記，請在連線後重試。"), { cause: error });
      note = await api<Note>("/notes", { method: "POST", body: JSON.stringify(note) });
    }
    cacheNote(note);
    rememberMetadata(note);
    revealCreatedNote(note);
    setBoot((previous) => previous ? { ...previous, notes: [note, ...previous.notes] } : previous);
    if (matchesCategory(note, filterRef.current)) {
      setNotes((previous) => [note, ...previous.filter((item) => item.id !== note.id)]);
      setTotal((value) => value + 1);
    }
    setMobileNav(false);
    setNewMenu(false);
    setHeaderCollapsed(false);
    setQuery("");
    if (syncBeforeOpen) await syncLocalNotes();
    await openNote(note.id, undefined, mode);
    if (!syncBeforeOpen) void syncLocalNotes();
  }
  async function createNote(
    kind: NoteKind = defaultCreateKind,
    title = uiText("未命名"),
    content?: any,
    mode: OpenMode = "current",
    graphLink?: GraphNoteLink,
    destination = createDestination,
  ) {
    try {
      if(kind === "database" && !content) {
        const parentPageId = booksById.get(destination)?.page?.id;
        setNewMenu(false);setDatabaseCreate({parentPageId,notebookId:parentPageId ? (allNotes.find(n=>n.id===parentPageId)?.notebook_id||defaultNotebook) : destination});
        return undefined;
      }
      const parent = booksById.get(destination)?.page;
      if (kind === "document" && parent?.kind === "database") { await createDatabasePage(parent.id); return; }
      const physicalBook = parent ? (allNotes.find(item => item.id === parent.id)?.notebook_id || defaultNotebook) : destination;
      const n = newLocalNote(kind, title, physicalBook, content);
      if (kind === "html") sessionStorage.setItem(`kanso:html:${n.id}`, JSON.stringify({ mode: "preview", editing: true }));
      if (parent) { n.parentPageId = parent.id; n.attachToParent = true; }
      if (!knowledgeDesk && scope === "favorites") n.favorite = true;
      if (!knowledgeDesk && scope === "tag") n.tags = [tag];
      if (graphLink) n.graphLink = { id: uuidv4(), source: graphLink.sourceId, type: graphLink.type || "related" };
      await addLocalNote(n, mode, Boolean(graphLink));
      if (title === uiText("未命名"))
        requestAnimationFrame(() =>
          document.querySelector<HTMLTextAreaElement>(".document-title")?.select(),
        );
      return n;
    } catch (e) {
      report(e);
      return undefined;
    }
  }
  async function reorderListNote(itemId:string,targetId:string,placement:"before"|"after") {
    if(itemId===targetId || query.trim() || scope==="recent" || scope==="trash")return;
    try {
      const result=await api<{settings:Record<string,any>;order:string[]}>("/note-list/order",{method:"POST",body:JSON.stringify({itemId,targetId,placement,query:Object.fromEntries(new URLSearchParams(listQuery))})});
      const rank=new Map(result.order.map((id,index)=>[id,index]));
      setNotes(previous=>[...previous].sort((a,b)=>(rank.get(a.id)??-1)-(rank.get(b.id)??-1)));
      setBoot(previous=>previous?{...previous,settings:result.settings}:previous);
      rememberListSort("manual");
      if(sort==="manual")await loadList(currentNotes.current.length);
    } catch(reason){report(reason);}
  }
  function touchListDrag(event: React.PointerEvent<HTMLButtonElement>, itemId:string) {
    if (event.pointerType==="mouse" || selecting || query.trim() || scope==="recent" || scope==="trash") return;
    event.preventDefault(); event.stopPropagation();
    const handle=event.currentTarget;
    handle.setPointerCapture(event.pointerId); setListDragging(itemId);
    let pending:{id:string;placement:"before"|"after"}|null=null;
    const update=(pointer:PointerEvent)=>{
      const list=listRef.current;if(!list)return;
      const bounds=list.getBoundingClientRect();
      if(pointer.clientY<bounds.top+36)list.scrollTop-=18;
      else if(pointer.clientY>bounds.bottom-36)list.scrollTop+=18;
      const target=document.elementFromPoint(pointer.clientX,pointer.clientY)?.closest<HTMLElement>("[data-list-note-id]");
      if(!target || !list.contains(target) || target.dataset.listNoteId===itemId){pending=null;setListDrop(null);return;}
      const box=target.getBoundingClientRect();
      pending={id:target.dataset.listNoteId!,placement:pointer.clientY<box.top+box.height/2?"before":"after"};setListDrop(pending);
    };
    const finish=(pointer?:PointerEvent)=>{
      if(pointer)update(pointer);
      handle.removeEventListener("pointermove",update);handle.removeEventListener("pointerup",finish);handle.removeEventListener("pointercancel",cancel);
      const target=pending;setListDrop(null);setListDragging("");
      if(target)void reorderListNote(itemId,target.id,target.placement);
    };
    const cancel=()=>{pending=null;finish();};
    handle.addEventListener("pointermove",update);handle.addEventListener("pointerup",finish);handle.addEventListener("pointercancel",cancel);
  }
  async function createChildPage(parentId: string) {
    try {
      await htmlFlushRef.current?.(); void flushTitle().catch(report);
      const parent = localNote(parentId) || cache.current.get(parentId) || allNotes.find(item=>item.id===parentId) || await api<Note>("/notes/" + parentId);
      if (parent.kind === "database") { await createDatabasePage(parent.id); return; }
      const n = newLocalNote("document", uiText("未命名"), parent.notebook_id);
      n.parentPageId = parentId; n.attachToParent = true;
      await addLocalNote(n);
      requestAnimationFrame(() => document.querySelector<HTMLTextAreaElement>(".document-title")?.select());
    } catch (reason) { report(reason); }
  }
  async function createDatabasePage(databaseId: string) {
    try {
      await htmlFlushRef.current?.(); void flushTitle().catch(report);
      const result = await api<{note: Note; row: {noteId: string}}>("/notes/" + encodeURIComponent(databaseId) + "/database-rows", {method:"POST",body:JSON.stringify({properties:{}})});
      window.dispatchEvent(new Event("kanso:refresh"));
      await openNote(result.note.id, undefined, "current", result.note);
      requestAnimationFrame(()=>document.querySelector<HTMLTextAreaElement>(".document-title")?.select());
    } catch(reason) { report(reason); }
  }
  async function syncLocalNotes() {
    if (!navigator.onLine) return;
    if (localNoteWrites.current) return localNoteWrites.current;
    const work = (async () => {
      const attempted = new Set<string>();
      let next: LocalNote | undefined;
      const nextPendingNote = () => {
        const pending = localNotes();
        const available = pending.filter(note => !attempted.has(note.id));
        return available.find(note => (!note.graphLink || !pending.some(source => source.id === note.graphLink!.source)) && (!note.parentPageId || !pending.some(parent => parent.id === note.parentPageId)))
          || available[0];
      };
      while (navigator.onLine && (next = nextPendingNote())) {
        const id = next.id;
        attempted.add(id);
        try {
          const snapshot = await localNoteSnapshot(id);
          const note = localNote(id);
          if (!note) { connectCreatedNote(id); continue; }
          const result = note.localAttachments
            ? await syncLocalCaptureNote(note, snapshot, failedSaves.current.get(id))
            : await api<Note>("/notes", {
              method: "POST",
              body: JSON.stringify({ ...note, ...failedSaves.current.get(id), yjs_state: snapshot }),
            });
          forgetLocalNote(id);
          connectCreatedNote(id);
          failedMetadataIds.current.delete(id);
          setFailedSaveCount(failedMetadataIds.current.size);
          acceptDetail(result);
        } catch (e: any) {
          if (navigator.onLine) {
            failedMetadataIds.current.add(id);
            setFailedSaveCount(failedMetadataIds.current.size);
            report(e);
          }
        }
      }
    })();
    localNoteWrites.current = work;
    try { await work; }
    finally { if (localNoteWrites.current === work) localNoteWrites.current = null; }
  }
  async function retryFailedSaves() {
    await flushTitle();
    await syncLocalNotes();
    await Promise.all([...metadataWrites.current.values()]);
    if (navigator.onLine)
      await Promise.all([...failedSaves.current].filter(([id]) => !localNote(id)).map(([id, patch]) => patchNote(id, patch)));
    if (!failedSaves.current.size && !localNotes().length) setError("");
  }
  function readMetadataDrafts() {
    try { return new Map<string, Partial<Note>>(JSON.parse(localStorage.getItem("kanso-unsaved-metadata") || "[]")); }
    catch { return new Map(failedSaves.current); }
  }
  function persistMetadataDraft(id: string, patch: Partial<Note>) {
    // Preserve the edit time through offline exports and retries.
    patch = { ...patch, updated_at: patch.updated_at || new Date().toISOString() };
    const drafts = readMetadataDrafts();
    drafts.set(id, { ...drafts.get(id), ...patch });
    failedSaves.current = drafts;
    try {
      localStorage.setItem("kanso-unsaved-metadata", JSON.stringify([...drafts]));
      metadataLocalErrors.current.delete(id);
    } catch (reason) {
      metadataLocalErrors.current.add(id);
      setMetadataLocalErrorCount(metadataLocalErrors.current.size);
      throw reason;
    }
    setMetadataLocalErrorCount(metadataLocalErrors.current.size);
    setMetadataDraftCount(drafts.size);
    const local = localNote(id);
    if (local) rememberLocalNote({ ...local, ...patch });
    return patch;
  }
  function updateFailedSave(id: string, patch: Partial<Note>, failed: boolean) {
    const drafts = readMetadataDrafts();
    if (failed && drafts.has(id)) failedMetadataIds.current.add(id);
    else {
      const remaining = { ...drafts.get(id) };
      for (const key of Object.keys(patch) as (keyof Note)[])
        if (JSON.stringify(remaining[key]) === JSON.stringify(patch[key])) delete remaining[key];
      if (Object.keys(remaining).some(key => key !== "updated_at")) drafts.set(id, remaining);
      else {
        drafts.delete(id);
        failedMetadataIds.current.delete(id);
      }
      if (drafts.size) localStorage.setItem("kanso-unsaved-metadata", JSON.stringify([...drafts]));
      else localStorage.removeItem("kanso-unsaved-metadata");
    }
    failedSaves.current = drafts;
    setMetadataDraftCount(drafts.size);
    setFailedSaveCount(failedMetadataIds.current.size);
  }
  async function patchNote(id: string, patch: Partial<Note>, onError = report) {
    try { patch = persistMetadataDraft(id, patch); }
    catch (e) { report(new Error(uiText("裝置無法保存草稿，請釋放瀏覽器儲存空間後重試。"))); }
    const local = localNote(id);
    if (local) {
      acceptDetail(local);
      if (navigator.onLine) void retryLocalMetadata(id);
      return local;
    }
    if (!navigator.onLine) return;
    setMetadataSaving((value) => value + 1);
    const previous = metadataWrites.current.get(id);
    const write = (previous || Promise.resolve()).then(() => writeMetadata(id, patch, onError));
    metadataWrites.current.set(id, write);
    try { return await write; }
    finally {
      if (metadataWrites.current.get(id) === write) metadataWrites.current.delete(id);
      setMetadataSaving((value) => Math.max(0, value - 1));
    }
  }
  async function saveAppearance(id: string, patch: Partial<Note>) {
    // Keep the local metadata draft current before updating the visible page.
    const writing = patchNote(id, patch);
    const cached = cache.current.get(id);
    const known = activeMetadata.current?.id === id ? activeMetadata.current : cached || allNotesById.get(id) || (booksByPage.get(id)?.page ? noteFromTab({...booksByPage.get(id)!.page!,notebook_id:booksByPage.get(id)!.parent_id||"inbox"}) : undefined);
    if (known) {
      const next = { ...known, ...patch };
      if (activeId.current === id) {
        activeMetadata.current = next;
        setActive(old => old?.id === id ? { ...old, ...patch } : old);
      }
      if (cached) cacheNote({ ...cached, ...patch });
      rememberMetadata(next);
      setNotes(items => items.map(item => item.id === id ? { ...item, ...patch } : item));
      setBoot(value => value ? { ...value, notes: value.notes.map(item => item.id === id ? { ...item, ...patch } : item) } : value);
      tabs.updateNote(next);
    }
    if ("icon" in patch) setNotebooks(books=>books.map(book=>{
      const update=(page:any)=>page?.id===id?{...page,icon:patch.icon}:page;
      if(book.page?.id!==id&&!book.childPages?.some(page=>page.id===id)&&!book.rootPages?.some(page=>page.id===id))return book;
      return {...book,...(book.page?{page:update(book.page)}:{}),...(book.childPages?{childPages:book.childPages.map(update)}:{}),...(book.rootPages?{rootPages:book.rootPages.map(update)}:{})};
    }));
    const result = await writing;
    if (navigator.onLine && failedMetadataIds.current.has(id)) throw new Error(uiText("儲存失敗，請重試"));
    return result;
  }
  async function retryLocalMetadata(id: string) {
    await syncLocalNotes();
    const patch = failedSaves.current.get(id);
    if (!localNote(id) && patch && navigator.onLine) await patchNote(id, patch);
  }
  async function writeMetadata(id: string, patch: Partial<Note>, onError: (reason: Error) => void) {
    try {
      const atRequest = activeId.current === id ? activeMetadata.current : cache.current.get(id);
      const result = await api<Note>("/notes/" + id, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      updateFailedSave(id, patch, false);
      const n = acceptDetail(result, atRequest);
      setNotes((p) => p.map((v) => (v.id === id ? { ...v, ...n, ...failedSaves.current.get(id) } : v)));
      setBoot((p) => p ? { ...p, notes: p.notes.map((v) => (v.id === id ? { ...v, ...n, ...failedSaves.current.get(id) } : v)) } : p);
      return n;
    } catch (e) {
      if (navigator.onLine) {
        const error = e as Error & { status?: number; detail?: { field?: string } };
        if (error.detail?.field === "notebook_id" && "notebook_id" in patch) {
          updateFailedSave(id, { notebook_id: patch.notebook_id }, false);
          if (Object.keys(patch).length > 1) updateFailedSave(id, patch, true);
          void refresh(true);
        } else updateFailedSave(id, patch, true);
        if (error.status === 401 && onError !== report) report(error);
        onError(error);
      }
    }
  }
  async function importFiles(
    files: FileList | File[],
    confirmation?: ImportConfirmation,
  ) {
    const selectedFiles = Array.from(files);
    if (!selectedFiles.length || importRequest.current) return;
    setSettings(false);
    const previousNotebooks = new Set(notebooks.map(book => book.id));
    const targetNotebook = confirmation?.notebookId || (scope === "notebook" ? notebookId : defaultNotebook);
    const request: NonNullable<typeof importRequest.current> = { controller: new AbortController(), phase: "uploading" };
    importRequest.current = request;
    if (confirmation) setImportReviewBusy(true);
    setTransferFeedback({ title: uiText("正在準備匯入…"), pending: true, importPhase: "uploading" });
    try {
      const uploads: File[] = [];
      for (const file of selectedFiles) {
        request.controller.signal.throwIfAborted();
        uploads.push(await importableCanvasFile(file));
      }
      const { response, result } = await uploadImportFiles<{
        notes?: Note[];
        imported?: Note[];
        importSummary?: { attachments?: number; versions?: number };
        reused?: string[];
        updated?: string[];
        copied?: string[];
        reviews?: ImportReview[];
        errors?: ImportProblem[];
        warnings?: ImportProblem[];
        error?: string;
      }>(uploads, {
        notebookId: targetNotebook, decisions: confirmation?.decisions,
        signal: request.controller.signal,
        onProgress: (loaded, total) => {
          if (request.phase !== "uploading") return;
          setTransferFeedback({
            title: uiText("正在上傳 ") + selectedFiles.length + uiText(" 個檔案 · ") + (total ? Math.floor(loaded / total * 100) : 0) + "%",
            pending: true, importPhase: "uploading", progress: { loaded, total },
          });
        },
        onApplying: () => {
          request.phase = "applying";
          setTransferFeedback({
            title: confirmation ? uiText("正在套用匯入選擇…") : uiText("正在匯入 ") + selectedFiles.length + uiText(" 個檔案…"),
            pending: true, importPhase: "applying",
          });
        },
      });
      const problems = result.errors || [];
      if (!response.ok && !problems.length) {
        throw Object.assign(new Error(result.error || uiText("匯入失敗")), { status: response.status });
      }
      const imported = result.notes || result.imported || [];
      if (imported.length) {
        endSelection();
        revealCreatedNote(imported[0]);
        await Promise.all([refresh(), loadList()]);
        if (imported[0].content) cacheNote(imported[0]);
        void openNote(imported[0].id);
      }
      if (result.reviews?.length) {
        const inputNames = new Set(result.reviews.flatMap(review => review.inputNames));
        setImportReview({
          files: selectedFiles.filter(file => inputNames.has(file.name)),
          reviews: result.reviews,
          notebookId: targetNotebook,
        });
        setTransferFeedback({ title: result.reviews.every(review => review.provider !== "obsidian") ? uiText("Notion 匯入需要選擇版本") : uiText("匯入需要選擇版本"), problems, warnings: result.warnings });
        return;
      }
      if (confirmation && problems.length) {
        setImportReview(previous => previous ? { ...previous, error: problems.map(problem => problem.error).join("、") } : previous);
      } else {
        setImportReview(null);
      }
      const restoredDrafts = !problems.length ? await restoreWorkspaceCaptureDrafts(selectedFiles, previousNotebooks) : { drafts: 0, files: 0 };
      if (restoredDrafts.drafts) {
        setStoredCapture(true);
        captureStore.current = null;
        setCaptureDraft(emptyCapture);
      }
      const updated = result.updated?.length || 0, copied = result.copied?.length || 0;
      const added = Math.max(0, imported.length - updated - copied);
      const summary = [
        added ? uiText("已匯入 ") + added + uiText(" 篇筆記") : "",
        updated ? uiText("已更新 ") + updated + uiText(" 篇筆記") : "",
        copied ? uiText("另存 ") + copied + uiText(" 篇來源副本") : "",
        result.reused?.length ? uiText("保留 ") + result.reused.length + uiText(" 篇筆記") : "",
        result.importSummary?.versions ? result.importSummary.versions + uiText(" 個版本") : "",
        result.importSummary?.attachments ? result.importSummary.attachments + uiText(" 個附件") : "",
        restoredDrafts.drafts ? restoredDrafts.drafts + uiText(" 份草稿") + (restoredDrafts.files ? "（" + restoredDrafts.files + uiText(" 個檔案") + "）" : "") : "",
      ].filter(Boolean);
      setTransferFeedback({
        title: problems.length && !summary.length ? problems.length + uiText(" 個檔案匯入失敗")
          : (summary.join("，") || uiText("已匯入 0 篇筆記")) + (problems.length ? "，" + problems.length + uiText(" 個檔案失敗") : ""),
        problems,
        warnings: result.warnings,
      });
    } catch (cause) {
      const error = cause as ImportUploadFailure;
      const cancelled = error.cancelled || request.controller.signal.aborted;
      if (cancelled) {
        setTransferFeedback(error.uploadId ? {
          title: uiText("上傳已停止"), cancelUploadId: error.uploadId,
          problems: [{ name: "", error: uiText("暫存檔尚未清除，連線恢復後請重試取消。") }],
        } : { title: uiText("已取消上傳") });
      } else {
        const message = importFailureMessage(error, request.phase === "applying");
        if (confirmation) setImportReview(previous => previous ? { ...previous, error: message } : previous);
        setTransferFeedback({
          title: uiText("匯入失敗"), problems: [{ name: "", error: message }],
          ...(request.phase === "uploading" ? { importRetry: { files: selectedFiles, confirmation, uploadId: error.uploadId } } : {}),
        });
      }
      if (error.status === 401) report(error);
    } finally {
      if (importRequest.current === request) importRequest.current = null;
      if (confirmation) setImportReviewBusy(false);
    }
  }
  function cancelImportUpload() {
    const request = importRequest.current;
    if (!request || request.phase !== "uploading") return;
    request.phase = "cancelling";
    setTransferFeedback({ title: uiText("正在取消上傳…"), pending: true, importPhase: "cancelling" });
    request.controller.abort();
  }
  async function retryImport(retry: ImportRetry) {
    if (retry.uploadId) {
      setTransferFeedback({ title: uiText("正在清除暫存檔…"), pending: true, importPhase: "cancelling" });
      try { await discardImportUpload(retry.uploadId); }
      catch (error) {
        setTransferFeedback({ title: uiText("匯入失敗"), importRetry: retry,
          problems: [{ name: "", error: importFailureMessage(error as Error) }] });
        return;
      }
    }
    await importFiles(retry.files, retry.confirmation);
  }
  async function retryCancelImportUpload(uploadId: string) {
    setTransferFeedback({ title: uiText("正在取消上傳…"), pending: true, importPhase: "cancelling" });
    try {
      await discardImportUpload(uploadId);
      setTransferFeedback({ title: uiText("已取消上傳") });
    } catch {
      setTransferFeedback({ title: uiText("上傳已停止"), cancelUploadId: uploadId,
        problems: [{ name: "", error: uiText("暫存檔尚未清除，連線恢復後請重試取消。") }] });
    }
  }
  function cancelImportReview() {
    if (importReviewBusy || !importReview) return;
    setImportReview(null);
    setTransferFeedback({ title: uiText("已取消這次匯入") });
  }
  async function retryAttachmentText(problem: ImportProblem) {
    if (!problem.attachment_id) return;
    const id = problem.attachment_id;
    setTransferFeedback((previous) => previous ? { ...previous, retrying: id } : previous);
    try {
      await api("/attachments/" + encodeURIComponent(id) + "/extract-text", { method: "POST", body: "{}" });
      await loadList();
      setTransferFeedback((previous) => previous ? {
        ...previous, warnings: previous.warnings?.filter((item) => item.attachment_id !== id),
      } : previous);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : String(reason);
      setTransferFeedback((previous) => previous ? {
        ...previous, warnings: previous.warnings?.map((item) => item.attachment_id === id ? { ...item, error: message } : item),
      } : previous);
    } finally {
      setTransferFeedback((previous) => previous ? { ...previous, retrying: undefined } : previous);
    }
  }
  const backupRequest = useRef<{
    id: string; selected: boolean; frame?: HTMLIFrameElement;
    controller?: AbortController; timer?: number; downloadStarted?: boolean;
    captureDrafts?: CaptureDraftBackup[]; clientDownload?: boolean; completion?: BackupUpdate; destination?: SaveDestination;
  } | null>(null);
  function releaseBackupRequest(removeFrame = false) {
    const request = backupRequest.current;
    if (!request) return;
    clearTimeout(request.timer);
    request.controller?.abort();
    if (removeFrame) request.frame?.remove();
    backupRequest.current = null;
    return request;
  }
  function interruptBackup() {
    const request = releaseBackupRequest(true);
    if (!request) return;
    setTransferFeedback({
      title: uiText("匯出連線已中斷"),
      problems: [{ name: "", error: request.selected ? uiText("連線恢復後可重新匯出。") : uiText("連線恢復後可繼續準備或下載。") }],
      ...(!request.selected ? { backupRetry: { requestId: request.id } } : {}),
    });
  }
  function closeTransferFeedback() {
    const request = releaseBackupRequest(true);
    if (request && !request.selected) {
      void api("/export/workspace/" + encodeURIComponent(request.id), { method: "DELETE" }).catch(() => {});
      setTransferFeedback({ title: uiText("已取消匯出"), backupRetry: {} });
    } else setTransferFeedback(null);
  }
  function backupFrame(id: string) {
    const frame = document.createElement("iframe");
    frame.name = "kanso-backup-" + id; frame.hidden = true;
    frame.setAttribute("aria-hidden", "true");
    document.body.append(frame);
    return frame;
  }
  function receiveBackup(data: BackupUpdate, clientCompleted = false) {
    const request = backupRequest.current;
    if (!request || request.id !== data.requestId) return;
    if (data.state === "preparing") {
      if (!request.downloadStarted) setTransferFeedback({ title:
        data.stage === "courses" ? uiText("正在收集教材…") : data.stage === "archive" ? uiText("正在封裝備份…") : uiText("正在建立備份…"),
        pending: true,
      });
      return;
    }
    if (data.state === "ready") {
      if (request.downloadStarted || !data.downloadUrl) return;
      request.downloadStarted = true;
      if (!request.selected) {
        request.clientDownload = true;
        setTransferFeedback({ title: uiText("備份已備妥，正在下載…"), pending: true });
        void downloadWorkspaceWithLocalChanges(data.downloadUrl, request.captureDrafts || [], request.controller?.signal, request.destination)
          .then(() => receiveBackup({ ...data, ...request.completion, state: "completed" }, true))
          .catch((reason: Error) => {
            if (backupRequest.current === request)
              receiveBackup({ requestId: request.id, state: "error", error: reason.message, downloadUrl: data.downloadUrl });
          });
        return;
      }
      const frame = request.frame = backupFrame(request.id);
      // A normal attachment is handed to the browser without loading a frame
      // document. A JSON error response does load and must stay visible in Kanso.
      frame.onload = () => {
        if (backupRequest.current !== request) return;
        try {
          if (frame.contentWindow?.location.pathname?.startsWith("/api/export/")) {
            const result = JSON.parse(frame.contentDocument?.body?.textContent || "{}");
            if (result.error) receiveBackup({ requestId: request.id, state: "error", error: result.error, downloadUrl: data.downloadUrl });
          }
        } catch {}
      };
      setTransferFeedback({ title: uiText("備份已備妥，正在下載…"), pending: true });
      frame.src = data.downloadUrl;
      return;
    }
    if (data.state === "downloading") {
      setTransferFeedback({ title: uiText("備份已備妥，正在下載…"), pending: true });
      return;
    }
    if (data.state === "error" || data.state === "cancelled") {
      releaseBackupRequest(true);
      setTransferFeedback({
        title: data.state === "cancelled" ? uiText("已取消匯出") : uiText("匯出失敗"),
        ...(data.error ? { problems: [{ name: "", error: data.error }] } : {}),
        ...(!request.selected ? { backupRetry: data.downloadUrl ? { requestId: request.id } : {} } : {}),
      });
      return;
    }
    if (data.state !== "completed") return;
    if (request.clientDownload && !clientCompleted) { request.completion = data; return; }
    releaseBackupRequest();
    // Keep the native download target alive: completion events can arrive before
    // the HTTP response has crossed a service worker or the browser download UI.
    const count = Number(data.missingCount) || 0;
    const warnings: ImportProblem[] = (data.missingAssets || []).map(item => ({
      name: typeof item === "string" ? item : item.path, error: uiText("來源檔案已不存在"),
    }));
    if (count) warnings.push({ name: "", error: count + uiText(" 個缺失檔案已列入備份內的 backup-notices.txt。") });
    setTransferFeedback({ title: request.selected ? uiText("已匯出 ") + data.count + uiText(" 篇筆記") : uiText("已匯出完整工作區"), warnings });
  }
  async function pollBackup(request: NonNullable<typeof backupRequest.current>) {
    if (backupRequest.current !== request) return;
    try {
      receiveBackup(await api<BackupUpdate>("/export/workspace/" + encodeURIComponent(request.id), { signal: request.controller?.signal }));
    } catch (error: any) {
      if (backupRequest.current !== request) return;
      if (error.status === 404) receiveBackup({ requestId: request.id, state: "error", error: error.message });
      else interruptBackup();
    }
    if (backupRequest.current === request) request.timer = window.setTimeout(() => void pollBackup(request), 2000);
  }
  async function downloadBackup(ids?: string[], retryId?: string) {
    if (backupRequest.current) return;
    let destination: SaveDestination;
    if (!ids) {
      try {
        const chosen = await chooseSaveDestination("kanso-workspace-" + new Date().toISOString().slice(0, 10) + ".zip");
        if (chosen === null) { setTransferFeedback({ title: uiText("已取消匯出") }); return; }
        destination = chosen;
      } catch (reason) {
        setTransferFeedback({ title: uiText("匯出失敗"), problems: [{ name: "", error: (reason as Error).message }], backupRetry: {} });
        return;
      }
    }
    const exportOfflineWorkspace = async () => {
      setTransferFeedback({ title: uiText("正在匯出這台裝置的完整工作區…"), pending: true });
      try {
        await flushEditors(); await flushTitle();
        await captureStore.current?.flush(); await captureDraftWrites.current;
        const { notes: count } = await downloadOfflineWorkspace(destination);
        setTransferFeedback({ title: uiText("已匯出完整工作區 · ") + count + uiText(" 篇，含目前離線編輯") });
      } catch (reason) {
        setTransferFeedback({ title: uiText("工作區尚未完整備妥"), problems: [{ name: "", error: (reason as Error).message }], backupRetry: {} });
      }
    };
    if (!navigator.onLine && !ids) {
      await exportOfflineWorkspace();
      return;
    }
    const id = retryId || uuidv4();
    const request: NonNullable<typeof backupRequest.current> = { id, selected: Boolean(ids), controller: new AbortController(), destination };
    backupRequest.current = request;
    setTransferFeedback({ title: uiText("正在建立備份…"), pending: true });
    if (ids) {
      const frame = request.frame = backupFrame(id), form = document.createElement("form");
      form.method = "POST"; form.action = "/api/export/selected"; form.target = frame.name; form.hidden = true;
      for (const [name,value] of Object.entries({ ids: JSON.stringify(ids), request_id: id })) {
        const input = document.createElement("input"); input.type = "hidden"; input.name = name; input.value = value; form.append(input);
      }
      document.body.append(form); form.submit(); form.remove();
      return;
    }
    try {
      await flushEditors(); await flushTitle();
      await captureStore.current?.flush(); await captureDraftWrites.current;
      request.captureDrafts = await readCaptureDrafts();
      await saveDisplayPreference();
      const status = await api<BackupUpdate>("/export/workspace", {
        method: "POST", body: JSON.stringify({ request_id: id }), signal: request.controller.signal,
      });
      // A failed transfer keeps the completed ZIP for another native download.
      receiveBackup(status.state === "error" && status.downloadUrl ? { ...status, state: "ready" } : status);
      if (backupRequest.current === request) request.timer = window.setTimeout(() => void pollBackup(request), 2000);
    } catch (error: any) {
      if (backupRequest.current !== request) return;
      if (error.offline) {
        releaseBackupRequest(true);
        await exportOfflineWorkspace();
      } else receiveBackup({ requestId: id, state: "error", error: error.message });
    }
  }
  function exportSelected() {
    const ids = [...selected];
    if (listMatchesQuery && ids.length) downloadBackup(ids);
  }
  function exportWorkspace() { setSettings(false); void downloadBackup(undefined, transferFeedback?.backupRetry?.requestId); }
  useEffect(() => {
    if (!transferFeedback || transferFeedback.pending || transferFeedback.backupRetry || transferFeedback.problems?.length || transferFeedback.warnings?.length) return;
    const timer = window.setTimeout(() => setTransferFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [transferFeedback]);
  function showCapture() {
    captureVisible.current = true;
    setMobileNav(false);
    setCapture(true);
    try { sessionStorage.setItem(captureOpenKey, location.pathname + location.search); } catch {}
  }
  function closeCapture() {
    captureVisible.current = false;
    setCapture(false);
    setCaptureDragOver(false);
    sessionStorage.removeItem(captureOpenKey);
  }
  async function openCapture(params?: URLSearchParams) {
    if (captureOpening.current) return;
    if (captureStore.current || shareDraft) { showCapture(); return; }
    captureOpening.current = true;
    const title = params?.get("title") || "", url = params?.get("url") || "";
    const seedText = [...new Set([title, params?.get("text"), url].filter(Boolean))].join("\n\n");
    let draft = { ...emptyCapture, title, url, text: seedText };
    setCaptureError("");
    try {
      const store = new CaptureDraftStore(seedText ? "kanso:quick-capture:" + params : "kanso:quick-capture");
      captureStore.current = store;
      draft = await store.recover() || draft;
    } catch { setCaptureError(uiText("無法讀取裝置上的草稿。")); }
    captureOpening.current = false;
    setCaptureDraft(draft);
    showCapture();
  }
  async function editCapture(patch: Partial<CaptureDraft>) {
    if (captureBusy) return;
    const changed = Object.entries(patch).some(([key, value]) => captureDraft[key as keyof CaptureDraft] !== value);
    const draft = { ...captureDraft, ...patch, ...(changed ? { submissionId: undefined } : {}) };
    setCaptureDraft(draft);
    setCaptureError("");
    const store = captureStore.current;
    if (!store) return;
    try { await store.write(draft); }
    catch { setCaptureError(uiText("裝置無法保留這份草稿，請保持此頁開啟。")); }
  }
  async function loadSharedCapture(id: string) {
    const saved = await caches.open("kanso-share-drafts");
    const prefix = "/__share/" + encodeURIComponent(id) + "/";
    const response = await saved.match(prefix + "metadata");
    if (!response) throw new Error(uiText("分享內容已儲存或移除"));
    const data = await response.json();
    const files: File[] = [];
    for (const file of data.files || []) {
      const attachment = await saved.match(prefix + file.index);
      if (!attachment) throw new Error(uiText("分享附件未完整保存"));
      files.push(new File([await attachment.blob()], file.name, { type: file.type, lastModified: file.lastModified }));
    }
    setCaptureDraft({
      title: data.title || "", url: data.url || "", notebookId: data.notebookId || "", files, submissionId: data.submissionId,
      text: data.content ?? [...new Set([data.title, data.text, data.url].filter(Boolean))].join("\n\n"),
    });
    setShareDraft(id);
    showCapture();
  }
  useEffect(() => {
    if (!shareDraft) { savedCaptureFiles.current = null; return; }
    const filesChanged = savedCaptureFiles.current !== captureFiles;
    savedCaptureFiles.current = captureFiles;
    const prefix = "/__share/" + encodeURIComponent(shareDraft) + "/";
    captureDraftWrites.current = captureDraftWrites.current.then(async () => {
      const saved = await caches.open("kanso-share-drafts");
      if (filesChanged) await Promise.all(captureFiles.map((file, index) =>
        saved.put(prefix + index, new Response(file, { headers: { "Content-Type": file.type || "application/octet-stream" } })),
      ));
      await saved.put(prefix + "metadata", new Response(JSON.stringify({
        title: captureTitle,
        url: captureUrl,
        content: captureText,
        notebookId: captureDraft.notebookId,
        submissionId: captureDraft.submissionId,
        files: captureFiles.map((file, index) => ({
          index, name: file.name, type: file.type, lastModified: file.lastModified,
        })),
      }), { headers: { "Content-Type": "application/json" } }));
    }).catch(() => setCaptureError(uiText("裝置無法保留這份草稿，請保持此頁開啟。")));
  }, [shareDraft, captureText, captureTitle, captureUrl, captureFiles, captureDraft.notebookId, captureDraft.submissionId]);
  function addCaptureFiles(files: FileList | File[]) {
    editCapture({ files: [...captureFiles, ...Array.from(files)] });
  }
  async function captureNote(bookmark = false) {
    if (captureBusy || (!captureText.trim() && !captureFiles.length)) return;
    setCaptureBusy(true);
    setCaptureError("");
    let savedNote: Note | undefined;
    const submissionId = captureDraft.submissionId || uuidv4();
    const parent = booksById.get(captureNotebook)?.page;
    let physicalBook = booksById.get(captureNotebook);
    while (physicalBook?.virtualPage && physicalBook.parent_id) physicalBook = booksById.get(physicalBook.parent_id);
    const notebook = parent ? allNotesById.get(parent.id)?.notebook_id || physicalBook?.id || "inbox" : captureNotebook;
    const linkOnly = captureWebPage && (bookmark || !navigator.onLine && !captureFiles.length);
    const local = linkOnly || !navigator.onLine || !captureWebPage && !captureFiles.length &&
      !shareDraft && location.pathname !== "/capture";
    try {
      const trimmed = captureText.trim();
      if (local) {
        const url = linkOnly ? trimmed : captureUrl;
        const captured = splitCaptureText(captureText, captureTitle);
        const text = [linkOnly ? captureText : captured.body, url && !captureText.includes(url) ? url : ""].filter(Boolean).join("\n\n");
        savedNote = linkOnly
          ? newLocalNote("markdown", captureTitle || trimmed.slice(0, 60), notebook, { markdown: text })
          : newLocalNote("document", captured.title, notebook, { blocks: captureTextBlocks(text) });
        if (parent) { savedNote.parentPageId = parent.id; (savedNote as LocalNote).attachToParent = true; }
        savedNote.source_url = url;
        savedNote.excerpt = text.trim().slice(0, 240);
        if (captureFiles.length) savedNote = await prepareLocalCapture(savedNote, captureFiles);
        await addLocalNote(savedNote);
      } else {
        const submittedDraft = { ...captureDraft, submissionId };
        setCaptureDraft(submittedDraft);
        if (shareDraft) {
          await captureDraftWrites.current;
          const cache = await caches.open("kanso-share-drafts");
          const key = "/__share/" + encodeURIComponent(shareDraft) + "/metadata";
          const previous = await cache.match(key);
          if (previous) await cache.put(key, new Response(JSON.stringify({ ...await previous.json(), submissionId }), { headers: { "Content-Type": "application/json" } }));
        } else await captureStore.current?.write(submittedDraft);
        const body = new FormData();
        body.append("capture_id", submissionId);
        if (captureWebPage) body.append("url", trimmed);
        else {
          body.append("content", captureText);
          if (captureUrl) body.append("url", captureUrl);
        }
        if (captureTitle) body.append("title", captureTitle);
        body.append("notebook_id", notebook);
        body.append("parentPageId", parent?.id || "");
        for (const file of captureFiles) body.append("files", file, file.name);
        savedNote = await api<Note>("/capture", { method: "POST", body });
      }
    } catch (e: any) {
      if (!local && !e.status) {
        try { savedNote = await api<Note>("/notes/" + submissionId); } catch {}
      }
      if (!savedNote) {
        if (e.status === 401) report(e);
        else setCaptureError(e.message || uiText("儲存失敗，請重試。"));
        setCaptureBusy(false);
        return;
      }
    }
    const visible = captureVisible.current;
    closeCapture();
    try {
      if (shareDraft) {
        await captureDraftWrites.current;
        const saved = await caches.open("kanso-share-drafts");
        const prefix = new URL("/__share/" + encodeURIComponent(shareDraft) + "/", location.origin).href;
        for (const key of await saved.keys()) if (key.url.startsWith(prefix)) await saved.delete(key);
      } else await captureStore.current?.write(emptyCapture);
    } catch { setError(uiText("筆記已儲存，裝置上的舊草稿未能清除。")); }
    captureStore.current = null;
    setStoredCapture(false);
    setCaptureDraft(emptyCapture);
    setShareDraft("");
    setCaptureBusy(false);
    if (!local) {
      cacheNote(savedNote);
      if (visible) { revealCreatedNote(savedNote); void openNote(savedNote.id); }
      void refresh();
      void loadList();
    }
  }
  function selectList(next: Scope, id: string) {
    const book = next === "notebook" ? booksById.get(id) : undefined;
    setSort(listSortFor(next,id,book));
    setIncludeArchive(false);
    setLocalPreference("kanso-navigation", JSON.stringify({ scope: next, id }));
    if (next !== scope || query ||
        (next === "notebook" && id !== notebookId) || (next === "tag" && id !== tag)) {
      endSelection();
    }
    setScope(next);
    setDeskReading(false);
    setKnowledgeDesk(false);
    setCourseLibrary(false);
    setTasksView(false);
    setWideListShown(false);
    if (next === "notebook") setNotebookId(id);
    if (next === "tag") {
      setTag(id);
      setTagsExpanded(true);
    }
    setGraph(false);
    setMobileNav(false);
    setQuery("");
    setScrollTop(0);
    listRef.current?.scrollTo(0, 0);
  }
  function navigate(next: Scope, id = "", openDetail = false) {
    navigationRun.current++;
    selectList(next, id);
    if (!openDetail) void showNoteList("current", next!==scope||id!==listId?"":browseOnly?"":undefined, { scope: next, id });
  }
  function openTreePage(page: NonNullable<Notebook["page"]>, book: Notebook) {
    const hasChildren = !!book.childPages?.length || notebooks.some(item => item.parent_id === book.id);
    const scopeId = book.page?.id === page.id && !hasChildren ? book.parent_id || book.id : book.id;
    navigate("notebook", scopeId, true);
    const owner = book.page?.id === page.id ? book.parent_id || book.id : book.id;
    const summary = allNotesById.get(page.id) ||
      noteFromTab({ ...page, notebook_id: owner });
    void openNote(page.id, undefined, "current", summary);
  }
  function openTreeIcon(page:NonNullable<Notebook["page"]>,book?:Notebook){
    setAppearanceTarget({note:allNotesById.get(page.id)||cache.current.get(page.id)||noteFromTab({...page,notebook_id:book?.parent_id||book?.id||"inbox"}),field:"icon"});
  }
  function openBookIcon(book:Notebook){
    if(book.page){openTreeIcon(book.page,book);return;}
    setAppearanceTarget({note:noteFromTab({id:book.id,title:book.name,kind:"document",notebook_id:book.id,icon:book.icon}),field:"icon",notebook:true});
  }
  async function saveBookIcon(bookId:string,patch:Partial<Note>){
    const result=await api<Notebook>("/notebooks/"+encodeURIComponent(bookId),{method:"PATCH",body:JSON.stringify({icon:patch.icon||""})});
    setNotebooks(old=>old.map(book=>book.id===bookId?{...book,...result}:book));
  }
  function openNotebook(book: Notebook) {
    if (book.page) openTreePage(book.page, book);
    else navigate("notebook", book.id);
  }
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setSystemDark(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    setLocalPreference("kanso-theme", themePref);
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#161618" : "#f5f5f7";
  }, [theme, themePref]);
  useEffect(() => {
    const changeCourseTheme = (event: Event) => {
      const next = (event as CustomEvent<unknown>).detail;
      if (next === "light" || next === "dark") setTheme(next);
    };
    window.addEventListener("kanso:course-theme", changeCourseTheme);
    return () => window.removeEventListener("kanso:course-theme", changeCourseTheme);
  }, [setTheme]);
  useEffect(() => {
    setLocalPreference("kanso-sort", sort);
  }, [sort]);
  useEffect(() => {
    setLocalPreference("kanso-tags-expanded", String(tagsExpanded));
  }, [tagsExpanded]);
  useEffect(() => {
    setLocalPreference("kanso-font-size", String(fontSize));
    document.documentElement.style.setProperty(
      "--reading-size",
      fontSize / 16 + "rem",
    );
  }, [fontSize]);
  useEffect(() => {
    const viewport = matchMedia(mobileViewport);
    const resize = () => setCompact(viewport.matches);
    viewport.addEventListener("change", resize);
    resize();
    const bootstrapRequest = new AbortController();
    const cancelBootstrap = (event?: PageTransitionEvent) => { if (!event?.persisted) bootstrapRequest.abort(); };
    window.addEventListener("pagehide", cancelBootstrap);
    getBootstrap(bootstrapRequest.signal, true)
      .then(async (d) => {
        if (bootstrapRequest.signal.aborted || sessionLocked()) return;
        setRequiresAuth(false);
        rememberBootstrap(d);
        d.notes = syncSummaries(d.notes);
        setBoot(d);
        setNotebooks(d.notebooks);
        const p = new URLSearchParams(location.search);
        const requested = p.get("note");
        let saved: ListLocation | null = null;
        try {
          saved = JSON.parse(localStorage.getItem("kanso-navigation") || "null");
        } catch {
          saved = null;
        }
        saved = listLocation(p) || saved;
        const restored = saved?.scope === "notebook" ? d.notebooks.find((book) => book.id === saved.id) : undefined;
        const parent = requested ? d.notebooks.find((book) => (book.rootPages || book.childPages)?.some((page) => page.id === requested)) : undefined;
        const root = d.notebooks.find((book) => book.notionRoot && book.rootPages?.length);
        const entryBook = restored || (!saved || saved.scope === "notebook" ? parent || (!requested ? root : undefined) : undefined);
        if (entryBook) {
          setScope("notebook");
          setNotebookId(entryBook.id);
          setSort(listSortFor("notebook",entryBook.id,entryBook,d.settings));
        } else if (saved && [...Object.keys(scopeLabels), "tag"].includes(saved.scope)) {
          setScope(saved.scope);
          setSort(listSortFor(saved.scope,saved.id,undefined,d.settings));
          if (saved.scope === "tag") { setTag(saved.id); setTagsExpanded(true); }
        }
        const entryPages = entryBook?.rootPages;
        const firstRows = entryPages?.map((page) => d.notes.find((note) => note.id === page.id) || noteFromTab({ ...page, notebook_id: entryBook.id })) || d.notes;
        setNotes(firstRows);
        setTotal(entryPages ? entryPages.length : d.counts?.pages ?? d.counts?.all ?? d.notes.length);
        if (location.pathname === "/capture" && p.has("share")) {
          void loadSharedCapture(p.get("share")!).catch(report);
        } else if (location.pathname === "/capture") void openCapture(p);
        else if (sessionStorage.getItem(captureOpenKey) === location.pathname + location.search) void openCapture();
        if (location.pathname === "/capture") return;
        const id =
          requested ||
          localStorage.getItem("kanso-active-note") ||
          tabs.current ||
          tabs.tabs.at(-1)?.id ||
          entryPages?.[0]?.id ||
          d.notes.find((note) => note.id === "welcome" && !note.trashed)?.id ||
          d.notes.find((note) => !note.trashed)?.id;
        const block = p.get("block") || undefined;
        const summary = firstRows.find((note) => note.id === id) || d.notes.find((note) => note.id === id);
        const listRoute = p.get("view") === "list" || (!requested && !p.has("view"));
        setLoading(false);
        if (p.get("view") === "home" || (!requested && !p.has("view") && !localStorage.getItem("kanso-active-note"))) {
          await showKnowledgeDesk("initial");
        } else if (p.get("view")==="list" && !requested) {
          const destination: ListLocation=entryBook?{scope:"notebook",id:entryBook.id}:saved||{scope:"all",id:""};
          await showNoteList("initial","",destination);
        } else if (viewport.matches && listRoute) {
          deferredNote.current = id ? { id, block, summary } : null;
          const destination: ListLocation = entryBook ? { scope: "notebook", id: entryBook.id }
            : saved && (Object.hasOwn(scopeLabels, saved.scope) || saved.scope === "tag") ? saved : { scope: "all", id: "" };
          void showNoteList("initial", id, destination);
        } else if (["graph", "course", "tasks"].includes(p.get("view") || "")) {
          // A workspace overview needs the selected note identity, not its editor or body.
          if (id) {
            activeId.current = id;
            const known = summary || allNotes.find(note => note.id === id)
              || (tabs.tabs.find(tab => tab.id === id) ? noteFromTab(tabs.tabs.find(tab => tab.id === id)!) : undefined);
            deferredNote.current = { id, block, summary: known };
            setActive(known || noteFromTab({ id, title: "未命名", kind: "document", notebook_id: "" }));
          }
          if (p.get("view") === "graph") await showGraph("initial", graphRangeFromAddress(p));
          else if (p.get("view") === "tasks") await showTasks("initial");
          else await showCourseLibrary("initial");
        } else if (id) await openNote(id, block, "initial", summary);
      })
      .catch((error) => { if (!bootstrapRequest.signal.aborted) report(error); })
      .finally(() => { if (!bootstrapRequest.signal.aborted) setLoading(false); });
    const pop = () => keyAction.current.restoreAddress();
    window.addEventListener("popstate", pop);
    const change = () => {
      setOnline(navigator.onLine);
      if (!navigator.onLine) interruptBackup();
    };
    window.addEventListener("online", change);
    window.addEventListener("offline", change);
    return () => {
      cancelBootstrap();
      window.removeEventListener("pagehide", cancelBootstrap);
      detailRequest.current?.abort();
      viewport.removeEventListener("change", resize);
      window.removeEventListener("popstate", pop);
      window.removeEventListener("online", change);
      window.removeEventListener("offline", change);
    };
  }, []);
  useEffect(() => {
    const update = () => setLocalNoteCount(localNotes().length);
    const storage = (event: StorageEvent) => {
      if (event.key === "kanso-local-notes") update();
      if (event.key !== "kanso-unsaved-metadata") return;
      const drafts = readMetadataDrafts();
      failedSaves.current = drafts;
      setMetadataDraftCount(drafts.size);
      for (const id of failedMetadataIds.current) if (!drafts.has(id)) failedMetadataIds.current.delete(id);
      setFailedSaveCount(failedMetadataIds.current.size);
      const pending = pendingTitle.current;
      if (pending && drafts.get(pending.id)?.title !== (pending.value.trim() || "未命名")) {
        clearTimeout(pending.timer);
        pendingTitle.current = null;
        setTitlePending(false);
      }
      setActive((note) => note ? { ...note, ...drafts.get(note.id) } : note);
    };
    window.addEventListener(localNotesEvent, update);
    window.addEventListener("storage", storage);
    return () => {
      window.removeEventListener(localNotesEvent, update);
      window.removeEventListener("storage", storage);
    };
  }, []);
  useEffect(() => {
    if (!online) workspaceNeedsRefresh.current = true;
    if (!boot || !online) return;
    void retryFailedSaves();
    if (workspaceNeedsRefresh.current) {
      // The browser can regain its network before the server is ready.
      // Keep the refresh pending until the event connection confirms recovery.
      window.dispatchEvent(new CustomEvent("kanso:refresh", { detail: { reconnected: true } }));
    }
  }, [!!boot, online]);
  useEffect(() => {
    const pending = deferredNote.current;
    const overview = ["home", "graph", "course", "tasks"].includes(new URLSearchParams(location.search).get("view") || "");
    if (!compact && !wideWorkspace && !overview && pending) {
      void openNote(pending.id, pending.block, "initial", pending.summary);
    }
  }, [compact, wideWorkspace, loading]);
  useEffect(() => {
    if (!boot) return;
    if (!listVisible) {
      // The next reveal reads the current page, including edits received while hidden.
      initialListLoaded.current = true;
      return;
    }
    if (!initialListLoaded.current) {
      initialListLoaded.current = true;
      // Bootstrap already supplies the first page for this exact list query.
      // Further rows use the same pagination as a filtered list.
      if (scope === "all" && !query && sort === "created" && localNotes().length === 0) return;
    }
    const t = setTimeout(loadList, query ? 160 : 0);
    return () => {
      clearTimeout(t);
      listRequest.current?.abort();
      pageRequest.current?.abort();
    };
  }, [loadList, !!boot, listVisible]);
  useEffect(() => {
    const h = (event: Event) => {
      void refresh((event as CustomEvent).detail?.reconnected === true);
      void loadList();
    };
    window.addEventListener("kanso:refresh", h);
    window.addEventListener("kanso:notes-changed", h);
    return () => { window.removeEventListener("kanso:refresh", h); window.removeEventListener("kanso:notes-changed", h); };
  }, [refresh, loadList]);
  useEffect(() => {
    if (!listRef.current) return;
    const o = new ResizeObserver(([e]) => setListHeight(e.contentRect.height));
    o.observe(listRef.current);
    return () => o.disconnect();
  }, [loading, graph]);
  useEffect(() => {
    versionRequest.current?.abort();
    setVersion(null);
    setVersionSelection(null);
    setVersionLoading(false);
    setVersionError("");
    setPanelError("");
    setPanelLoading(false);
    if (!active || panel !== "history") return;
    const request = new AbortController();
    setPanelLoading(true);
    setBacklinks({ linked: [], unlinked: [] });
    setVersions([]);
    api("/notes/" + active.id + "/versions", { signal: request.signal })
      .then((value) => {
        if (request.signal.aborted) return;
        const rows = Array.isArray(value) ? value : value.versions || [];
        setVersions(rows);
        if (rows[0]) void loadVersion(rows[0]);
      })
      .catch((reason) => { if (!request.signal.aborted) setPanelError(reason.message); })
      .finally(() => { if (!request.signal.aborted) setPanelLoading(false); });
    return () => { request.abort(); versionRequest.current?.abort(); };
  }, [panel, active?.id, panelRetry]);
  const versionIndex = versions.findIndex(value => value.id === versionSelection?.id);
  async function loadVersion(value: any) {
    if (!active) return;
    const id = active.id;
    versionRequest.current?.abort();
    const request = new AbortController();
    versionRequest.current = request;
    setVersionSelection(value);
    setVersion(null);
    setVersionError("");
    setVersionLoading(true);
    try {
      const detail = value.content ? value : await api("/notes/" + id + "/versions/" + value.id, { signal: request.signal });
      if (!request.signal.aborted && activeId.current === id) setVersion(detail);
    } catch (reason) {
      if (!request.signal.aborted) setVersionError(reason instanceof Error ? reason.message : uiText("無法開啟版本"));
    } finally {
      if (!request.signal.aborted) setVersionLoading(false);
    }
  }
  useEffect(() => {
    if (!boot || requiresAuth) return;
    const endpoint = new URL("/api/events", location.href);
    endpoint.protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const pending = new Map<string, Note>();
    let socket: WebSocket;
    let stopped = false;
    let backoff = 500;
    let reconnect: ReturnType<typeof setTimeout>;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let listRefresh: ReturnType<typeof setTimeout> | undefined;
    let treeChanged = false, treeRequest = 0;
    const flush = () => {
      timer = undefined;
      if (treeChanged) {
        treeChanged = false;
        const request = ++treeRequest;
        void api<Notebook[]>("/notebooks").then((books) => {
          if (!stopped && request === treeRequest) setNotebooks(books);
        }).catch(report);
      }
      const rows = syncSummaries([...pending.values()]);
      const incoming = new Map(rows.map((note) => [note.id, note]));
      pending.clear();
      const filter = filterRef.current;
      const catalog = catalogs.current[filter.scope === "trash" ? "trash" : "all"];
      if (!filter.query && catalog) {
        const rows = [...catalog.values()].filter((note) => matchesCategory(note, filter));
        setNotes(rows);
        setTotal(rows.length);
        setDisplayedQuery(filter.listQuery);
      } else {
        // New or moved notes can change both the page boundary and the server total.
        clearTimeout(listRefresh);
        if (!listVisibleRef.current) {
          setNotes(previous => previous.map(note => incoming.get(note.id) || note));
        } else {
          listRefresh = setTimeout(() => {
            if (listVisibleRef.current && filterRef.current.listQuery === filter.listQuery)
              void keyAction.current.loadList(currentNotes.current.length);
          }, 180);
        }
      }
      setBoot((old) => old ? {
        ...old,
        notes: old.notes.map((note) => incoming.get(note.id) || note),
      } : old);
    };
    const connect = () => {
      socket = new WebSocket(endpoint);
      socket.onmessage = (message) => {
        const { event, data } = JSON.parse(message.data);
        if (event === "ready") {
          backoff = 500;
          if (workspaceNeedsRefresh.current) {
            workspaceNeedsRefresh.current = false;
            window.dispatchEvent(new CustomEvent("kanso:refresh", { detail: { reconnected: true } }));
          }
        } else if (event === "note") {
          if (data.deleted) {
            pending.delete(data.id);
            forgetDeletedNotes([data.id]);
            timer ??= setTimeout(flush, 150);
            window.dispatchEvent(new CustomEvent("kanso:note", { detail: data }));
            return;
          }
          if (data.navigationChanged) {
            treeChanged = true;
            delete data.navigationChanged;
          }
          if (data.id === activeId.current && (!activeMetadata.current || data.updated_at >= activeMetadata.current.updated_at)) {
            activeMetadata.current = data;
          }
          pending.set(data.id, data);
          window.dispatchEvent(new CustomEvent("kanso:note", { detail: data }));
          timer ??= setTimeout(flush, 150);
        } else if (event === "backup") {
          receiveBackup(data);
        } else if (event === "tasks" || event === "course-learning") {
          window.dispatchEvent(new CustomEvent("kanso:" + event, { detail: data }));
        } else if (event === "agent") {
          window.dispatchEvent(new CustomEvent("kanso:agent", { detail: data }));
        } else if (event === "workspace-restored") {
          window.dispatchEvent(new CustomEvent("kanso:refresh", { detail: { reconnected: true } }));
          window.dispatchEvent(new Event("kanso:graph"));
        } else if (event === "workspace-tree") {
          setNotebooks(data);
        } else if (event === "notebooks") {
          if (data.deleted) window.dispatchEvent(new Event("kanso:refresh"));
          setNotebooks((old) =>
            data.deleted
              ? old.filter((n) => n.id !== data.id)
              : old.some((n) => n.id === data.id)
                ? old.map((n) => n.id === data.id ? { ...n, ...data } : n)
                : [...old, data],
          );
        } else if (event === "tags") {
          setBoot((old) => {
            if (!old?.tags) return old;
            const counts = new Map(old.tags.map((entry) => [entry.name, entry.count]));
            for (const name of data.removed || []) counts.set(name, (counts.get(name) || 0) - 1);
            for (const name of data.added || []) counts.set(name, (counts.get(name) || 0) + 1);
            return { ...old, tags: [...counts].filter(([, count]) => count > 0).map(([name, count]) => ({ name, count })) };
          });
        } else if (event === "member-mention") {
          window.dispatchEvent(new CustomEvent("kanso:member-mention", {detail:data}));
        } else if (event === "graph") {
          window.dispatchEvent(new CustomEvent("kanso:graph", { detail: data }));
          setPanelRetry((value) => value + 1);
        } else if (event === "settings") {
          setBoot((old) => old ? { ...old, settings: data } : old);
        }
      };
      socket.onclose = () => {
        if (stopped) return;
        workspaceNeedsRefresh.current = true;
        if (backupRequest.current?.selected) interruptBackup();
        reconnect = setTimeout(connect, backoff);
        backoff = Math.min(backoff * 2, 10000);
      };
    };
    connect();
    return () => {
      stopped = true;
      clearTimeout(reconnect);
      clearTimeout(timer);
      clearTimeout(listRefresh);
      socket.close();
    };
  }, [!!boot, requiresAuth]);
  keyAction.current = {
    tasks: showTasks,
    loadList,
    createNote,
    newTab: () => showCommands(true),
    peekStep: (offset: number) => {
      if (!secondary || secondary.mode === "split") return false;
      window.dispatchEvent(new CustomEvent("kanso:database-peek-step",{detail:{id:secondary.id,offset}}));
      return true;
    },
    parentPage: () => { const parent = active?.breadcrumbs?.at(-1)?.id || active?.parentPageId; if(parent) void openNote(parent); },
    copyPage: () => { if(active) void copyNoteLink(active.id); },
    toggleTheme: () => setTheme(theme === "light" ? "dark" : "light"),
    capture: () => void openCapture(),
    command: () => showCommands(),
    restoreAddress: async () => {
      const url = new URLSearchParams(location.search);
      const id = url.get("note");
      if (url.get("view") === "home") { await showKnowledgeDesk("history"); return; }
      if (url.get("view") === "list") {
        const destination = listLocation(url);
        if (destination && (destination.scope !== scope || destination.id !== listId))
          selectList(destination.scope, destination.id);
        if (matchMedia(mobileViewport).matches) {
          if (deferredNote.current?.id !== id)
            deferredNote.current = id && id !== activeId.current ? { id, summary: allNotes.find((note) => note.id === id) } : null;
        } else if (id && (id !== activeId.current || id === deferredNote.current?.id)) {
          const opening = openNote(id, undefined, "history"), navigation = navigationRun.current;
          await opening;
          if (navigation !== navigationRun.current) return;
        }
        await showNoteList("history", id || "", destination);
        return;
      }
      if (url.get("view") === "tasks") { await showTasks("history"); return; }
      if (url.get("view") === "graph") {
        await showGraph("history", graphRangeFromAddress(url), id || undefined);
        return;
      }
      if (url.get("view") === "course") {
        const opening = id ? openNote(id, url.get("block") || undefined, "history") : undefined;
        const navigation = navigationRun.current;
        await opening;
        if (navigation === navigationRun.current) await showCourseLibrary("history");
        return;
      }
      if (id) { await openNote(id, url.get("block") || undefined, "history"); return; }
      await showKnowledgeDesk("history");
    },
    historyMove: (forward: boolean) => {
      if (forward ? tabs.canForward : tabs.canBack) {
        forward ? tabs.forward() : tabs.back();
        return true;
      }
      return false;
    },
    reopen: () => {
      if (tabs.lastClosed) {
        void openNote(tabs.lastClosed.id, undefined, "new");
        return true;
      }
      return false;
    },
    exitFocus: () => setFocusMode(false),
    toggleList: () => {
      if (agentDocked) setAgent(false);
      if (wideWorkspace) setWideListShown(effectiveListHidden);
      else { setDeskReading(false); setListHidden(agentDocked || deskReading ? false : !listHidden); }
    },
    save: async () => {
      await Promise.all([flushCollab(), flushEditors()]);
      await flushTitle();
      await retryFailedSaves();
    },
  };
  useEffect(() => {
    if (!boot || requiresAuth) return;
    const h = (e: KeyboardEvent) => {
      if (isComposingKey(e) || e.defaultPrevented) return;
      const hasDialog = !!document.querySelector("dialog[open]:not(.course-materials-workspace)");
      if (hasDialog && e.key === "Escape") return;
      const k = [
        e.ctrlKey || e.metaKey ? "Ctrl" : "",
        e.altKey ? "Alt" : "",
        e.shiftKey ? "Shift" : "",
        e.code === "Space"
          ? "Space"
          : e.key.length === 1
            ? e.key.toUpperCase()
            : e.key,
      ]
        .filter(Boolean)
        .join("+");
      if (["Ctrl+K","Ctrl+J","Ctrl+Shift+K","Ctrl+Shift+J"].includes(k) && keyAction.current.peekStep(k.endsWith("J") ? 1 : -1)) {e.preventDefault();return;}
      if (!hasDialog) {
        const action = ({
          "Ctrl+P":"command", "Ctrl+T":"newTab", "Ctrl+L":"copyPage",
          "Ctrl+Shift+L":"toggleTheme", "Ctrl+Shift+U":"parentPage",
        } as Record<string,string>)[k];
        if (action) { e.preventDefault(); keyAction.current[action]?.(); return; }
        if (k === "Ctrl+[" || k === "Ctrl+]") { e.preventDefault(); keyAction.current.historyMove(k === "Ctrl+]"); return; }
        if (k === "Ctrl+Shift+N") { e.preventDefault(); window.open(location.origin + "/", "_blank", "noopener,noreferrer"); return; }
        if (k === "Ctrl+N") { e.preventDefault(); keyAction.current.createNote(); return; }
      }
      const binding = Object.entries(shortcuts).find(([id, combo]) => k === combo && (!hasDialog || id === "command"));
      if (binding) {
        e.preventDefault();
        const [id] = binding;
        if (id === "new") keyAction.current.createNote();
        else keyAction.current[id]?.();
        return;
      }
      if (!hasDialog && k === "Ctrl+S") {
        e.preventDefault();
        void keyAction.current.save().catch(report);
        return;
      }
      if (!hasDialog && (k === "Alt+ArrowLeft" || k === "Alt+ArrowRight")) {
        if (keyAction.current.historyMove(k === "Alt+ArrowRight")) e.preventDefault();
        return;
      }
      if (!hasDialog && k === "Ctrl+Shift+T") {
        if (keyAction.current.reopen()) e.preventDefault();
        return;
      }
      if (!hasDialog && k === "Ctrl+\\") {
        e.preventDefault();
        setNavHidden((v) => !v);
        return;
      }
      if (!hasDialog && (k === "Ctrl+Shift+\\" || k === "Ctrl+|")) {
        e.preventDefault();
        keyAction.current.toggleList();
        return;
      }
      if (!hasDialog && k === "Ctrl+Shift+A") {
        e.preventDefault();
        setAgent((v) => {
          if (!v) setPanel("");
          return !v;
        });
        return;
      }
      if (e.key === "Escape") {
        const expanded = document.querySelector<HTMLDetailsElement>(".export-submenu[open],.document-submenu[open]") ||
          document.querySelector<HTMLDetailsElement>(".document-menu[open],.sort-menu[open],.transfer-menu[open],.trail-menu[open],.markdown-mode-menu[open],.workspace-mode-menu[open],.workspace-tools-menu[open]");
        if (expanded) {
          expanded.open = false;
          expanded.querySelector("summary")?.focus();
          return;
        }
        if (newMenu) {
          setNewMenu(false);
          document.querySelector<HTMLButtonElement>(".new-kind-toggle")?.focus();
        }
        else if (panel) dismissPanel();
        else if (agent) setAgent(false);
        else keyAction.current.exitFocus();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [!!boot, requiresAuth, shortcuts, newMenu, panel, agent]);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      const element = event.target as Element;
      if (!element.closest(".new-note-control")) setNewMenu(false);
      for (const d of document.querySelectorAll<HTMLDetailsElement>(
        ".export-submenu[open],.document-submenu[open],.document-menu[open],.sort-menu[open],.transfer-menu[open],.trail-menu[open],.markdown-mode-menu[open],.workspace-mode-menu[open],.workspace-tools-menu[open]",
      ))
        if (!d.contains(element)) d.open = false;
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  async function saveNotebook() {
    if (!notebookName.trim()) return;
    try {
      await api(
        "/notebooks" + (renamingNotebook ? "/" + renamingNotebook : ""),
        {
          method: renamingNotebook ? "PATCH" : "POST",
          body: JSON.stringify({
            name: notebookName.trim(),
            parent_id: notebookParent || null,
          }),
        },
      );
      setNewNotebook(false);
      setNotebookName("");
      setRenamingNotebook("");
      setConfirmDeleteNotebook(false);
      await refresh();
    } catch (e) {
      report(e);
    }
  }
  async function deleteNotebook() {
    if (!renamingNotebook || renamingNotebook === "inbox") return;
    try {
      await api("/notebooks/" + encodeURIComponent(renamingNotebook), {
        method: "DELETE",
      });
      if (scope === "notebook" && notebookId === renamingNotebook) {
        navigate("all");
      }
      setNewNotebook(false);
      setNotebookName("");
      setRenamingNotebook("");
      setConfirmDeleteNotebook(false);
      await Promise.all([refresh(), loadList()]);
    } catch (e) {
      report(e);
    }
  }
  function forgetDeletedNotes(ids: string[]) {
    const deleted = new Set(ids);
    for (const id of deleted) {
      cache.current.delete(id);
      detailRevisions.current.delete(id);
      bootstrapStates.current.delete(id);
      catalogs.current.all?.delete(id);
      catalogs.current.trash?.delete(id);
    }
    tabs.forget(deleted);
    if (deleted.has(localStorage.getItem("kanso-active-note") || "")) setLocalPreference("kanso-active-note", "");
    setNotes((old) => old.filter((note) => !deleted.has(note.id)));
    setBoot((old) => old ? { ...old, notes: old.notes.filter((note) => !deleted.has(note.id)) } : old);
    if (deferredNote.current && deleted.has(deferredNote.current.id)) deferredNote.current = null;
    if (deleted.has(activeId.current)) {
      detailRequest.current?.abort();
      openRun.current++;
      activeId.current = "";
      activeMetadata.current = null;
      setActive(null);
      setOpening(false);
      setDetailError(null);
      setPanel("");
    }
    const params = new URLSearchParams(location.search);
    if (deleted.has(params.get("note") || "")) {
      for (const key of ["note", "block", "dbView"]) params.delete(key);
      if (!params.has("view")) {
        const { scope, notebookId, tag } = filterRef.current;
        params.set("view", "list");
        params.set("scope", scope);
        if (scope === "notebook" || scope === "tag") params.set("id", scope === "notebook" ? notebookId : tag);
        setFocusMode(false);
        setListHidden(false);
        setWideListShown(true);
        setMobileDetail(false);
      }
      tabs.address("/?" + params, "replace");
    }
  }
  async function permanentlyDelete(id: string) {
    try {
      await api("/notes/" + encodeURIComponent(id) + "?permanent=1&onlyTrashed=1", {
        method: "DELETE",
      });
    } catch (e) {
      const status = (e as { status?: number }).status;
      if (status !== 404) {
        if (status === 409) {
          setConfirmPermanentDelete("");
          await Promise.all([refresh(true), loadList()]);
        }
        report(e);
        return;
      }
    }
    setConfirmPermanentDelete("");
    forgetDeletedNotes([id]);
    await Promise.all([refresh(), loadList()]);
  }
  async function trashIds() {
    const loaded = listRows.map((note) => note.id);
    if (loaded.length === listTotal) return loaded;
    const ids = await api<string[]>("/trash/ids");
    const current = new Set(ids);
    if (ids.length !== listTotal || loaded.some((id) => !current.has(id))) {
      await loadList();
      throw new Error(uiText("垃圾桶內容已變更，請重新確認。"));
    }
    return ids;
  }
  async function emptyTrash(expectedIds: string[]) {
    try {
      const result = await api<{ ids: string[] }>("/trash/empty", { method: "POST", body: JSON.stringify({ expectedIds }) });
      forgetDeletedNotes(result.ids);
      await Promise.all([refresh(), loadList()]);
    } catch (reason) {
      const status = (reason as { status?: number }).status;
      if (status === 401) report(reason);
      if (status === 409) await loadList();
      throw reason;
    }
  }
  async function createManualSnapshot() {
    if (!active || savingSnapshot) return;
    setSavingSnapshot(true);
    try {
      await api("/notes/" + encodeURIComponent(active.id) + "/versions", {
        method: "POST",
        body: JSON.stringify({ label: "手動快照" }),
      });
      setPanelRetry((v) => v + 1);
    } catch (e) {
      report(e);
    } finally {
      setSavingSnapshot(false);
    }
  }
  const nav = (
    <>
      <div className="brand">
        <button type="button" className="brand-home" aria-label={uiText("kanso 筆記總覽")} title={uiText("筆記總覽")} onClick={() => void showKnowledgeDesk()}>
        <img
          className="brand-logo"
          src="/icon.svg"
          alt=""
          width="29"
          height="29"
        />
        <span>kanso</span>
        </button>
        <button
          className="icon-button brand-collapse"
          aria-label={uiText("收合導覽欄")}
          title={uiText("收合導覽欄")}
          onClick={() => setNavHidden(true)}
        >
          <PanelLeftClose size={16} />
        </button>
        <button
          className="icon-button mobile-nav-close"
          aria-label={uiText("關閉導覽")}
          onClick={() => setMobileNav(false)}
        >
          <X size={17} />
        </button>
      </div>
      {!knowledgeDesk && <button
        className="workspace-search"
        title={uiText("搜尋工作區")}
        onClick={() => showCommands()}
      >
        <Search size={16} />
        <span>{uiText("搜尋工作區")}</span>
        <kbd>{shortcutLabel(shortcuts.command)}</kbd>
      </button>}
      <div className="new-note-control">
        <button className="primary-button" onClick={() => createNote()}>
          <Plus size={18} />
          {createLabel}
        </button>
        <button
          className="new-kind-toggle"
          aria-label={uiText("選擇文件類型")}
          aria-expanded={newMenu}
          onClick={() => setNewMenu(!newMenu)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown") return;
            event.preventDefault();
            setNewMenu(true);
            requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".new-note-menu button")?.focus());
          }}
        >
          <ChevronDown size={15} />
        </button>
        <button className="nav-capture icon-button" data-ui-action="capture" data-has-draft={hasCaptureDraft || undefined} aria-label={captureLabel} title={captureLabel} onClick={() => void openCapture()}>
          <SquarePen size={17} />{hasCaptureDraft && <span>{uiText("草稿")}</span>}
        </button>
        {newMenu && (
          <div className="new-note-menu" aria-label={uiText("新增文件")} onKeyDown={(event) => {
            if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
            const controls = [...event.currentTarget.querySelectorAll<HTMLElement>("button,summary")].filter((element) => element.getClientRects().length);
            const index = controls.indexOf(document.activeElement as HTMLElement);
            const next = event.key === "Home" ? 0 : event.key === "End" ? controls.length - 1
              : (index + (event.key === "ArrowDown" ? 1 : controls.length - 1)) % controls.length;
            event.preventDefault();
            controls[Math.max(0, next)]?.focus();
          }}>
            {(["document", "html", "database", "canvas"] as NoteKind[]).map((k) => {
              const Icon = kindIcons[k];
              return (
                <button key={k} onClick={() => createNote(k)}>
                  <Icon size={16} />
                  {kindLabels[k]}
                </button>
              );
            })}
            <button onClick={() => { setNewMenu(false); void openDaily(); }}><CalendarDays size={16}/>{uiText("每日筆記")}</button>
            <button onClick={() => { setNewMenu(false); setTemplatesPanel(true); }}><FileText size={16}/>{uiText("從範本建立")}</button>
            <details className="new-note-advanced">
              <summary>{uiText("其他格式")}<ChevronRight size={14} /></summary>
              <button onClick={() => createNote("markdown")}><FileText size={16} />Markdown</button>
            </details>
          </div>
        )}
      </div>
      <nav className="main-nav" aria-label={uiText("主導覽")}>
        <div className="sidebar-scroll">
        <div className="primary-nav library-nav">
          {(
            [
              { scope: "all", icon: FileText },
              { scope: "inbox", icon: Inbox },
              { scope: "recent", icon: Clock },
              { scope: "favorites", icon: Star },
            ] as const
          ).map((i) => {
            const droppable = i.scope === "inbox" || i.scope === "favorites";
            const dropKey = "scope:" + i.scope;
            return (
              <Fragment key={i.scope}>
              <button
                className={
                  (i.scope === "all" ? "library-notes-entry " : "") +
                  (!wideWorkspace && scope === i.scope ? "active " : "") +
                  (dropNotebook === dropKey ? "drop-target" : "")
                }
                aria-current={!wideWorkspace && scope === i.scope ? "page" : undefined}
                onClick={() => navigate(i.scope)}
                onDragOver={
                  droppable
                    ? (e) => {
                        if (e.dataTransfer.types.includes("kanso/note")) {
                          e.preventDefault();
                          setDropNotebook(dropKey);
                        }
                      }
                    : undefined
                }
                onDragLeave={
                  droppable
                    ? () => {
                        if (dropNotebook === dropKey) setDropNotebook("");
                      }
                    : undefined
                }
                onDrop={
                  droppable
                    ? (e) => {
                        const id = e.dataTransfer.getData("kanso/note");
                        setDropNotebook("");
                        if (!id) return;
                        e.preventDefault();
                        const patch =
                          i.scope === "inbox"
                            ? { notebook_id: "inbox", parentPageId: null, trashed: false }
                            : { favorite: true, trashed: false };
                        if (selected.has(id)) void batch(patch);
                        else void patchNote(id, patch).then(() => loadList());
                      }
                    : undefined
                }
              >
                <i.icon size={18} />
                {scopeLabels[i.scope]}
              </button>
              </Fragment>
            );
          })}
        </div>
        {!!boot?.settings.savedSearches?.length && <div className="primary-nav saved-search-nav" aria-label={uiText("已儲存的搜尋")}>
          {boot.settings.savedSearches.map((item: {id:string;title:string}) => <button key={item.id} onClick={() => { setMobileNav(false); setSearchPanel({query:"", savedId:item.id}); }}><Search size={16}/>{item.title}</button>)}
        </div>}
        <WorkspaceTree
          notebooks={notebooks}
          order={boot?.settings.workspaceTreeOrder || {}}
          onPageIcon={openTreeIcon}
          onBookIcon={openBookIcon}
          onReorder={async move => {
            const result = await api<{ notebooks: Notebook[]; settings: Record<string, any> }>("/workspace-tree/move", { method: "POST", body: JSON.stringify(move) });
            setNotebooks(result.notebooks);
            setBoot(old => old ? { ...old, settings: result.settings } : old);
            await refresh();
            await loadList();
            if (activeId.current) {
              const current = await api<Note>("/notes/" + encodeURIComponent(activeId.current));
              cacheNote(current); tabs.updateNote(current); setActive(previous => previous?.id === current.id ? { ...previous, ...current } : previous);
            }
          }}
          activePage={wideWorkspace ? "" : active?.id || ""}
          selectedBook={wideWorkspace ? "" : !browseOnly && active ? active.notebook_id : scope === "notebook" ? notebookId : ""}
          collapsed={collapsed}
          onToggle={(id) => setTreeDisclosure(previous => ({
            ...previous, [id]: !previous[id],
          }))}
          onNotebook={openNotebook}
          onPage={openTreePage}
          onPageIntent={warmPage}
          onPageMenu={(page, book, point) => {
            const owner = book.page?.id === page.id ? book.parent_id || book.id : book.id;
            const summary = allNotesById.get(page.id) || noteFromTab({ ...page, notebook_id: owner });
            showRowMenu(summary, point.x, point.y, point.trigger);
          }}
          onCreatePage={(page) => void createChildPage(page.id)}
          onCreateChild={(book) => {
            if (book.page) { void createChildPage(book.page.id); return; }
            setRenamingNotebook(""); setNotebookName(""); setNotebookParent(book.id); setNewNotebook(true);
          }}
          onCreate={() => {
            setRenamingNotebook(""); setNotebookName("");
            setNotebookParent(""); setNewNotebook(true);
          }}
          onRename={(book) => {
            setRenamingNotebook(book.id); setNotebookName(book.name);
            setNotebookParent(book.parent_id || ""); setNewNotebook(true);
          }}
          dropTarget={dropNotebook}
          onDragTarget={setDropNotebook}
          onMove={(id, notebook) => {
            const patch = { notebook_id: notebook, parentPageId: booksById.get(notebook)?.page?.id || (notebook.startsWith("page-folder-") ? notebook.slice(12) : null) };
            if (selected.has(id)) void batch(patch);
            else void patchNote(id, patch).then(() => loadList());
          }}
        />
        {tagNames.length > 0 && (
          <>
            <button
              className="section-label tag-disclosure"
              aria-expanded={tagsExpanded}
              onClick={() => setTagsExpanded(!tagsExpanded)}
            >
              <span>{uiText("標籤")}</span>
              {tagsExpanded ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              )}
            </button>
            {tagsExpanded && (
              <div className="tags-nav">
                {tagNames.map(
                  (t) => (
                    <button
                      key={t}
                      className={scope === "tag" && tag === t ? "active" : ""}
                      onClick={() => navigate("tag", t)}
                    >
                      <Tag size={14} />
                      {t}
                    </button>
                  ),
                )}
              </div>
            )}
          </>
        )}
      </div>
      <div className="nav-bottom">
        <div className="sidebar-utilities">
<details className="workspace-tools-menu"><summary title={uiText("工作區工具")}><Columns2 size={16}/><span>{uiText("工具")}</span><ChevronUp size={12}/></summary>        <div className="popover-menu workspace-tools-options" onClick={event => { if ((event.target as HTMLElement).closest("button")) event.currentTarget.closest("details")?.removeAttribute("open"); }}>
          <button className={tasksView ? "active" : ""} aria-current={tasksView ? "page" : undefined} onClick={() => void showTasks()}><ListChecks size={18} />{uiText("任務")}</button>
          <button className={graph ? "active" : ""} aria-label={uiText("知識圖譜")} aria-current={graph ? "page" : undefined} onClick={() => showGraph()}><Network size={18} />{uiText("知識圖譜")}</button>
          <button className={!wideWorkspace && scope === "canvas" ? "active" : ""} aria-current={!wideWorkspace && scope === "canvas" ? "page" : undefined} onClick={() => navigate("canvas")}><PenTool size={18} />{uiText("白板")}</button>
        </div>
</details>
          <button className="nav-settings" title={uiText("設定")} onClick={() => { setMobileNav(false); setSettings(true); }}><Settings size={16} /><span>{uiText("設定")}</span></button>
          <button
            className={
              "icon-button" +
              (scope === "trash" ? " active" : "") +
              (dropNotebook === "scope:trash" ? " drop-target" : "")
            }
            aria-label={uiText("垃圾桶")}
            title={uiText("垃圾桶")}
            onClick={() => navigate("trash")}
            onDragOver={(e) => {
              if (e.dataTransfer.types.includes("kanso/note")) {
                e.preventDefault();
                setDropNotebook("scope:trash");
              }
            }}
            onDragLeave={() => {
              if (dropNotebook === "scope:trash") setDropNotebook("");
            }}
            onDrop={(e) => {
              const id = e.dataTransfer.getData("kanso/note");
              setDropNotebook("");
              if (!id) return;
              e.preventDefault();
              if (selected.has(id)) void batch({ trashed: true });
              else void patchNote(id, { trashed: true }).then(() => loadList());
            }}
          >
            <Trash2 size={16} />
          </button>
          <button className="icon-button" aria-label={uiText("操作教學")} title={uiText("操作教學")} onClick={() => { setMobileNav(false); setTutorials(true); }}><CircleHelp size={16} /></button>
          <button className="icon-button" aria-label={theme === "light" ? uiText("深色模式") : uiText("淺色模式")} title={theme === "light" ? uiText("深色模式") : uiText("淺色模式")} onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>
      </nav>
    </>
  );
  const listTitle =
    scope === "notebook"
      ? selectedBook?.page?.title || selectedBook?.name
      : scope === "tag"
        ? "# " + tag
        : scopeLabels[scope];
  const emptyListText = query ? "沒有符合的筆記" : emptyScopeText[scope] || "還沒有筆記";
  const showingList = (compact && !mobileDetail) || new URLSearchParams(location.search).get("view") === "list";
  const browserTitle = !boot || requiresAuth ? "" : knowledgeDesk ? uiText("筆記總覽") : tasksView ? uiText("任務") : courseLibrary ? uiText("教材") : graph ? uiText("知識圖譜")
    : showingList ? listTitle
    : active?.title || (detailError ? uiText("無法開啟筆記") : listTitle);
  useEffect(() => {
    const next = browserTitle ? browserTitle + " · Kanso" : "Kanso";
    const update = () => {
      // Keep native title typing in one transaction; refresh the tab on leaving it.
      if (document.activeElement?.matches(".document-title")) return;
      if (document.title !== next) document.title = next;
    };
    const afterFocus = () => queueMicrotask(update);
    update();
    document.addEventListener("focusout", afterFocus);
    return () => document.removeEventListener("focusout", afterFocus);
  }, [browserTitle]);
  const sorted = useMemo(() => {
    if (listFailure && !listMatchesQuery) return [];
    if (scope === "recent") {
      const known = new Map(listRows.map((note) => [note.id, note]));
      return tabs.recent
        .map((tab) => known.get(tab.id) || noteFromTab(tab))
        .filter(
          (note) =>
            !note.trashed &&
            (!query ||
              known.has(note.id) ||
              (note.title + " " + note.excerpt)
                .toLocaleLowerCase()
                .includes(query.toLocaleLowerCase())),
        );
    }
    if (sort === "source" || sort === "manual" || query.trim()) return listRows;
    return [...listRows].sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title, "zh-Hant")
        : sort === "created"
          ? noteListDate(b,true).localeCompare(noteListDate(a,true))
          : sort === "oldest"
            ? Number(!noteListDate(a))-Number(!noteListDate(b)) || noteListDate(a).localeCompare(noteListDate(b))
            : noteListDate(b).localeCompare(noteListDate(a)),
    );
  }, [listRows, sort, scope, tabs.recent, query, listFailure, listMatchesQuery]);
  const allLoadedSelected =
    selecting && sorted.some(note => !note.expenseTarget) && sorted.filter(note => !note.expenseTarget).every((note) => selected.has(note.id));
  const tutorial = tutorialLessons[tutorialIndex];
  const [measuredRowHeight, setMeasuredRowHeight] = useState(0);
  const [pendingListFocus, setPendingListFocus] = useState<string | null>(null);
  const rowMeasurementLayout = useRef({ width: 0, query: "", sourceList: false, browseOnly: false });
  const rowHeight = Math.max(sourceList ? 60 : 82, measuredRowHeight),
    start = query.trim() ? 0 : Math.max(0, Math.floor(scrollTop / rowHeight) - 4),
    visible = query.trim() ? sorted : sorted.slice(
      start,
      start + Math.ceil(listHeight / rowHeight) + 8,
    ),
    currentNotebook = active ? booksById.get(active.notebook_id) : undefined;
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || query.trim()) return;
    const copies = Array.from(list.querySelectorAll<HTMLElement>(".note-row-copy"));
    const measure = () => {
      const width = list.clientWidth;
      if (!width) return;
      const previous = rowMeasurementLayout.current;
      const layoutChanged = previous.width !== width || previous.query !== listQuery ||
        previous.sourceList !== sourceList || previous.browseOnly !== browseOnly;
      rowMeasurementLayout.current = { width, query: listQuery, sourceList, browseOnly };
      const height = Math.ceil(Math.max(sourceList ? 60 : 82, ...copies.map(copy => {
        const style = getComputedStyle(copy.closest(".note-open")!);
        return copy.getBoundingClientRect().height + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      })));
      // A taller row can leave the virtual window after resizing its shared height.
      if (height === rowHeight || (!layoutChanged && height < rowHeight)) return;
      const index = Math.floor(list.scrollTop / rowHeight);
      if (sorted[index]) scrollAnchor.current = { id: sorted[index].id, top: list.scrollTop, inset: list.scrollTop - index * rowHeight };
      setMeasuredRowHeight(height);
    };
    const observer = new ResizeObserver(measure);
    copies.forEach(copy => observer.observe(copy));
    measure();
    return () => observer.disconnect();
  }, [sourceList, browseOnly, listQuery, visible[0]?.id, visible.length, rowHeight]);
  const trail: TrailItem[] = [];
  if (active) {
    const ownFolder = booksByPage.get(active.id);
    const chain: Notebook[] = [];
    let book = ownFolder?.parent_id ? booksById.get(ownFolder.parent_id) : currentNotebook;
    const visited = new Set<string>();
    while (book && !visited.has(book.id)) {
      visited.add(book.id); chain.unshift(book);
      book = book.parent_id ? booksById.get(book.parent_id) : undefined;
    }
    for (const item of chain) trail.push({id:item.id,title:item.page?.title || item.name,open:() => openNotebook(item)});
    if (!ownFolder) for (const page of active.breadcrumbs || []) {
      const folder = booksByPage.get(page.id);
      if (!chain.some(item => item.page?.id === page.id)) trail.push({ id:page.id,title:folder?.page?.title || page.title || "未命名",open:() => folder ? openNotebook(folder) : void openNote(page.id) });
    }
  }
  useLayoutEffect(() => {
    const anchor = scrollAnchor.current, list = listRef.current;
    scrollAnchor.current = null;
    if (!anchor || !list || list.scrollTop !== anchor.top) return;
    const index = sorted.findIndex((note) => note.id === anchor.id);
    if (index >= 0) list.scrollTop = index * rowHeight + anchor.inset;
  }, [sorted, rowHeight]);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !pendingListFocus) return;
    const index = sorted.findIndex(note => note.id === pendingListFocus);
    if (index < 0) { setPendingListFocus(null); return; }
    const top = index * rowHeight;
    if (!query.trim()) {
      if (top < list.scrollTop) list.scrollTop = top;
      else if (top + rowHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = top + rowHeight - list.clientHeight;
      setScrollTop(list.scrollTop);
    }
    const frame = requestAnimationFrame(() => {
      const button = list.querySelector<HTMLElement>('[data-note-id="' + CSS.escape(pendingListFocus) + '"]');
      if (!button) return;
      button.scrollIntoView({ block: "nearest" });
      button.focus({ preventScroll: true });
      setPendingListFocus(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingListFocus, rowHeight, start, visible.length, sorted, listHeight, query]);
  useEffect(() => {
    const id = active?.id;
    if (!id || graph) return;
    const list = listRef.current;
    if (list && sorted.length) {
      const idx = sorted.findIndex((note) => note.id === id);
      if (idx >= 0) {
        const top = idx * rowHeight;
        const viewHeight = list.clientHeight || listHeight;
        if (top < list.scrollTop || top + rowHeight > list.scrollTop + viewHeight) {
          const nextTop = Math.max(0, top - Math.floor((viewHeight - rowHeight) / 2));
          list.scrollTop = nextTop;
          setScrollTop(nextTop);
        }
      }
    }
  }, [active?.id, graph]);
  function finishTitleEdit() {
    setActive(previous => previous ? { ...previous, title: previous.title.trim() || "未命名" } : previous);
    void flushTitle();
  }
  function updateTitle(value: string) {
    if (!active) return;
    const id = active.id;
    try { persistMetadataDraft(id, { title: value.trim() || "未命名" }); }
    catch { setError(uiText("裝置無法保存草稿，請釋放瀏覽器儲存空間後重試。")); }
    setActive({ ...active, title: value });
    if (pendingTitle.current) clearTimeout(pendingTitle.current.timer);
    setTitlePending(true);
    pendingTitle.current = { id, value, timer: setTimeout(flushTitle, 400) };
  }
  function endSelection() {
    setSelecting(false);
    setSelected((previous) => previous.size ? new Set() : previous);
  }
  function beginSelection() {
    if (!listMatchesQuery || !sorted.length) return;
    setSelecting(true);
    requestAnimationFrame(() =>
      listRef.current?.querySelector<HTMLInputElement>(".note-select")?.focus({ preventScroll: true }),
    );
  }
  useEffect(endSelection, [scope, notebookId, tag, query, sort]);
  async function batch(patch: Partial<Note>) {
    if (!listMatchesQuery || !selected.size) return;
    await Promise.all([...selected].map((id) => patchNote(id, patch)));
    endSelection();
    void loadList();
  }
  function intercept(e: React.MouseEvent) {
    if (e.defaultPrevented || (e.button !== 0 && e.button !== 1) || (e.altKey && !e.shiftKey)) return;
    const anchor = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute("download")) return;
    const target = internalNoteLink(anchor.href, location.href);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.button === 1 || e.shiftKey) {
      const url = new URL(anchor.href);
      if (target.block) { url.searchParams.set("block", target.block); url.hash = ""; }
      window.open(url.href, "_blank", "noopener,noreferrer");
      return;
    }
    void openNote(target.id, target.block, e.metaKey || e.ctrlKey ? "new" : "current");
  }
  function toggleRow(id: string) {
    if (!listMatchesQuery || !sorted.some((note) => note.id === id && !note.expenseTarget)) return;
    setSelecting(true);
    setSelected((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function showRowMenu(note: Note, x: number, y: number, trigger?: HTMLElement) {
    rowContext.open(note, { x, y, trigger });
  }
  function rowMenuIds() {
    return rowMenu && selected.has(rowMenu.note.id) && selected.size > 1 ? [...selected] : rowMenu ? [rowMenu.note.id] : [];
  }
  async function duplicateNotes(ids: string[]) {
    try {
      await flushTitle();
      await flushEditors();
      const copies: Note[] = [];
      for (const id of ids) copies.push(await api<Note>("/notes/" + encodeURIComponent(id) + "/duplicate", { method: "POST", body: "{}" }));
      await Promise.all([refresh(), loadList()]);
      if (copies[0]) await openNote(copies[0].id, undefined, "new", copies[0]);
    } catch (reason) { report(reason); }
  }
  async function moveToNotebook(ids: string[], notebook: string) {
    let failure: Error | undefined;
    const parentPageId = booksById.get(notebook)?.page?.id || (notebook.startsWith("page-folder-") ? notebook.slice(12) : null);
    await Promise.all(ids.map(id => patchNote(id, { notebook_id: notebook, parentPageId }, error => { failure ??= error; })));
    if (failure) throw failure;
    endSelection();
    await loadList();
  }
  function closeManyTabs(ids: string[]) {
    const next = tabs.closeMany(ids);
    if (next) void openNote(next, undefined, "replace");
  }
  function closeDocumentMenu() {
    document.querySelector(".document-menu")?.removeAttribute("open");
  }
  function dismissPanel() {
    setPanel("");
    panelTrigger.current?.focus({ preventScroll: true });
  }
  function togglePanel(name: string) {
    if (panel === name) {
      dismissPanel();
      return;
    }
    const trigger = document.activeElement;
    panelTrigger.current =
      trigger instanceof HTMLElement
        ? trigger.closest("details")?.querySelector("summary") || trigger
        : null;
    setAgent(false); setFocusMode(false);
    setPanel(name);
    if (!["links", "graph"].includes(name)) setPinnedContext(null);
    closeDocumentMenu();
  }
  useEffect(() => {
    if (panel) panelClose.current?.focus({ preventScroll: true });
  }, [panel]);
  async function copyNoteLink(
    id: string,
    href = location.origin + "/?" + new URLSearchParams({ note: id }),
  ) {
    try {
      await copyText(href);
      setCopiedNote(id);
    } catch (error) {
      report(error);
    }
  }
  useEffect(() => {
    if (!copiedNote) return;
    const timer = setTimeout(() => setCopiedNote(""), 1600);
    return () => clearTimeout(timer);
  }, [copiedNote]);
  function toggleFocus() {
    setFocusMode(!focusMode);
    setAgent(false);
    setPanel("");
    closeDocumentMenu();
  }
  async function openDaily() {
    const date = new Date().toLocaleDateString("sv-SE");
    async function openCachedDaily() {
      const cached = [...localNotes(), ...allNotes, ...cache.current.values()].find(note =>
        !note.trashed && (note.dailyDate || note.content?.dailyDate) === date);
      if (!cached) throw new Error(uiText("今天的每日筆記尚未下載，連線後即可開啟或建立。"));
      await openNote(cached.id, undefined, "current", cached);
    }
    try {
      if (!navigator.onLine) { await openCachedDaily(); return; }
      try {
        const note = await api<Note>("/daily-notes", { method: "POST", body: JSON.stringify({ date, notebook_id: defaultNotebook, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }) });
        cacheNote(note); await refresh(); await openNote(note.id);
      } catch (reason: any) {
        if (!reason.offline) throw reason;
        await openCachedDaily();
      }
    } catch (reason) { report(reason); }
  }
  function workspaceLayout() {
    return { ...layout, tabs: tabs.tabs, current: active?.id };
  }
  async function restoreWorkspace(value: Record<string, any>) {
    await flushEditors(); await flushTitle();
    if (Array.isArray(value.tabs) && value.tabs.length) tabs.restore(value.tabs, value.current || value.tabs[0].id);
    const restored = { ...layout };
    for (const field of ["navHidden", "listHidden", "focusMode", "headerCollapsed", "navWidth", "listWidth", "splitDirection", "paneSizes", "editorPanes", "mobilePane", "panel", "panelWidth", "sidePeekWidth", "pinnedContext"] as const) {
      if (value[field] !== undefined) (restored as any)[field] = value[field];
    }
    if (!value.editorPanes && value.secondary?.id) restored.editorPanes = [{...value.secondary, mode:"split", key:uuidv4(), pinned:true}];
    if (value.current) await openNote(value.current, undefined, "replace");
    setLayout(restored);
    setWorkspacesPanel(false);
  }
  async function applyWorkspaceMode(mode: WorkspaceMode) {
    try {
      await flushEditors(); await flushTitle();
      setGraph(false); setCourseLibrary(false); setTasksView(false); setMobileDetail(true); setAgent(false);
      if (mode === "write") { setFocusMode(true); setPanel(""); return; }
      setFocusMode(false);
      if (mode === "browse") {
        setNavHidden(false); setListHidden(false); setPanel(""); setEditorPanes([]); setPaneSizes([]); setMobilePane("primary");
      } else if (mode === "research" || mode === "graph") {
        setNavHidden(false); setListHidden(true); setPanel(mode === "graph" ? "graph" : "links"); setPinnedContext(null);
      } else {
        setNavHidden(true); setListHidden(true); setPanel("");
        if (!editorPanes.length && active) await openSecondary({ id: tabs.recent.find(item => item.id !== active.id)?.id || active.id, mode:"split" });
      }
    } catch (reason) { report(reason); }
  }
  async function exploreRelations(id: string, depth = 1) {
    try {
      const virtualCourse = id.startsWith("coursehub:lesson:");
      const note = virtualCourse
        ? await api<Note>("/courses/import", { method: "POST", body: JSON.stringify({ id: id.slice("coursehub:lesson:".length) }) })
        : allNotes.find(item => item.id === id) || await api<Note>("/notes/" + encodeURIComponent(id));
      if (virtualCourse) await refresh();
      if (pinnedContext) setPinnedContext({id:note.id,title:note.title});
      else if (activeId.current !== note.id) await openNote(note.id);
      setContextDepth(depth); setPanel("graph"); setFocusMode(false);
    } catch (reason) { report(reason); }
  }
  function renderSecondary(pane?: EditorPane) {
    const state = pane ? { ...pane, id: pane.pinned ? pane.id : activeId.current || pane.id,
      block: pane.pinned ? pane.block : jump?.id === activeId.current ? jump.block : undefined } : secondary;
    if (!state) return null;
    const changePane = (change: Partial<EditorPane>) => pane && setEditorPanes(previous => previous.map(item => item.key === pane.key ? { ...item, ...change } : item));
    return <FeatureBoundary label={uiText("並排筆記")} fallback={<Loading/>}><SecondaryNote state={state} notes={allNotes} notebooks={notebooks} theme={theme}
      previewOrigin={boot?.previewOrigin || ""} onNavigate={(id, block) => pane ? changePane({id,block,pinned:true}) : setSecondary(current => current ? { ...current, id, block } : null)}
      onClose={() => pane ? closeEditorPane(pane.key) : setSecondary(null)}
      onMode={mode => { if (mode === "split") { void openSecondary({ ...state, mode }); setSecondary(null); } else setSecondary(current => current ? { ...current, mode } : null); }}
      onSideResize={state.mode === "side" ? setSidePeekWidth : undefined}
      pinned={pane?.pinned} onTogglePin={pane ? () => changePane({pinned:!pane.pinned,id:state.id}) : undefined}
      onAddPane={() => void openSecondary({ id:state.id, block:state.block, mode:"split" })}
      onChangeDirection={() => setSplitDirection(value => value === "horizontal" ? "vertical" : "horizontal")}
      beginTransition={pane ? () => beginPaneTransition(pane.key) : beginSecondaryTransition} onOpenFull={openEditorNote} onPatch={saveAppearance} flushRef={pane ? paneFlush(pane.key) : secondaryFlushRef}/></FeatureBoundary>;
  }
  const assignedKeys = Object.values(shortcuts);
  const paletteActions: PaletteAction[] = [
    { id: "tasks", title: uiText("任務"), keywords: "task todo 提醒 到期 重複 任務", icon: ListChecks, run: () => { void showTasks(); } },
    { id: "advanced-search", title: uiText("搜尋筆記與附件"), keywords: "搜尋 條件 附件 已儲存 search", icon: Search, run: () => setSearchPanel({query}) },
    { id: "daily", title: uiText("每日筆記"), keywords: "daily today 今日 日記", icon: CalendarDays, run: () => { void openDaily(); } },
    { id: "templates", title: uiText("範本"), keywords: "template 範本 模板", icon: FileText, run: () => setTemplatesPanel(true) },
    { id: "offline", title: uiText("離線下載"), keywords: "offline download 離線 下載", icon: Download, run: () => setOfflineManager(true) },
    { id: "workspace-layout", title: uiText("工作區排列"), keywords: "workspace layout 工作區 排列", icon: Columns2, run: () => setWorkspacesPanel(true) },
    { id: "vault", title: uiText("Markdown 資料夾"), keywords: "vault obsidian markdown 同步 資料夾", icon: FolderSync, run: () => setVaultPanel(true) },
    ...(active ? [{ id: "split-note", title: uiText("並排閱讀"), keywords: "split 窗格 分割 並排", icon: Columns2, run: () => { void openSecondary({ id: tabs.recent.find(item => item.id !== active.id)?.id || active.id, mode: "split" }); } }] : []),
    {
      id: "new",
      title: createLabel,
      keywords: "new note 建立",
      icon: Plus,
      shortcut: shortcuts.new,
      run: () => {
        void createNote(
          undefined,
          undefined,
          undefined,
          commandNewTab ? "new" : "current",
        );
      },
    },
    {
      id: "capture",
      title: uiText("快速記錄"),
      keywords: "quick capture 收件匣",
      icon: SquarePen,
      shortcut: shortcuts.capture,
      run: () => void openCapture(),
    },
    {
      id: "graph",
      title: uiText("知識圖譜"),
      keywords: "graph relations 關係",
      icon: Network,
      run: () => showGraph(),
    },
    {
      id: "focus",
      title: focusMode ? uiText("結束專注模式") : uiText("專注模式"),
      keywords: "focus zen 全螢幕 閱讀",
      icon: focusMode ? Minimize2 : Maximize2,
      run: toggleFocus,
    },
    {
      id: "settings",
      title: uiText("設定"),
      keywords: "settings 設定 外觀 快捷鍵",
      icon: Settings,
      run: () => setSettings(true),
    },
    {
      id: "agent",
      title: uiText("開啟 AI 助理"),
      keywords: "assistant 助理 AI",
      icon: Sparkles,
      run: () => setAgent(true),
    },
    ...(tabs.lastClosed
      ? [
          {
            id: "reopen",
            title: uiText("重新開啟關閉的分頁"),
            keywords: "reopen tab 復原",
            icon: History,
            shortcut: assignedKeys.includes("Ctrl+Shift+T") ? undefined : "Ctrl+Shift+T",
            run: () => keyAction.current.reopen(),
          },
        ]
      : []),
  ];
  const [chromeRoot, setChromeRoot] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!chromeRoot) return;
    const toolbar = chromeRoot.querySelector<HTMLElement>(".content-toolbar");
    const dock = chromeRoot.querySelector<HTMLElement>(".mobile-dock");
    const measure = () => {
      chromeRoot.style.setProperty("--content-toolbar-size", (toolbar?.offsetHeight || 0) + "px");
      chromeRoot.style.setProperty("--mobile-dock-size", (dock?.offsetHeight || 0) + "px");
    };
    const observer = new ResizeObserver(measure);
    if (toolbar) observer.observe(toolbar);
    if (dock) observer.observe(dock);
    measure();
    return () => observer.disconnect();
  }, [chromeRoot, compact, focusMode, agent, readingCourse, mobileDetail, wideWorkspace, browseOnly, opening]);
  if (requiresAuth)
    return (
      <main className="auth-screen">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            signIn();
          }}
        >
          <div className="brand">
            <span className="brand-ring" />
            kanso
          </div>
          {authMethod !== "google" && <label>{uiText("工作區存取碼")}<input
              type="password"
              aria-label={uiText("工作區存取碼")}
              autoComplete="current-password"
              autoFocus
              required
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
            />
          </label>}
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="primary-button" disabled={authBusy}>
            {authMethod === "google" ? uiText("使用 Google 登入") : authBusy ? uiText("連線中…") : uiText("連線")}
          </button>
        </form>
      </main>
    );
  if (loading)
    return (
      <div className="boot-screen">
        <span className="brand-ring" />
        <span>kanso</span>
      </div>
    );
  if (!boot)
    return (
      <main className="workspace-load-error">
        <div role="alert">
          <CircleAlert size={28} aria-hidden="true" />
          <h1>{uiText("無法開啟工作區")}</h1>
          {error && <p>{error}</p>}
        </div>
        <button className="primary-button" onClick={() => location.reload()}>{uiText("重試")}</button>
      </main>
    );
  const showMobileDock = compact && !focusMode && !agent && !(readingCourse && mobileDetail && !wideWorkspace && !browseOnly && !opening);
  const inMobileList = compact && !mobileDetail;
  const collectionBrowse = browseOnly && !wideWorkspace && !agent && !opening;
  const WorkspaceBrowse = collectionBrowse ? "div" : "aside";
  const inListWorkspace = inMobileList || collectionBrowse;
  const errorMessage = error && <div role="alert" className={inListWorkspace ? "note-list-error" : "app-error"}>
    <span>{error}</span>
    {inListWorkspace && failedSaveCount > 0 && <button type="button" onClick={() => void retryFailedSaves()}>{uiText("重試")}</button>}
    <button type="button" aria-label={uiText("關閉錯誤訊息")} className="icon-button" onClick={() => setError("")}>
      <X size={15} />
    </button>
  </div>;
  const renderCurrentSaveStatus = (indicator = false) => (!browseOnly && active && !wideWorkspace && !readingCourse) || failedSaveCount > 0 ? <SaveStatus indicator={indicator} statusId={indicator ? "current-note-save-status" : undefined}
              pending={metadataSaving > 0 || metadataDraftCount > 0 || localNoteCount > 0 || titlePending || htmlPending}
              failed={failedSaveCount > 0}
              localPending={opening || htmlPending}
              localFailed={metadataLocalErrorCount > 0}
              onRetry={() => { void retryFailedSaves(); }}
            /> : !online && <span className="offline-status"><WifiOff size={15} />{uiText("離線")}</span>;
  return (
    <div
      ref={setChromeRoot}
      className={
        "workspace " +
        (knowledgeDesk ? "desk-open " : "") +
        (collectionBrowse ? "collection-browse " : "") +
        (navHidden ? "nav-hidden " : "") +
        (effectiveListHidden ? "list-hidden " : "") +
        (mobileDetail ? "mobile-detail " : "") +
        (showMobileDock ? "with-mobile-dock " : "") +
        (graph ? "graph-open " : "") +
        (focusMode ? "focus-mode " : "") +
        (agentDocked ? "agent-docked " : "") +
        (secondary?.mode === "side" ? "has-side-peek " : "")
      }
      style={
        {
          "--nav-width": navWidth + "px",
          "--list-width": (query.trim() ? Math.max(320, listWidth) : listWidth) + "px",
          "--context-width": panelWidth + "px",
          ...(sidePeekWidth != null ? {"--side-peek-preferred": sidePeekWidth + "px"} : {}),
        } as CSSProperties
      }
      onClickCapture={intercept}
      onAuxClickCapture={intercept}
      onDragOver={(e) => {
        if (!capture && workspaceFileDrag(e)) {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
          showDropHint();
        } else if (workspaceDragOver) clearDropHint();
      }}
      onDragLeave={(e) => {
        if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
        clearDropHint();
      }}
      onDrop={(e) => {
        clearDropHint();
        if (!capture && workspaceFileDrag(e) && e.dataTransfer.files.length) {
          e.preventDefault();
          void importFiles(e.dataTransfer.files);
        }
        localDrag.current = false;
      }}
    >
      {workspaceDragOver && (
        <div className="workspace-drop-overlay">
          <div className="workspace-drop-card" role="status">
            <Upload size={19} />
            <strong>{uiText("放開以匯入至工作區")}</strong>
            <button type="button" className="icon-button" aria-label={uiText("關閉匯入提示")} onClick={clearDropHint}><X size={16}/></button>
          </div>
        </div>
      )}
      <WorkspaceBrowse className="workspace-browse" aria-label={collectionBrowse ? undefined : uiText("導覽與筆記清單")}>
      <div id="workspace-navigation" className="sidebar">{nav}</div>
      <Resizer
        name={uiText("導覽欄寬度")}
        controls="workspace-navigation"
        width={navWidth}
        min={180}
        max={360}
        defaultWidth={216}
        onResize={(v) => setNavWidth(Math.max(180, Math.min(v, 360)))}
      />
      <section id="workspace-notes" role={collectionBrowse ? "main" : undefined} aria-label={collectionBrowse ? listTitle : undefined} className={"notes-pane" + (sourceList ? " source-list" : "") + (selecting ? " selecting-notes" : "") + (query.trim() ? " search-results" : "")}>
        <header className={"list-header" + (listFilterOpen || query ? " filtering" : "")}>
          {collectionBrowse && <div className="collection-history">
            {navHidden && <button type="button" className="icon-button" aria-label={uiText("展開導覽欄")} onClick={() => setNavHidden(false)}><PanelLeft size={17}/></button>}
            <button type="button" className="icon-button" aria-label={uiText("上一頁")} disabled={!tabs.canBack} onClick={() => tabs.back()}><ChevronLeft size={17}/></button>
            <button type="button" className="icon-button" aria-label={uiText("下一頁")} disabled={!tabs.canForward} onClick={() => tabs.forward()}><ChevronRight size={17}/></button>
          </div>}
          <button
            className="icon-button mobile-menu"
            aria-label={uiText("開啟導覽")}
            onClick={() => setMobileNav(true)}
          >
            <Menu size={19} />
          </button>
          <h1 title={listTitle}>{listTitle}</h1>
          {!listFilterOpen && !query && <button type="button" className="icon-button list-filter-toggle" aria-label={uiText("搜尋筆記") + " · " + listTitle} title={uiText("搜尋筆記") + " · " + listTitle} onClick={() => setListFilterOpen(true)}><Search size={17}/></button>}
          {(listFilterOpen || query) && (<label className="list-search search-field" data-open="true">
          <Search size={16} />
          <input
            autoFocus
            placeholder={listTitle}
            aria-label={uiText("搜尋筆記") + " · " + listTitle}
            aria-controls="workspace-note-list"
            value={query}
            onKeyDown={(event) => {
              if (isComposingKey(event.nativeEvent)) return;
              if (event.key === "Escape") { event.preventDefault(); if (query) setQuery(""); else setListFilterOpen(false); return; }
              if (!listMatchesQuery || listFailure || !sorted.length) return;
              if (event.key === "Enter") {
                event.preventDefault();
                const note = sorted[0];
                if (selecting) toggleRow(note.id);
                else void openNote(note.id, note.match_block, event.ctrlKey || event.metaKey ? "new" : "current", note);
              } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const position = event.key === "ArrowUp" ? sorted.length - 1 : 0;
                const list = listRef.current, target = sorted[position];
                if (!list || !target) return;
                list.scrollTop = Math.max(0, position * rowHeight - (event.key === "ArrowUp" ? list.clientHeight - rowHeight : 0));
                setScrollTop(list.scrollTop);
                requestAnimationFrame(() => list.querySelector<HTMLElement>('[data-note-id="' + CSS.escape(target.id) + '"]')?.focus({ preventScroll: true }));
              }
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setScrollTop(0);
              listRef.current?.scrollTo(0, 0);
            }}
          />
          {!!query.trim() && scope !== "trash" && <button type="button" className={"icon-button list-archive-toggle" + (includeArchive ? " active" : "")} aria-label={uiText("搜尋封存筆記")} title={uiText("搜尋封存筆記")} aria-pressed={includeArchive} onClick={()=>setIncludeArchive(value=>!value)}><Archive size={15}/></button>}
          <button className="icon-button" aria-label={uiText("搜尋條件與附件")} title={uiText("搜尋條件與附件")} onClick={() => setSearchPanel({query})}><SlidersHorizontal size={15}/></button>
          {query && (
            <button
              className="icon-button"
              aria-label={uiText("清除搜尋")}
              onClick={(event) => { setQuery(""); event.currentTarget.closest("label")?.querySelector("input")?.focus(); }}
            >
              <X size={13} />
            </button>
          )}
          {!query && <button type="button" className="icon-button" aria-label={uiText("關閉搜尋")} onClick={() => setListFilterOpen(false)}><X size={15}/></button>}
        </label>)}
          {scope !== "trash" && <button type="button" className="icon-button list-create mobile-list-create" aria-label={uiText("在 {0} 新增筆記",[listTitle])} title={uiText("新增筆記")} onClick={() => void createNote()}><Plus size={18}/></button>}
          {collectionBrowse && <button type="button" className="icon-button collection-agent" aria-label={uiText("AI 助理")} title={uiText("AI 助理")} onClick={() => { setAgent(true); setPanel(""); }}><Sparkles size={17}/></button>}
          <button
            className="icon-button list-collapse"
            aria-label={uiText("收合筆記清單")}
            title={uiText("收合筆記清單")}
            onClick={() => { if (wideWorkspace) setWideListShown(false); else setListHidden(true); }}
          >
            <PanelRightClose size={16} />
          </button>
          <button
            className="select-loaded"
            aria-label={selecting ? uiText("取消選取") : uiText("選取筆記")}
            title={selecting ? uiText("取消選取") : uiText("選取筆記")}
            aria-pressed={selecting}
            disabled={!listMatchesQuery || (!selecting && !sorted.length)}
            onClick={selecting ? endSelection : beginSelection}
          >
            {selecting ? <Check size={15} /> : <ListChecks size={15} />}
            {selecting && <span>{uiText("完成")}</span>}
          </button>
          {scope !== "recent" && (
            <details className="sort-menu">
              <summary className="icon-button" aria-label={collectionBrowse ? uiText("清單選項") : uiText("排序")}>
                <ArrowUpDown className="list-sort-symbol" size={16} />
                {collectionBrowse && <MoreHorizontal className="collection-options-symbol" size={18} />}
              </summary>
              <div className="popover-menu">
                {collectionBrowse && <>
                  <button className="collection-mobile-action" disabled={!listMatchesQuery || (!selecting && !sorted.length)} onClick={event => { if (selecting) endSelection(); else beginSelection(); event.currentTarget.closest("details")?.removeAttribute("open"); }}><ListChecks size={16}/>{selecting ? uiText("取消選取") : uiText("選取筆記")}</button>
                  <button className="collection-mobile-action" onClick={event => { setAgent(true); setPanel(""); event.currentTarget.closest("details")?.removeAttribute("open"); }}><Sparkles size={16}/>{uiText("AI 助理")}</button>
                  {scope !== "trash" && <button className="collection-mobile-action" onClick={event => { setTemplatesPanel(true); event.currentTarget.closest("details")?.removeAttribute("open"); }}><FileText size={16}/>{uiText("從範本建立")}</button>}
                  <hr className="collection-mobile-action"/>
                </>}
                {[
                  ...(sourceList ? [["source", uiText("頁面順序")]] : []),
                  ["manual", uiText("手動排序")],
                  ["created", uiText("筆記日期")],
                  ["updated", uiText("最近更新")],
                  ["title", uiText("依標題")],
                  ["oldest", uiText("最早更新")],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={(e) => {
                      rememberListSort(id);
                      setScrollTop(0);
                      listRef.current?.scrollTo(0, 0);
                      e.currentTarget
                        .closest("details")
                        ?.removeAttribute("open");
                    }}
                  >
                    {label}
                    {sort === id && <Check size={14} />}
                  </button>
                ))}
              </div>
            </details>
          )}
          <NativeAppMenu active={inListWorkspace} />
        </header>

        {selecting && listMatchesQuery && (
          <div className="batch-toolbar" role="group" aria-label={uiText("批次操作")}>
            <label className="batch-all" title={uiText("選取已載入的 {0} 篇筆記", [sorted.length])}>
              <input
                type="checkbox"
                aria-label={allLoadedSelected ? uiText("取消全選") : uiText("選取已載入筆記")}
                checked={allLoadedSelected}
                ref={(node) => {
                  if (node) node.indeterminate = selected.size > 0 && !allLoadedSelected;
                }}
                onChange={() => setSelected(allLoadedSelected ? new Set() : new Set(sorted.filter(note => !note.expenseTarget).map((note) => note.id)))}
              />{uiText("全選")}</label>
            <span className="batch-count" aria-live="polite">{selected.size}{" " + uiText("篇")}</span>
            <button type="button" aria-label={uiText("移至筆記本")} disabled={!selected.size} onClick={() => setMoveNotes({ ids: [...selected] })}>
              <Folder size={15} />{uiText("移至…")}</button>
            <button
              className="batch-export"
              aria-label={uiText("匯出已選筆記")}
              disabled={!selected.size}
              onClick={exportSelected}
            >
              <Download size={15} />{uiText("匯出")}</button>
            <button
              className="icon-button"
              aria-label={uiText("批次收藏")}
              title={uiText("加入最愛")}
              disabled={!selected.size}
              onClick={() => void batch({ favorite: true })}
            >
              <Star size={15} />
            </button>
            <button
              className="icon-button"
              aria-label={scope === "trash" ? uiText("還原已選筆記") : uiText("刪除已選筆記")}
              title={scope === "trash" ? uiText("還原已選筆記") : uiText("移至垃圾桶")}
              disabled={!selected.size}
              onClick={() => void batch({ trashed: scope !== "trash" })}
            >
              {scope === "trash" ? <History size={15} /> : <Trash2 size={15} />}
            </button>
          </div>
        )}
        {scope === "trash" && !query.trim() && listMatchesQuery && !listFailure && listTotal > 0 && (
          <TrashScopeBar count={listTotal} getIds={trashIds} onEmpty={emptyTrash} />
        )}
        {scope === "notebook" && !query.trim() && !selecting && <WorkspaceDirectory book={selectedBook} notebooks={notebooks} order={boot?.settings.workspaceTreeOrder} onOpen={openNotebook}/>}
        {collectionBrowse && <><DatabasePropertySyncNotice onOpen={id => { void openNote(id); }}/><TaskReminderNotice visible={!tasksView} onOpen={() => void showTasks()}/></>}
        {inListWorkspace && errorMessage}
        {listFailure && <div className="note-list-error" role="alert">
          <span>{listFailure.message}</span>
          <button type="button" onClick={() => { void (listFailure.more ? loadMore() : loadList()); }}>{uiText("重試")}</button>
        </div>}
        <div
          id="workspace-note-list"
          className="note-list"
          ref={listRef}
          role="list"
          aria-label={uiText("筆記")}
          aria-busy={!listMatchesQuery && !listFailure}
          onScroll={(e) => {
            const nextTop = e.currentTarget.scrollTop;
            if (Math.floor(nextTop / rowHeight) !== Math.floor(scrollTop / rowHeight)) {
              setScrollTop(nextTop);
            }
            if (
              nextTop + e.currentTarget.clientHeight >
              e.currentTarget.scrollHeight - 1200
            )
              loadMore();
          }}
        >
          <div
            style={query.trim() ? undefined : { height: sorted.length * rowHeight, position: "relative" }}
          >
            {visible.map((n, i) => {
              const Icon = kindIcons[n.kind];
              const excerpt = listExcerpt(n, n.match_excerpt);
              const matchAt = query.trim() ? excerpt.toLocaleLowerCase().indexOf(query.trim().toLocaleLowerCase()) : -1;
              return (
                <div
                  className={
                    "note-row " +
                    (tabs.current === n.id && !graph && !browseOnly ? "selected " : "") +
                    (selected.has(n.id) ? "checked " : "") +
                    (listDragging === n.id ? "is-list-dragging " : "") +
                    (listDrop?.id === n.id ? "list-drop-" + listDrop.placement : "")
                  }
                  key={n.id}
                  style={query.trim() ? undefined : { top: (start + i) * rowHeight, height: rowHeight }}
                  draggable={!n.expenseTarget}
                  data-list-note-id={n.id}
                  {...(n.expenseTarget ? {} : rowContext.bind(n))}
                  onDragEnd={() => {setDropNotebook("");setListDrop(null);setListDragging("");}}
                  onDragStart={(e) => {e.dataTransfer.setData("kanso/note", n.id);setListDragging(n.id);}}
                  onDragOver={event=>{
                    if(query.trim() || scope==="recent" || scope==="trash" || !listDragging || listDragging===n.id)return;
                    event.preventDefault();event.dataTransfer.dropEffect="move";
                    const box=event.currentTarget.getBoundingClientRect();
                    const placement=event.clientY<box.top+box.height/2?"before":"after";
                    if(listDrop?.id!==n.id||listDrop.placement!==placement)setListDrop({id:n.id,placement});
                    const list=listRef.current;
                    if(list){const rect=list.getBoundingClientRect();if(event.clientY<rect.top+40)list.scrollTop-=18;else if(event.clientY>rect.bottom-40)list.scrollTop+=18;}
                  }}
                  onDrop={event=>{
                    const itemId=event.dataTransfer.getData("kanso/note");
                    if(!itemId||query.trim()||scope==="recent"||scope==="trash")return;
                    event.preventDefault();event.stopPropagation();
                    const box=event.currentTarget.getBoundingClientRect();
                    void reorderListNote(itemId,n.id,event.clientY<box.top+box.height/2?"before":"after");
                    setListDrop(null);setListDragging("");
                  }}
                  role="listitem"
                >
                  <input
                    type="checkbox"
                    className="note-select"
                    aria-label={uiText("選取 ") + n.title}
                    checked={selected.has(n.id)}
                    disabled={!listMatchesQuery || !!n.expenseTarget}
                    onChange={() => toggleRow(n.id)}
                  />
                  {!selecting && (!compact || !collectionBrowse || sort === "manual") && !query.trim() && scope!=="recent" && scope!=="trash" && <button type="button" className="list-touch-handle" aria-label={uiText("拖曳排序 ")+n.title} title={uiText("拖曳排序")} onPointerDown={event=>touchListDrag(event,n.id)} onClick={event=>event.stopPropagation()}><GripVertical size={17}/></button>}
                  {!selecting&&n.expenseTarget&&<span className="list-page-icon"><NoteIcon icon={n.icon} fallback={<Icon size={20}/>}/></span>}
                  {!selecting&&!n.expenseTarget&&(!compact||!collectionBrowse||n.icon)&&<button type="button" className="list-page-icon list-icon-edit" aria-label={uiText("更換圖示 ")+n.title} title={uiText("更換圖示")} onClick={event=>{event.stopPropagation();setAppearanceTarget({note:n,field:"icon"});}}><NoteIcon icon={n.icon} fallback={<Icon size={20}/>}/></button>}
                  <button
                    className="note-open"
                    title={n.title || uiText("未命名")}
                    data-note-id={n.id}
                    onPointerEnter={() => warmPage(n.id)}
                    onPointerLeave={() => clearTimeout(navigationIntent.current)}
                    aria-current={
                      tabs.current === n.id && !graph && !browseOnly ? "page" : undefined
                    }
                    aria-pressed={selecting ? selected.has(n.id) : undefined}
                    onClick={(e) => {
                      if (selecting && !n.expenseTarget) toggleRow(n.id);
                      else void openNote(n.id, n.match_block, e.ctrlKey || e.metaKey ? "new" : "current", n);
                    }}
                    onAuxClick={(e) => {
                      if (e.button === 1) {
                        e.preventDefault();
                        void openNote(n.id, undefined, "new", n);
                      }
                    }}
                    onKeyDown={(e) => {
                      if(e.altKey && (e.key==="ArrowUp"||e.key==="ArrowDown") && !query.trim() && scope!=="recent" && scope!=="trash"){
                        e.preventDefault();const target=sorted[start+i+(e.key==="ArrowUp"?-1:1)];
                        if(target)void reorderListNote(n.id,target.id,e.key==="ArrowUp"?"before":"after");return;
                      }
                      if (
                        !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)
                      )
                        return;
                      e.preventDefault();
                      const position =
                        e.key === "Home"
                          ? 0
                          : e.key === "End"
                            ? sorted.length - 1
                            : Math.max(
                                0,
                                Math.min(
                                  sorted.length - 1,
                                  start + i + (e.key === "ArrowDown" ? 1 : -1),
                                ),
                              );
                      const target = sorted[position];
                      const list = listRef.current;
                      if (!list || !target) return;
                      if (query.trim()) {
                        const button = list.querySelector<HTMLElement>('[data-note-id="' + CSS.escape(target.id) + '"]');
                        button?.scrollIntoView({ block: "nearest" });
                        button?.focus({ preventScroll: true });
                        return;
                      }
                      const top = position * rowHeight;
                      if (top < list.scrollTop) list.scrollTop = top;
                      else if (
                        top + rowHeight >
                        list.scrollTop + list.clientHeight
                      )
                        list.scrollTop = top + rowHeight - list.clientHeight;
                      setScrollTop(list.scrollTop);
                      setPendingListFocus(target.id);
                    }}
                  >
                    <div className="note-row-copy">
                      <div className="note-row-title">
                        <span>{n.title || uiText("未命名")}</span>
                        {n.favorite && <Star className="row-star" size={12} fill="currentColor" aria-label={uiText("已收藏")} />}
                      </div>
                      {excerpt && excerpt !== n.title && <p>{matchAt < 0 ? excerpt : <>{excerpt.slice(0, matchAt)}<mark>{excerpt.slice(matchAt, matchAt + query.trim().length)}</mark>{excerpt.slice(matchAt + query.trim().length)}</>}</p>}
                      {!sourceList && <div className="note-row-meta">
                        {scope !== "inbox" && (scope !== "notebook" || n.notebook_id !== notebookId) && <span title={notebookNames.get(n.notebook_id) || kindLabels[n.kind]}>{notebookNames.get(n.notebook_id) || kindLabels[n.kind]}</span>}
                        {noteListDate(n,sort==="created") && <time dateTime={noteListDate(n,sort==="created")}>{noteDate(noteListDate(n,sort==="created"))}</time>}
                      </div>}
                    </div>
                  </button>
                  {!n.expenseTarget && <button
                    className="row-more icon-button"
                    aria-label={uiText("筆記操作 ") + n.title}
                    aria-haspopup="dialog"
                    onClick={(e) => {
                      const box = e.currentTarget.getBoundingClientRect();
                      showRowMenu(n, box.right - 200, box.bottom + 3, e.currentTarget);
                    }}
                  >
                    <MoreHorizontal size={15} />
                  </button>}
                </div>
              );
            })}
          </div>
          {listMatchesQuery && scope !== "recent" && listRows.length < listTotal && (
            <button className="load-more" disabled={pageLoading} onClick={loadMore}>
              {pageLoading ? uiText("載入中…") : uiText("載入更多")}
            </button>
          )}
          {listMatchesQuery && !sorted.length && (
            <div className="empty-list">
              <span>{emptyListText}</span>
              {query ? (
                <button onClick={() => setQuery("")}>{uiText("清除搜尋")}</button>
              ) : (
                scope !== "trash" && (
                  <>
                    <button onClick={() => createNote()}>
                      <Plus size={16} />
                      {createLabel}
                    </button>
                    {scope === "all" && <button onClick={() => importRef.current?.click()}><Upload size={16} />{uiText("匯入筆記")}</button>}
                  </>
                )
              )}
            </div>
          )}
        </div>
        <footer className="list-footer">
          <span aria-live="polite">
            {copiedNote ? uiText("已複製連結") : listFailure && !listMatchesQuery ? uiText("載入失敗") : listMatchesQuery ? (scope === "recent" ? sorted.length : listTotal).toLocaleString(getFormatLocale()) + (sourceList ? uiText(" 頁") : uiText(" 篇筆記")) : uiText("載入中…")}
          </span>
          {scope !== "trash" && <button type="button" className="list-template-create" aria-label={uiText("從範本建立")} title={uiText("從範本建立")} onClick={() => setTemplatesPanel(true)}><FileText size={14} aria-hidden="true"/><span>{uiText("從範本建立")}</span></button>}
        </footer>
      </section>
      <Resizer
        name={uiText("筆記清單寬度")}
        controls="workspace-notes"
        width={listWidth}
        min={240}
        max={480}
        defaultWidth={352}
        onResize={(v) => setListWidth(Math.max(240, Math.min(v, 480)))}
      />
      </WorkspaceBrowse>
      <main className={"content-workspace" + (panel && active && !wideWorkspace && !browseOnly ? " has-context" : "") + (headerCollapsed && !wideWorkspace ? " header-collapsed" : "") + (readingCourse ? " is-reading-course" : "")} >
        {!collectionBrowse && <><DatabasePropertySyncNotice onOpen={id => { void openNote(id); }} /><TaskReminderNotice visible={!tasksView} onOpen={() => void showTasks()} /></>}
        <header className={"content-toolbar" + (active && !wideWorkspace ? " has-note" : "")}>
          {compact && <button type="button" className="icon-button desk-mobile-menu" aria-label={uiText("開啟導覽")} onClick={() => setMobileNav(true)}><Menu size={19}/></button>}
          <button
            className="icon-button mobile-back"
            aria-label={active?.expenseReturnId ? uiText("返回記帳") : history.state?.fromNote ? uiText("返回") + (allNotesById.get(history.state.fromNote)?.title || tabs.recent.find(note => note.id === history.state.fromNote)?.title || uiText("上一頁")) : history.state?.fromDesk ? uiText("返回總覽") : uiText("返回筆記清單")}
            onClick={() => {
              if (active?.expenseReturnId) void openEditorNote(active.expenseReturnId);
              else if (courseLibrary) closeCourseLibrary();
              else if ((history.state?.fromNote || history.state?.fromList || history.state?.fromDesk) && tabs.canBack) tabs.back();
              else showNoteList();
            }}
          >
            <ArrowLeft size={19} />
          </button>
          {focusMode ? (
            <button
              className="icon-button focus-exit"
              aria-label={uiText("結束專注模式")}
              title={uiText("結束專注模式")}
              onClick={toggleFocus}
            >
              <Minimize2 size={17} />
            </button>
          ) : (
            <>
              {navHidden && (
                <button
                  className="icon-button desktop-pane-toggle reveal-nav"
                  aria-label={uiText("展開導覽欄")}
                  title={uiText("展開導覽欄")}
                  onClick={() => setNavHidden(false)}
                >
                  <PanelLeft size={17} />
                </button>
              )}
              {effectiveListHidden && (
                <button
                  className="icon-button desktop-pane-toggle"
                  data-ui-action="show-note-list" aria-label={uiText("展開筆記清單")}
                  title={uiText("展開筆記清單")}
                  onClick={() => { if (agentDocked) setAgent(false); if (wideWorkspace) setWideListShown(true); else { setDeskReading(false); setListHidden(false); } }}
                >
                  <List size={17} />
                </button>
              )}
            </>
          )}
          <div className="history-control">
            <button
              className="icon-button"
              aria-label={uiText("上一頁")}
              title={assignedKeys.includes("Alt+ArrowLeft") ? uiText("上一頁") : uiText("上一頁 (Alt+←)")}
              disabled={!tabs.canBack}
              onClick={() => tabs.back()}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              className="icon-button"
              aria-label={uiText("下一頁")}
              title={assignedKeys.includes("Alt+ArrowRight") ? uiText("下一頁") : uiText("下一頁 (Alt+→)")}
              disabled={!tabs.canForward}
              onClick={() => tabs.forward()}
            >
              <ChevronRight size={17} />
            </button>
          </div>
          {!wideWorkspace && !browseOnly && <PageTrail items={trail} />}
          {knowledgeDesk ? <div className="graph-location"><Compass size={15}/>{uiText("筆記總覽")}</div> : tasksView ? <div className="graph-location"><ListChecks size={15}/>{uiText("任務")}</div> : courseLibrary ? <div className="graph-location"><Folder size={15}/>{uiText("教材")}</div> : graph ? (
            <div className="graph-location">
              <Network size={15} />{uiText("知識圖譜")}</div>
          ) : (
            <NoteTabs
              tabs={tabs.tabs}
              location={trail}
              current={browseOnly ? "" : tabs.current}
              onOpen={(id) => void openNote(id)}
              onClose={closeTab}
              onCloseMany={closeManyTabs}
              onCopy={(id) => void copyNoteLink(id)}
              onRename={(tab) => setRenameNote({ id: tab.id, title: tab.title })}
              onDuplicate={(id) => void duplicateNotes([id])}
              onMove={(id) => {
                const note = active?.id === id ? active : notes.find(note => note.id === id);
                setMoveNotes({ ids: [id], current: note?.parentPageId ? "page-folder-" + note.parentPageId : note?.notebook_id });
              }}
              onAdd={() => showCommands(true)}
            />
          )}
          <div className="toolbar-actions">
            {!browseOnly && active && !wideWorkspace && <DocumentTags key={active.id} tags={active.tags || []} disabled={opening} focus={editingTags === active.id} onFocus={() => setEditingTags("")} onSave={tags => { setTagsExpanded(true); void patchNote(active.id, { tags }); }} />}
            {!wideWorkspace && (!active || browseOnly) && <WorkspaceModeMenu mode={workspaceMode} onSelect={mode => void applyWorkspaceMode(mode)}
              navHidden={navHidden} listHidden={effectiveListHidden} onNav={() => setNavHidden(value => !value)}
              onList={() => { setDeskReading(false); setListHidden(!effectiveListHidden); }} onSave={() => setWorkspacesPanel(true)}/>}
            {(browseOnly || !active || wideWorkspace) && <WorkspaceMentions name={displayName} onOpen={(id,block)=>void openNote(id,block)}/>}
            {!browseOnly && readingCourse && <div className="course-inline-tools" ref={setMaterialToolbarHost} />}
            {!browseOnly && active && !wideWorkspace && headerCollapsed && <button
              className="icon-button header-collapse-toggle"
              aria-label={headerCollapsed ? uiText("展開頂部") : uiText("收合頂部")}
              title={headerCollapsed ? uiText("展開頂部") : uiText("收合頂部")}
              aria-expanded={!headerCollapsed}
              aria-controls="document-heading"
              onClick={() => setHeaderCollapsed(value => !value)}
            >{headerCollapsed ? <ChevronDown size={17} /> : <ChevronUp size={17} />}</button>}
            {!browseOnly && hasCourseMaterial && !wideWorkspace && headerCollapsed && <div className="segmented course-view-switch" aria-label={uiText("教材檢視")}>
              <button aria-pressed={!courseNotes} onClick={async () => { await flushEditors(); setCourseNotes(false); }}>{uiText("教材")}</button>
              <button aria-pressed={courseNotes} onClick={() => setCourseNotes(true)}>{uiText("筆記")}</button>
            </div>}
            {!browseOnly && (active?.source || active?.content?.source)?.provider === "coursehub" && (active?.source || active?.content?.source)?.file && !wideWorkspace && (
              <button className="icon-button" data-ui-action="original-material" aria-label={uiText("開啟原始教材")} title={uiText("開啟原始教材")}
                onClick={() => { const source = active!.source || active!.content!.source; setCourseMaterials({ file: source.file!, path: source.path, sourceId: source.editor ? undefined : source.id, lessonId: source.editor === "record" ? source.id : undefined }); }}>
                <Folder size={17} />
              </button>
            )}
            {!compact && !browseOnly && active && !wideWorkspace && ["document", "markdown"].includes(active.kind) && outline.length >= 3 && <button
              className="outline-trigger" type="button" aria-label={uiText("章節")} title={uiText("文件章節")}
              aria-expanded={panel === "outline"} aria-controls="note-context-panel"
              onClick={() => togglePanel("outline")}><List size={16}/></button>}
            {!browseOnly && active?.kind === "document" && !wideWorkspace && !hasCourseMaterial && !(active.expenseLedger || active.content?.expenseLedger) && <NoteFind key={"find:" + active.id} noteId={active.id}/>}
            {!compact && renderCurrentSaveStatus()}
            {!browseOnly && active && !wideWorkspace && (
              <>

                <details className="document-menu">
                  <summary className={"icon-button" + (compact ? " has-save-indicator" : "")} aria-labelledby={compact ? "note-actions-label current-note-save-status" : "note-actions-label"} title={uiText("筆記操作：移動、匯出與整理")}>
                    <span id="note-actions-label" className="visually-hidden document-action-label">{uiText("筆記操作")}</span>
                    <MoreHorizontal size={18} />
                    {compact && renderCurrentSaveStatus(true)}
                  </summary>
                  <div className="popover-menu" onClick={(event) => {
                    const action = (event.target as HTMLElement).closest("button,a");
                    if (action && !action.closest("label,.document-utility")) event.currentTarget.closest("details")?.removeAttribute("open");
                  }}>
                    
                    <div className="document-primary-actions">
                    <button type="button" onClick={event => {
                      const trigger = event.currentTarget.closest("details")?.querySelector("summary");
                      closeDocumentMenu();
                      trigger?.focus({ preventScroll: true });
                      setMoveNotes({ ids: [active.id], current: active.parentPageId ? "page-folder-" + active.parentPageId : active.notebook_id });
                    }}>
                      <Folder size={15} />{uiText("移至…")}</button>
                    <button onClick={() => {
                      closeDocumentMenu(); setHeaderCollapsed(false); setEditingTags(active.id);
                    }}><Tag size={15} />{uiText("編輯標籤")}</button>

                    <button data-ui-action="favorite" aria-pressed={active.favorite} onClick={() => void patchNote(active.id, { favorite: !active.favorite })}>
                      <Star size={15} fill={active.favorite ? "currentColor" : "none"} />{active.favorite ? uiText("取消收藏") : uiText("收藏筆記")}
                    </button>
                    <button
                      onClick={event => {
                        const trigger = event.currentTarget.closest(".document-menu")?.querySelector("summary");
                        void copyNoteLink(active.id, showingList ? undefined : location.href);
                        closeDocumentMenu();
                        trigger?.focus({ preventScroll: true });
                      }}
                    >
                      <Link2 size={15} />
                      {copiedNote === active.id ? uiText("已複製連結") : uiText("複製連結")}
                    </button>
                    {active.kind === "document" && !hasCourseMaterial && !(active.expenseLedger || active.content?.expenseLedger) && <button type="button" onClick={() => document.querySelector<HTMLButtonElement>(".content-toolbar .note-find-trigger")?.click()}><Search size={15}/>{uiText("搜尋本文")}</button>}
                {compact && ["document", "markdown"].includes(active.kind) && <button
                  className="mobile-format-action" type="button"
                  aria-label={uiText("文字格式")} title={uiText("文字格式")}
                  onClick={() => {
                    const region = document.querySelector(".note-workspace .editor-region");
                    region?.querySelector<HTMLElement>(".bn-editor, textarea, .cm-content")?.focus({ preventScroll: true });
                    const trigger = region?.querySelector<HTMLButtonElement>(".formatting-more-trigger");
                    trigger?.focus({ preventScroll: true });
                    trigger?.click();
                  }}
                ><Type size={17}/><span>{uiText("格式")}</span></button>}
                    </div>
                    <div className="note-task-menu-host"/>
<details className="document-submenu"><summary><span>{uiText("閱讀與版本")}</span><ChevronRight size={14}/></summary><div className="document-submenu-items">
                {<button type="button" className="document-history-action" aria-label={uiText("版本歷史")}
                  title={uiText("版本歷史")} aria-pressed={panel === "history"}
                  aria-controls={panel === "history" ? "note-context-panel" : undefined} onClick={() => togglePanel("history")}>
                  <History size={16}/><span>{uiText("版本")}</span>
                </button>}
                    <button
                      aria-pressed={panel === "links"}
                      onClick={() => togglePanel("links")}
                    >
                      <Link2 size={15} />{uiText("雙向連結")}</button>
                    {(active.kind === "document" ||
                      active.kind === "markdown") && (
                      <button onClick={() => togglePanel("outline")}>
                        <List size={15} />{uiText("文件大綱")}</button>
                    )}
                    <button
                      onClick={() => {
                        void showGraph("current", { root: active.id, depth: 1 });
                        document
                          .querySelector(".document-menu")
                          ?.removeAttribute("open");
                      }}
                    >
                      <Network size={15} />{uiText("在圖譜中查看")}</button>
                    <button onClick={() => { void openSecondary({id:active.id,mode:"split"}); }}><Columns2 size={15}/>{uiText("並排閱讀")}</button>

</div></details>
<details className="document-submenu"><summary><span>{uiText("頁面與外觀")}</span><ChevronRight size={14}/></summary><div className="document-submenu-items">
<div className="document-utility"><span className="record-property-controls"/></div>

                    <button onClick={()=>void createChildPage(active.id)}><Plus size={15}/>{active.kind==="database"?uiText("新增資料列"):uiText("新增子頁面")}</button>
                    {active.parentPageId&&!active.record&&<button onClick={()=>void createChildPage(active.parentPageId!)}><Plus size={15}/>{uiText("新增同層頁面")}</button>}
                    {["document","markdown","database"].includes(active.kind)&&<button onClick={()=>openNoteAppearance(active.id,"typography")}><Type size={16}/>{uiText("外觀與版面")}</button>}
                    <button onClick={() => setAppearanceTarget({ note: active, field: "icon" })}><FileText size={15}/>{uiText("更換圖示")}</button>
                    <button onClick={() => setAppearanceTarget({ note: active, field: "cover" })}><Upload size={15}/>{uiText("更換封面")}</button>
                    {noteCover(active)&&<button onClick={()=>{setHeaderCollapsed(false);openNoteAppearance(active.id,"position");}}><Maximize2 size={15}/>{uiText("調整封面位置")}</button>}

</div></details>
<NoteExportMenu note={active}/>

<details className="document-submenu"><summary><span>{uiText("顯示與工作區")}</span><ChevronRight size={14}/></summary><div className="document-submenu-items">
<div className="document-utility"><WorkspaceMentions embedded name={displayName} onOpen={(id,block)=>{closeDocumentMenu();void openNote(id,block);}}/>{!opening && !active.trashed && <DevicePresence embedded noteId={active.id}/>}</div>
                    <button className="mobile-tab-action" onClick={() => showCommands(true)}><Plus size={15} />{uiText("在新分頁開啟")}</button>
                    <button aria-expanded={!headerCollapsed} aria-controls="document-heading" onClick={() => setHeaderCollapsed(value => !value)}>{headerCollapsed ? <ChevronDown size={15}/> : <ChevronUp size={15}/>} {headerCollapsed ? uiText("展開頂部") : uiText("收合頂部")}</button>
                    <button className="document-agent-action" aria-pressed={agent} onClick={() => { setAgent(!agent); if (!agent) setPanel(""); }}><Sparkles size={15}/>{uiText("AI 助理")}</button>
                    {editorPanes.length > 0 && <button onClick={() => setSplitDirection(value => value === "horizontal" ? "vertical" : "horizontal")}><Columns2 size={15}/>{uiText("切換分割方向")}</button>}
                    <WorkspaceModeMenu embedded mode={workspaceMode} onSelect={mode => void applyWorkspaceMode(mode)}
                      navHidden={navHidden} listHidden={effectiveListHidden} onNav={() => setNavHidden(value => !value)}
                      onList={() => { setDeskReading(false); setListHidden(!effectiveListHidden); }} onSave={() => setWorkspacesPanel(true)}/>
                    <button onClick={() => setWorkspacesPanel(true)}><Columns2 size={15}/>{uiText("工作區排列")}</button>
                    <button onClick={() => setTemplatesPanel(true)}><FileText size={15}/>{uiText("範本")}</button>
                    <button onClick={() => setOfflineManager(true)}><Download size={15}/>{uiText("離線下載")}</button>
                    <button onClick={toggleFocus}>
                      {focusMode ? (
                        <Minimize2 size={15} />
                      ) : (
                        <Maximize2 size={15} />
                      )}
                      {focusMode ? uiText("結束專注模式") : uiText("專注模式")}
                    </button>
</div></details>
                    <button
                      className={active.trashed ? "" : "danger-text"}
                      onClick={async (e) => {
                        e.currentTarget.closest("details")?.removeAttribute("open");
                        await patchNote(active.id, {
                          trashed: !active.trashed,
                        });
                        loadList();
                      }}
                    >
                      <Trash2 size={15} />
                      {active.trashed ? uiText("還原筆記") : uiText("移至垃圾桶")}
                    </button>
                  </div>
                </details>
              </>
            )}
            <button
              className={"agent-toggle " + (agent ? "active" : "")}
              aria-label={uiText("AI 助理")}
              title={uiText("AI 助理")}
              aria-pressed={agent}
              onClick={() => {
                setAgent(!agent);
                if (!agent) setPanel("");
              }}
            >
              <Sparkles size={18} aria-hidden="true" />
            </button>
          </div>
          <NativeAppMenu active={!inListWorkspace} />
        </header>
        {!inListWorkspace && errorMessage}
        <KnowledgeDesk visible={knowledgeDesk} notes={allNotes} notebooks={notebooks} defaultNotebook={defaultNotebook} recent={tabs.recent} archived={boot?.settings.archivedNotebookIds || []}
          onOpen={note => { void openNote(note.id, note.match_block, "current", note); }}
          onCreate={async (destination, title = uiText("未命名")) => {
            const note = await createNote("document", title, undefined, "current", undefined, destination);
            if (note && title !== uiText("未命名")) {
              const host = document.querySelector(".content-workspace");
              const focus = () => {
                const writing = host?.querySelector<HTMLElement>(
                  '[aria-labelledby="note-tab-' + CSS.escape(note.id) + '"] .bn-editor[contenteditable=true]',
                );
                if (writing && !writing.closest('[data-page-opening="true"]')) {
                  writing.focus();
                  if (document.activeElement === writing) observer.disconnect();
                }
              };
              const observer = new MutationObserver(focus);
              if (host) observer.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-page-opening", "contenteditable"] });
              requestAnimationFrame(focus);
            }
            return note;
          }}
          onBrowse={book => navigate(book ? "notebook" : "all", book)}
          onGraph={id => { void showGraph("current", id ? {root:id,depth:1} : {depth:0}, id); }}
          onMenu={(note,trigger) => { const box=trigger.getBoundingClientRect(); showRowMenu(note,box.right-200,box.bottom+3,trigger); }}
          onWarm={warmPage}/>
        {courseLibraryMounted && <div className="course-library-workspace" hidden={!courseLibrary}>
          <FeatureBoundary label={uiText("教材")} fallback={<Loading />}><CourseMaterials workspace initialPath="/" onOpenNote={openEditorNote} onClose={closeCourseLibrary} onSaved={() => setCoursePreviewRevision(value => value + 1)} /></FeatureBoundary>
        </div>}
        {tasksView && <FeatureBoundary label={uiText("任務")} fallback={<Loading />}><PersonalTasks notes={allNotes} onOpenNote={openEditorNote} /></FeatureBoundary>}
        {!courseLibrary && !tasksView && (!compact || mobileDetail) && graph && (
            <FeatureBoundary label={uiText("圖譜")} fallback={<Loading />}>
            <GraphView
              key={graphLocation.entry}
              range={graphLocation}
              onRangeChange={(range, replace) => updateGraphRange(range, replace ? "replace" : "current")}
              notes={allNotes}
              notebooks={notebooks}
              currentId={active?.id}
              onOpenNote={openEditorNote}
              onOpenCourse={async (id) => {
                try {
                  const result = await api<Note>("/courses/import", { method: "POST", body: JSON.stringify({ id }) });
                  await refresh();
                  await openNote(result.id);
                } catch (reason) { report(reason); }
              }}
              onCreateNote={(link) => createNote(defaultCreateKind, undefined, undefined, "current", link)}
            />
            </FeatureBoundary>
          )}
        <WorkspaceEditors panes={editorPanes} direction={splitDirection} sizes={paneSizes} onSizes={setPaneSizes}
          hidden={knowledgeDesk || courseLibrary || tasksView || graph || (compact && !mobileDetail)} focusMode={focusMode}
          compact={compact} selected={mobilePane} onSelect={setMobilePane} title={active?.title || uiText("筆記")}
          paneTitle={pane => allNotes.find(item => item.id === (pane.pinned ? pane.id : activeId.current))?.title || "參考筆記"} renderPane={pane => renderSecondary(pane)}>
          {browseOnly ? (
            <div className="empty-document"><FileText size={32}/><h2>{sorted.length ? uiText("選取一篇筆記") : emptyListText}</h2></div>
          ) : opening ? (
            <div className="workspace-opening" role="status" aria-label={uiText("開啟筆記")}>
              <div className="opening-skeleton"><div/><div/><div/><div/><section/></div>
            </div>
          ) : active ? (
            <section className="note-primary">
            <NoteSurface key={active.id} note={active} jump={jump} captureBeforeLeave={readingCaptureRef} onAppearanceChange={patch => saveAppearance(active.id, patch)} appearanceDisabled={opening} taskControlsVisible={!wideWorkspace && (!compact || (mobileDetail && (focusMode || !editorPanes.some(pane => pane.key === mobilePane))))} beforeTaskCapture={async () => { await flushEditors(); await flushTitle(); }}>
              {active.expenseReturnId && (!compact || active.expenseEditTarget) && <div className="expense-detail-backbar">{!compact && <button className="expense-back" onClick={() => openEditorNote(active.expenseReturnId!)}><ArrowLeft size={16}/>{uiText("返回記帳")}</button>}{active.expenseEditTarget && <button className="expense-back" onClick={() => openEditorNote(expenseTargetId(active.expenseEditTarget!))}><SquarePen size={15}/>{uiText("編輯帳目")}</button>}</div>}
              <div id="document-heading" className={"document-heading" + (hasCourseMaterial ? " has-course-switch" : "") + (readingCourse ? " course-reading-heading" : "")} hidden={headerCollapsed && !active.trashed}>
                <NoteAppearanceControls compact/>
                <DocumentTitle key={active.id} readOnly={opening || newNotebook} value={active.title} onChange={updateTitle} onBlur={finishTitleEdit} />
                {hasCourseMaterial && <div className="segmented course-view-switch" aria-label={uiText("教材檢視")}>
                  <button aria-pressed={!courseNotes} onClick={async () => { await flushEditors(); setCourseNotes(false); }}>{uiText("教材")}</button>
                  <button aria-pressed={courseNotes} onClick={() => setCourseNotes(true)}>{uiText("筆記")}</button>
                </div>}
                {!active.expenseEditTarget && (active.record || active.content?.pageProperties || (!localNote(active.id) && !hasCourseMaterial && ["document", "markdown", "html"].includes(active.kind))) && <FeatureBoundary label={uiText("資料列欄位")} fallback={null}><RecordProperties note={active} onOpenNote={openEditorNote} visible={!wideWorkspace && !browseOnly} /></FeatureBoundary>}
                {active.trashed && (
                  <div className="trash-banner">
                    <span>{uiText("已移至垃圾桶")}</span>
                    <div className="trash-banner-actions">
                      <button
                        onClick={() =>
                          patchNote(active.id, { trashed: false }).then(() => loadList())
                        }
                      >{uiText("還原")}</button>
                      {confirmPermanentDelete === active.id ? (
                        <>
                          <button
                            className="danger-button"
                            onClick={() => void permanentlyDelete(active.id)}
                          >{uiText("確認永久刪除")}</button>
                          <button onClick={() => setConfirmPermanentDelete("")}>{uiText("取消")}</button>
                        </>
                      ) : (
                        <button
                          className="danger-text"
                          onClick={() => setConfirmPermanentDelete(active.id)}
                        >{uiText("永久刪除")}</button>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {!opening && !active.trashed && courseSource?.provider === "coursehub" && courseSource.id &&
                <CourseLearningBar key={active.id} sourceId={courseSource.id} noteId={active.id} hasMaterial={hasCourseMaterial} onOpenNote={openEditorNote} jump={jump?.id === active.id ? jump : undefined} toolbarRef={!readingCourse && active.kind === "markdown" ? setMaterialToolbarHost : undefined}
                  viewSwitch={readingCourse ? <div className="segmented" aria-label={uiText("教材檢視")}><button aria-pressed={!courseNotes} onClick={async () => { await flushEditors(); setCourseNotes(false); }}>{uiText("教材")}</button><button aria-pressed={courseNotes} onClick={() => setCourseNotes(true)}>{uiText("筆記")}</button></div> : undefined} />}
              <div className={active.kind === "document" && active.content?.blocks?.length >= 128 ? "editor-region long-document" : "editor-region"}>
                <FeatureBoundary key={readingCourse ? "course" : active.kind} label={readingCourse ? uiText("課程教材") : uiText("編輯器")} fallback={<Loading excerpt={listExcerpt(active)} />}>
                  {readingExpense ? (
                    <ExpenseLedger key={active.id} note={active} onOpenNote={openEditorNote} onViewNavigation={(view, filters) => changeExpenseViewAddress(active.id, view, filters)} openEntryId={expenseRequest && [active.id, active.expenseLedger?.databaseId || active.content?.expenseLedger?.databaseId].includes(expenseRequest.databaseId) ? expenseRequest.rowId : undefined} initialValues={expenseRequest?.properties} onEntryOpened={() => setExpenseRequest(null)} onEntryNavigation={rowId => changeExpenseAddress(active.id, rowId)}/>
                  ) : readingCourse ? (
                    <CourseMaterials
                      onOpenNote={openEditorNote}
                      key={active.id + ":" + coursePreviewRevision}
                      embedded
                      initialPath={courseSource.file}
                      initialPreview={courseSource.path}
                      sourceId={courseSource.editor ? undefined : courseSource.id}
                      lessonId={courseSource.editor === "record" ? courseSource.id : undefined}
                      displayTitle={active.title}
                      toolbarHost={materialToolbarHost}
                    />
                  ) : active.kind === "document" ? (
                  <div className="document-editor-host" ref={setDocumentHost} />
                ) : active.kind === "markdown" ? (
                  <MarkdownEditor
                    toolbarHost={materialToolbarHost}
                    key={active.id}
                    jump={jump?.id === active.id ? jump : null}
                    onOutlineChange={setOutline}
                    onOpenNote={openEditorNote}
                    readingSize={fontSize}
                    note={active}
                    notes={allNotes}
                    theme={theme}
                  />
                ) : active.kind === "html" ? (
                  <HtmlEditor
                    key={active.id}
                    note={active}
                    flushRef={htmlFlushRef}
                    onDirty={setHtmlPending}
                    onChange={(p) => {
                      if (p.title) patchNote(active.id, p);
                    }}
                    onOpenNote={openEditorNote}
                  />
                ) : active.kind === "canvas" ? (
                  <CanvasEditor
                    key={active.id}
                    note={active}
                    notes={allNotes}
                    onOpenNote={openEditorNote}
                    theme={theme}
                    previewOrigin={boot?.previewOrigin || ""}
                    onReadFocus={() => { if (compact && !focusMode) toggleFocus(); }}
                    readingMode={compact && focusMode}
                    onLeaveReadFocus={toggleFocus}
                  />
                ) : (
                  <DatabaseEditor
                    key={active.id}
                    note={active}
                    notes={allNotes}
                    onOpenNote={openEditorNote}
                  />
                  )}
                </FeatureBoundary>
              </div>
            </NoteSurface>
            </section>
          ) : detailError ? (
            <div className="empty-document note-open-error" role="alert">
              <CircleAlert size={30} />
              <h2>{uiText("無法開啟筆記")}{detailError.summary?.title ? "：" + detailError.summary.title : ""}</h2>
              <p>{detailError.message}</p>
              <button className="primary-button" onClick={() => void openNote(detailError.id, detailError.block, "replace", detailError.summary, true)}>{uiText("重新載入")}</button>
            </div>
          ) : (
            <div className="empty-document">
              <FileText size={32} />
              <h2>{sorted.length ? uiText("選取一篇筆記") : emptyListText}</h2>
              {scope !== "trash" && <button className="primary-button" onClick={() => createNote()}>
                <Plus size={17} />
                {createLabel}
              </button>}
              {scope === "all" && !query && listMatchesQuery && !sorted.length && <button onClick={() => importRef.current?.click()}><Upload size={16} />{uiText("匯入筆記")}</button>}
            </div>
          )}
        </WorkspaceEditors>
        {panel && active && !wideWorkspace && !browseOnly && (<>
          <div className="context-resizer" role="separator" tabIndex={0} aria-label={uiText("關聯面板寬度")} aria-orientation="vertical"
            aria-valuemin={280} aria-valuemax={600} aria-valuenow={panelWidth}
            onDoubleClick={() => setPanelWidth(340)}
            onKeyDown={event => { if (["ArrowLeft","ArrowRight"].includes(event.key)) { event.preventDefault(); setPanelWidth(value => Math.max(280,Math.min(600,value + (event.key === "ArrowLeft" ? 16 : -16)))); } }}
            onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); }}
            onPointerMove={event => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) return; const rect=event.currentTarget.parentElement!.getBoundingClientRect(); setPanelWidth(Math.max(280,Math.min(600,rect.right-event.clientX))); }}
            onPointerUp={event => event.currentTarget.releasePointerCapture(event.pointerId)}/>
          <aside id="note-context-panel" className={"context-panel" + (panel === "history" ? " history-panel" : "") + (panel === "graph" ? " graph-inspector" : panel === "outline" ? " outline-panel" : "")} aria-label={panel === "graph" ? uiText("局部圖譜") : panel === "links" ? uiText("關聯知識") : panel === "history" ? uiText("版本歷史") : uiText("文件大綱")}>
            <header>
              <h2>
                {panel === "graph" ? uiText("局部圖譜") : panel === "links"
                  ? uiText("關聯知識")
                  : panel === "history"
                    ? uiText("版本歷史")
                    : uiText("文件大綱")}
              </h2>
              {panel === "history" && (<button type="button" className="version-snapshot-btn" aria-label={uiText("建立版本快照")}
                    title={uiText("建立版本快照")} disabled={savingSnapshot}
                    onClick={() => void createManualSnapshot()}>
                    <Plus size={15}/><span>{savingSnapshot ? uiText("建立中…") : uiText("快照")}</span>
                  </button>)}
              {["links","graph"].includes(panel) && <>
                <button className="icon-button" title={panel === "graph" ? uiText("關聯列表") : uiText("局部圖譜")} aria-label={panel === "graph" ? uiText("關聯列表") : uiText("局部圖譜")} onClick={() => setPanel(panel === "graph" ? "links" : "graph")}>{panel === "graph" ? <List size={16}/> : <Network size={16}/>}</button>
                <button className="icon-button" title={pinnedContext ? uiText("跟隨目前筆記") : uiText("固定這篇筆記")} aria-label={pinnedContext ? uiText("跟隨目前筆記") : uiText("固定這篇筆記")} aria-pressed={!!pinnedContext} onClick={() => setPinnedContext(pinnedContext ? null : {id:active.id,title:active.title})}>{pinnedContext ? <PinOff size={16}/> : <Pin size={16}/>}</button>
              </>}
              <button
                className="icon-button"
                aria-label={uiText("關閉面板")}
                ref={panelClose}
                onClick={dismissPanel}
              >
                <X size={18} />
              </button>
            </header>
            {["links","graph"].includes(panel) && contextNote && <div className="context-source"><button onClick={() => void openNote(contextNote.id)} title={contextNote.title}>{contextNote.title}</button>{pinnedContext && <Pin size={12}/>}</div>}
            {panel === "graph" && contextNote ? (
              <FeatureBoundary label={uiText("局部圖譜")} fallback={<Loading/>}><GraphView embedded notes={allNotes} notebooks={notebooks} currentId={contextNote.id}
                range={{root:contextNote.id,depth:contextDepth}} onRangeChange={range => { if (range.root && range.root !== contextNote.id) void exploreRelations(range.root,range.depth || 1); else setContextDepth(range.depth || 1); }}
                onOpenNote={openEditorNote}
                onOpenCourse={async id => {const result=await api<Note>("/courses/import",{method:"POST",body:JSON.stringify({id})});await refresh();await openNote(result.id);}}
                onCreateNote={link => createNote(defaultCreateKind,undefined,undefined,"current",link)}/></FeatureBoundary>
            ) : panel === "outline" ? (
              <OutlineNavigation headings={outline} onNavigate={() => {
                if ((document.querySelector(".content-workspace")?.clientWidth || innerWidth) <= 880) setPanel("");
              }} />
            ) : panelLoading ? <p className="empty-message" role="status">{uiText("載入中…")}</p>
              : panelError ? <div className="inline-error" role="alert"><span>{panelError}</span><button onClick={() => setPanelRetry((value) => value + 1)}>{uiText("重試")}</button></div>
              : panel === "links" ? (
              <NoteConnections key={contextNote!.id} noteId={contextNote!.id} noteTitle={contextNote!.title} notebooks={notebooks}
                onOpenNote={openEditorNote} onChange={() => setPanelRetry(value => value + 1)}
                onPreview={(id,block) => void openSecondary({id,block,mode:"side"})}
                onOpenSplit={(id,block) => void openSecondary({id,block,mode:"split"})}
                onExplore={id => void exploreRelations(id)} />
            ) : (
              <>
                <div className="version-actions">
                  <div className="version-choice">
                  <select className="version-picker" aria-label={uiText("選擇版本")}
                    title={versionSelection ? new Date(versionSelection.created_at || versionSelection.created).toLocaleString(getFormatLocale()) + (versionSelection.label ? " · " + versionSelection.label : "") : uiText("選擇版本")}
                    value={versionSelection?.id || ""}
                    onChange={event => { const next = versions.find(value => value.id === event.target.value); if (next) void loadVersion(next); }}>
                    {!versionSelection && <option value="">{uiText("選擇版本")}</option>}
                    {versions.map(value => <option key={value.id} value={value.id}>
                      {new Date(value.created_at || value.created).toLocaleString(getFormatLocale())}
                      {value.label ? " · " + value.label : ""}
                    </option>)}
                  </select>
                    <span className="version-choice-label" aria-hidden="true">
                      {versionSelection ? <>
                        <time dateTime={versionSelection.created_at || versionSelection.created}>{new Date(versionSelection.created_at || versionSelection.created).toLocaleDateString(getFormatLocale(),{year:"numeric",month:"2-digit",day:"2-digit"})}</time>
                        <time>{new Date(versionSelection.created_at || versionSelection.created).toLocaleTimeString(getFormatLocale(),{hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"})}</time>
                        {versionSelection.label && <span className="version-choice-note">{versionSelection.label}</span>}
                      </> : uiText("選擇版本")}
                    </span>
                  </div>
                  <button className="icon-button" aria-label={uiText("較早版本")} title={uiText("較早版本")}
                    disabled={versionIndex < 0 || versionIndex === versions.length - 1}
                    onClick={() => void loadVersion(versions[versionIndex + 1])}><ChevronLeft size={17}/></button>
                  <button className="icon-button" aria-label={uiText("較新版本")} title={uiText("較新版本")}
                    disabled={versionIndex <= 0}
                    onClick={() => void loadVersion(versions[versionIndex - 1])}><ChevronRight size={17}/></button>

                </div>
                {versionLoading && <p className="empty-message" role="status">{uiText("開啟版本…")}</p>}
                {versionError && <div className="inline-error" role="alert"><span>{versionError}</span><button onClick={() => void loadVersion(versionSelection)}>{uiText("重試")}</button></div>}
                {version && (
                  <div className="version-preview">
                    <FeatureBoundary key={version.id} label={uiText("版本預覽")} fallback={<Loading />}>
                      <div className="version-reading" tabIndex={0} role="region" aria-label={uiText("版本預覽")}>
                      <h3>{version.title || active.title}</h3>
                      <VersionContent
                        key={version.id}
                        kind={active.kind}
                        content={version.content || {}}
                        currentContent={version.current_content ?? active.content}
                        notes={allNotes}
                      />
                      </div>
                    <button
                      className="primary-button"
                      disabled={restoringVersion}
                      onClick={async () => {
                        setRestoringVersion(true);
                        try {
                          const restored = await api<Note>(
                            "/notes/" + active.id + "/restore",
                            {
                              method: "POST",
                              body: JSON.stringify({ version_id: version.id }),
                            },
                          );
                          cacheNote(restored);
                          tabs.updateNote(restored);
                          if (restored.id === activeId.current) {
                            setActive(restored);
                            setVersion(null);
                            dismissPanel();
                          }
                          void loadList();
                        } catch (error) {
                          report(error);
                        } finally { setRestoringVersion(false); }
                      }}
                    >
                      {restoringVersion ? uiText("還原中…") : uiText("還原此版本")}
                    </button>
                    </FeatureBoundary>
                  </div>
                )}
                {!versions.length && (
                  <p className="empty-message">{uiText("編輯後會保留版本。")}</p>
                )}
              </>
            )}
          </aside>
        </>)}
      </main>
      {showMobileDock && <nav className="mobile-dock" aria-label={uiText("主要功能")}>
        <button type="button" aria-label={uiText("筆記總覽")} aria-current={knowledgeDesk ? "page" : undefined}
          onClick={() => void showKnowledgeDesk()}><Compass size={21} /><span>{uiText("總覽")}</span></button>
        <button type="button" aria-label={collectionBrowse ? uiText("搜尋筆記") + " · " + listTitle : uiText("搜尋工作區")} onClick={() => { if (collectionBrowse) { setListFilterOpen(true); document.querySelector<HTMLInputElement>(".notes-pane .list-search input")?.focus(); } else showCommands(); }}><Search size={21} /><span>{uiText("搜尋")}</span></button>
        <button type="button" className="mobile-dock-capture" data-ui-action="capture" data-has-draft={hasCaptureDraft || undefined} aria-label={captureLabel} onClick={() => void openCapture()}>
          <SquarePen size={21} /><span>{uiText("記錄")}</span></button>
        <button type="button" aria-current={tasksView ? "page" : undefined} onClick={() => void showTasks()}>
          <ListChecks size={21} /><span>{uiText("任務")}</span></button>
      </nav>}
      {secondary && secondary.mode !== "split" && renderSecondary()}
      <FeatureBoundary label={uiText("連結預覽")} fallback={null}><LinkHoverPreview navigationKey={`${active?.id || ""}:${secondary?.id || ""}`} notes={allNotes} onOpen={openEditorNote} onSplit={(id,block) => { void openSecondary({id,block,mode:"split"}); }}/></FeatureBoundary>
      {agent && (
        <aside className={"agent-drawer" + (agentStandalone ? " standalone" : "")}>
          <FeatureBoundary
            label={uiText("AI 助理")}
            fallback={<Loading />}
            onClose={() => {
              setAgent(false);
              setAgentStandalone(false);
            }}
          >
            <AgentPanel
              currentNote={browseOnly ? null : active}
              standalone={agentStandalone}
              initialSelection={browseOnly ? "" : agentSelection}
              onToggleStandalone={() => setAgentStandalone((v) => !v)}
              onOpenNote={(id) => {
                if (agentStandalone) setAgentStandalone(false);
                if (compact) setAgent(false);
                openEditorNote(id);
              }}
              onClose={() => {
                setAgent(false);
                setAgentStandalone(false);
              }}
            />
          </FeatureBoundary>
        </aside>
      )}
      {rowMenu && (
        <NoteRowMenu
          target={rowMenu}
          count={rowMenuIds().length}
          selected={selected.has(rowMenu.note.id)}
          onClose={rowContext.close}
          openTab={() => { void (async () => { for (const id of rowMenuIds()) await openNote(id, undefined, "new"); })(); }}
          openSplit={() => { void (async () => { for (const id of rowMenuIds()) await openSecondary({id,mode:"split"}); })(); }}
          select={sorted.some(note => note.id === rowMenu.note.id) ? () => toggleRow(rowMenu.note.id) : undefined}
          copy={() => {
            const ids = rowMenuIds();
            if (ids.length === 1) void copyNoteLink(ids[0]);
            else void copyText(ids.map(id => location.origin + "/?" + new URLSearchParams({ note: id })).join("\n")).catch(report);
          }}
          backlinks={async () => {
            const { note, trigger } = rowMenu;
            await openNote(note.id, undefined, "current", note);
            if (activeId.current !== note.id) return;
            setPinnedContext(null);
            setAgent(false); setFocusMode(false); setPanel("links");
            requestAnimationFrame(() => {
              panelTrigger.current = trigger?.isConnected && trigger.getClientRects().length
                ? trigger : document.querySelector<HTMLElement>(".document-menu > summary");
              panelClose.current?.focus({ preventScroll: true });
            });
          }}
          move={() => setMoveNotes({ ids: rowMenuIds(), current: rowMenu.note.parentPageId ? "page-folder-" + rowMenu.note.parentPageId : rowMenu.note.notebook_id })}
          rename={() => setRenameNote({ id: rowMenu.note.id, title: rowMenu.note.title })}
          editTags={() => {
            setHeaderCollapsed(false); setEditingTags(rowMenu.note.id);
            void openNote(rowMenu.note.id);
          }}
          appearance={field => setAppearanceTarget({ note: cache.current.get(rowMenu.note.id) || rowMenu.note, field })}
          createChild={!rowMenu.note.trashed ? () => void createChildPage(rowMenu.note.id) : undefined}
          duplicate={() => void duplicateNotes(rowMenuIds())}
          exportNotes={() => downloadBackup(rowMenuIds())}
          patch={(change) => {
            void Promise.all(rowMenuIds().map(id => patchNote(id, change))).then(() => { endSelection(); void loadList(); });
          }}
        />
      )}
      {appearanceTarget && <NoteAppearanceDialog note={appearanceTarget.note} field={appearanceTarget.field} notebook={appearanceTarget.notebook} onChange={patch => appearanceTarget.notebook ? saveBookIcon(appearanceTarget.note.id,patch) : saveAppearance(appearanceTarget.note.id, patch)} onClose={() => setAppearanceTarget(null)}/>}
      {moveNotes && <NotebookPicker notebooks={notebooks} current={moveNotes.current} moving={moveNotes.ids} archived={boot?.settings.archivedNotebookIds || []}
        onClose={() => setMoveNotes(null)} onSelect={(id) => moveToNotebook(moveNotes.ids, id)} />}
      {chooseNotebookParent && <NotebookPicker foldersOnly notebooks={notebooks} current={notebookParent}
        label={uiText("上層筆記本")} rootOption="最上層"
        excluded={notebooks.filter(book => {
          const seen = new Set<string>();
          let cursor: Notebook | undefined = book;
          while (cursor && !seen.has(cursor.id)) {
            if (cursor.id === renamingNotebook) return true;
            seen.add(cursor.id);
            cursor = cursor.parent_id ? booksById.get(cursor.parent_id) : undefined;
          }
          return false;
        }).map(book => book.id)}
        onClose={() => setChooseNotebookParent(false)} onSelect={(id) => setNotebookParent(id)} />}
      <Modal open={!!renameNote} onClose={() => setRenameNote(null)} title={uiText("重新命名筆記")} className="small-modal">
        <form className="settings-form" onSubmit={(event) => {
          event.preventDefault();
          if (!renameNote?.title.trim()) return;
          void patchNote(renameNote.id, { title: renameNote.title.trim() }).then(result => {
            if (result || !navigator.onLine) { setRenameNote(null); void loadList(); }
          });
        }}>
          <label>{uiText("名稱")}<input aria-label={uiText("筆記名稱")} data-initial-focus required value={renameNote?.title || ""}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => setRenameNote(previous => previous ? { ...previous, title: event.target.value } : null)}/></label>
          <div className="modal-form-actions"><button className="primary-button" type="submit">{uiText("儲存")}</button></div>
        </form>
      </Modal>
      <Modal
        open={mobileNav}
        onClose={() => setMobileNav(false)}
        title={uiText("導覽")}
        className="mobile-navigation"
      >
        <div className="sidebar mobile-sidebar">{nav}</div>
      </Modal>
      <Modal
        open={capture}
        onClose={closeCapture}
        title={uiText("快速記錄")}
        className={"capture-modal" + (captureDragOver ? " drag-over" : "")}
        headerActions={<button className="capture-attach icon-button" aria-label={uiText("附加檔案")} title={uiText("附加檔案")}
          onClick={() => captureFileRef.current?.click()} disabled={captureBusy}><Upload size={18} /></button>}
      >
        <div
          className="capture-dropzone"
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes("Files")) {
              e.preventDefault();
              setCaptureDragOver(true);
            }
          }}
          onDragLeave={() => setCaptureDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setCaptureDragOver(false);
            if (e.dataTransfer.files.length) addCaptureFiles(e.dataTransfer.files);
          }}
        >
          <textarea
            autoFocus
            aria-label={uiText("快速記錄內容")}
            disabled={captureBusy}
            data-initial-focus
            placeholder={uiText("寫下想法、貼上網址或拖入檔案…")}
            value={captureText}
            onChange={(e) => void editCapture({ text: e.target.value })}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                (e.ctrlKey || e.metaKey) &&
                !isComposingKey(e.nativeEvent)
              ) {
                e.preventDefault();
                void captureNote();
              }
            }}
            onPaste={(e) => {
              if (e.clipboardData.files.length) {
                if (!e.clipboardData.getData("text/plain")) e.preventDefault();
                addCaptureFiles(e.clipboardData.files);
              }
            }}
          />
          {captureWebPage && online && (
            <button type="button" className="capture-bookmark" disabled={captureBusy} onClick={() => void captureNote(true)}>
              <Link2 size={14}/>{uiText("只存網址")}</button>
          )}
          {captureError && <p className="capture-notice" role="alert">{captureError}</p>}
        </div>
        <input
          ref={captureFileRef}
          type="file"
          multiple
          hidden
          aria-label={uiText("快速記錄附件")}
          onChange={(event) => {
            if (event.target.files) addCaptureFiles(event.target.files);
            event.target.value = "";
          }}
        />
        {captureFiles.length > 0 && <ul className="capture-files">
          {captureFiles.map((file, index) => <CaptureAttachment key={index} file={file} busy={captureBusy}
            onRemove={() => void editCapture({ files: captureFiles.filter((_, i) => i !== index) })}/>)}
        </ul>}
        <footer>
          <NotebookSelect notebooks={notebooks} value={captureNotebook} label={uiText("快速記錄筆記本")} disabled={captureBusy} showPath={false}
            archived={boot?.settings.archivedNotebookIds}
            onChange={async id => {
              await editCapture({ notebookId: id });
              setDefaultNotebook(id);
              setLocalPreference("kanso-default-notebook", id);
            }} />
          <button
            className="primary-button"
            disabled={captureBusy || (!captureText.trim() && !captureFiles.length)}
            onClick={() => void captureNote()}
            title={uiText("儲存（Ctrl / ⌘ + Enter）")}
            aria-keyshortcuts="Control+Enter Meta+Enter"
          >
            {captureBusy ? uiText("儲存中…") : captureWebPage ? (online ? uiText("擷取網頁") : uiText("儲存網址")) : uiText("儲存")}
            <CornerDownLeft size={15} />
          </button>
        </footer>
      </Modal>
      <Modal
        open={command}
        onClose={() => setCommand(false)}
        title={uiText("搜尋與指令")}
        className="command-modal"
      >
        {command && (
          <CommandPalette
            notes={allNotes}
            recent={tabs.recent}
            notebooks={notebooks}
            archived={boot?.settings.archivedNotebookIds || []}
            actions={paletteActions}
            newTab={commandNewTab}
            onClose={() => setCommand(false)}
            onAdvancedSearch={value => { setCommand(false); setSearchPanel({query:value}); }}
            onOpenNotebook={openNotebook}
            onOpen={(id, block, beside) => {
              void openNote(id, block, beside ? "new" : "current").then(() => {
                if (block || activeId.current !== id) return;
                requestAnimationFrame(() => {
                  if (activeId.current !== id) return;
                  document.querySelector<HTMLElement>(
                    '[aria-labelledby="note-tab-' + CSS.escape(id) + '"] .document-title',
                  )?.focus({ preventScroll: true });
                });
              }).catch(report);
            }}
          />
        )}
      </Modal>
      <Modal open={!!searchPanel} onClose={() => setSearchPanel(null)} title={uiText("搜尋筆記與附件")} className="search-workflow-modal">
        {searchPanel && <FeatureBoundary label={uiText("搜尋")} fallback={<Loading/>}><SearchPanel notebooks={notebooks} initialQuery={searchPanel.query} initialSavedId={searchPanel.savedId} initialState={!searchPanel.query && !searchPanel.savedId ? searchPanelState.current : null} onStateChange={state => { searchPanelState.current = state; }} onOpen={(id,block) => { setSearchPanel(null); void openNote(id,block); }} onClose={() => setSearchPanel(null)}/></FeatureBoundary>}
      </Modal>
      <Modal open={offlineManager} onClose={() => setOfflineManager(false)} title={uiText("離線下載")}>
        {offlineManager && <FeatureBoundary label={uiText("離線下載")} fallback={<Loading/>}><OfflineManager notes={allNotes} notebooks={notebooks} active={active} onClose={() => setOfflineManager(false)}/></FeatureBoundary>}
      </Modal>
      <Modal open={!!databaseCreate} onClose={()=>setDatabaseCreate(null)} title={uiText("建立資料庫")}>
        {databaseCreate&&<DatabaseCreate {...databaseCreate} attachToParent onCancel={()=>setDatabaseCreate(null)} onCreated={note=>{setDatabaseCreate(null);revealCreatedNote(note);cacheNote(note);void refresh();void openNote(note.id);}}/>}
      </Modal>
      <Modal open={templatesPanel} onClose={() => setTemplatesPanel(false)} title={uiText("範本")}>
        {templatesPanel && <FeatureBoundary label={uiText("範本")} fallback={<Loading/>}><TemplatesPanel beforeCapture={async () => { await flushEditors(); await flushTitle(); }} active={active} notebooks={notebooks} defaultNotebook={scope === "notebook" ? notebookId : scope === "inbox" ? "inbox" : defaultNotebook} onCreated={note => { setTemplatesPanel(false); revealCreatedNote(note); cacheNote(note); void refresh(); void openNote(note.id); }}/></FeatureBoundary>}
      </Modal>
      <Modal open={workspacesPanel} onClose={() => setWorkspacesPanel(false)} title={uiText("工作區排列")}>
        {workspacesPanel && <FeatureBoundary label={uiText("工作區排列")} fallback={<Loading/>}><WorkspacePresets layout={workspaceLayout} onApply={restoreWorkspace}/></FeatureBoundary>}
      </Modal>
      <Modal open={vaultPanel} onClose={() => setVaultPanel(false)} title={uiText("Markdown 資料夾")}>
        {vaultPanel && <FeatureBoundary label={uiText("Markdown 資料夾")} fallback={<Loading/>}><VaultPanel notebooks={notebooks} onOpen={id => { setVaultPanel(false); void openNote(id); }}/></FeatureBoundary>}
      </Modal>
      <Modal
        open={newNotebook}
        onClose={() => {
          setNewNotebook(false);
          setConfirmDeleteNotebook(false);
        }}
        title={renamingNotebook ? uiText("編輯筆記本") : uiText("新增筆記本")}
        className="small-modal"
      >
        <form
          className="settings-form"
          onSubmit={(e) => {
            e.preventDefault();
            saveNotebook();
          }}
        >
          <label>{uiText("名稱")}<input
              aria-label={uiText("筆記本名稱")}
              autoFocus
              value={notebookName}
              onChange={(e) => setNotebookName(e.target.value)}
              required
            />
          </label>
          <div className="notebook-parent-field">
            <span>{uiText("位置")}</span>
            <button type="button" aria-label={uiText("上層筆記本")} onClick={() => setChooseNotebookParent(true)}>
              <Folder size={15}/>{booksById.get(notebookParent)?.name || uiText("最上層")}<ChevronDown size={14}/>
            </button>
          </div>
          <div className="modal-form-actions">
            {renamingNotebook && renamingNotebook !== "inbox" && (
              confirmDeleteNotebook ? (
                <div className="inline-confirm">
                  <span>{uiText("筆記將移至收件匣")}</span>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => void deleteNotebook()}
                  >{uiText("確認刪除")}</button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteNotebook(false)}
                  >{uiText("保留")}</button>
                </div>
              ) : (
                <button
                  type="button"
                  className="danger-text"
                  onClick={() => setConfirmDeleteNotebook(true)}
                >{uiText("刪除筆記本")}</button>
              )
            )}
            <button type="submit" className="primary-button">{uiText("儲存")}</button>
          </div>
        </form>
      </Modal>
      <Modal open={tutorials} onClose={() => setTutorials(false)} title={uiText("操作教學")} className="tutorial-modal">
        {tutorials && (
          <div className="tutorial-body">
            <div className="tutorial-chapters" role="group" aria-label={uiText("選擇教學影片")}>
              {tutorialLessons.map((lesson, index) => (
                <button
                  key={lesson.file}
                  aria-pressed={index === tutorialIndex}
                  aria-controls="tutorial-player"
                  onClick={() => setTutorialIndex(index)}
                >
                  <PlayCircle size={16} />
                  {lesson.title}
                </button>
              ))}
            </div>
            <video
              id="tutorial-player"
              key={tutorial.file}
              aria-label={tutorial.title}
              controls
              playsInline
              preload="metadata"
              poster={`/tutorials/${tutorial.file}.jpg`}
            >
              <source src={`/tutorials/${tutorial.file}.mp4`} type="video/mp4" />
              <track default kind="captions" srcLang="zh-Hant" label={uiText("繁體中文")} src={`/tutorials/${tutorial.file}.vtt`} />
            </video>
          </div>
        )}
      </Modal>
      <Modal
        open={settings}
        onClose={() => { setSettings(false); setShortcutError(""); }}
        title={uiText("設定")}
        className="settings-modal"
      >
        <div className="settings-form settings-preferences">
          <section className="settings-section" aria-label={uiText("偏好設定")}>
          <LanguageSelector />
          <label>{uiText("顯示名稱")}<input
              aria-label={uiText("顯示名稱")}
              value={displayName}
              onBlur={() => { if (navigator.onLine) void saveDisplayPreference().catch(report); }}
              onChange={(e) => {
                setDisplayName(e.target.value);
                setCollabName(e.target.value);
              }}
            />
          </label>
          <label>{uiText("外觀")}<select
              aria-label={uiText("外觀")}
              value={themePref}
              onChange={(e) => setTheme(e.target.value as "light" | "dark" | "system")}
            >
              <option value="light">{uiText("淺色")}</option>
              <option value="dark">{uiText("深色")}</option>
              <option value="system">{uiText("跟隨系統")}</option>
            </select>
          </label>
          <label className="settings-font-size">{uiText("閱讀字級")}<span className="settings-range-control">
            <input
              type="range"
              aria-label={uiText("閱讀字級")}
              min={14}
              max={23}
              value={fontSize}
              onChange={(e) => setFontSize(+e.target.value)}
            />
            <output>{fontSize}px</output>
            </span>
          </label>
          <label>{uiText("快速記錄存入")}<NotebookSelect notebooks={notebooks} value={defaultNotebook} label={uiText("快速記錄存入")}
              archived={boot?.settings.archivedNotebookIds}
              onChange={id => {
                setDefaultNotebook(id);
                setLocalPreference("kanso-default-notebook", id);
              }} />
          </label>
          </section>
          <section className="settings-section" aria-label={uiText("快捷鍵")}>
          <h3>{uiText("快捷鍵")}</h3>
          {[
            ["new", uiText("新增筆記")],
            ["capture", uiText("快速記錄")],
            ["command", uiText("搜尋與指令")],
          ].map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                aria-label={label + uiText("快捷鍵")}
                value={shortcutLabel(shortcuts[k])}
                readOnly
                placeholder={uiText("未設定")}
                title={uiText("按下新的快捷鍵")}
                onKeyDown={(e) => {
                  if (e.key === "Tab" || e.key === "Escape" ||
                    ["Control", "Meta", "Alt", "Shift"].includes(e.key)) return;
                  e.preventDefault();
                  e.stopPropagation();
                  const clearing = !e.ctrlKey && !e.metaKey && !e.altKey &&
                    (e.key === "Backspace" || e.key === "Delete");
                  if (!clearing && !e.ctrlKey && !e.metaKey && !e.altKey) {
                    setShortcutError(uiText("請按下包含 Ctrl、⌘ 或 Alt 的組合鍵"));
                    return;
                  }
                  const combo = clearing ? "" : [
                    e.ctrlKey || e.metaKey ? "Ctrl" : "", e.altKey ? "Alt" : "",
                    e.shiftKey ? "Shift" : "",
                    e.code === "Space" ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key,
                  ].filter(Boolean).join("+");
                  if (combo && Object.entries(shortcuts).some(([id, value]) => id !== k && value === combo)) {
                    setShortcutError(uiText("這組快捷鍵已被其他操作使用"));
                    return;
                  }
                  const next = { ...shortcuts, [k]: combo };
                  setShortcuts(next);
                  setShortcutError("");
                  setLocalPreference("kanso-shortcuts", JSON.stringify(next));
                }}
              />
            </label>
          ))}
          {shortcutError && <p role="alert" className="inline-error">{shortcutError}</p>}
          </section>
          <section className="settings-section" aria-label={uiText("資料與工具")}>
          <h3>{uiText("資料與工具")}</h3>
          <div className="settings-tools">
            <button onClick={() => { setSettings(false); setOfflineManager(true); }}><Download size={16}/>{uiText("離線下載")}</button>
            <button onClick={() => { setSettings(false); setWorkspacesPanel(true); }}><Columns2 size={16}/>{uiText("工作區排列")}</button>
            <button onClick={() => { setSettings(false); setVaultPanel(true); }}><FolderSync size={16}/>{uiText("Markdown 資料夾")}</button>

          <a className="settings-action" href="/kanso-clipper.zip" download>
            <Download size={16} />{uiText("瀏覽器剪貼工具")}</a>
          <button onClick={() => importRef.current?.click()}>
            <Upload size={16} />{uiText("匯入檔案")}</button>
          <button className="settings-action" onClick={exportWorkspace} disabled={Boolean(transferFeedback?.pending)}>
            <Download size={16} />{uiText("匯出工作空間")}</button>
          <button
            onClick={() => {
              setSettings(false);
              setAgent(true);
            }}
          >
            <Sparkles size={16} />{uiText("模型與連線")}</button>
          </div>
          </section>
          {boot?.authRequired && (
            <button type="button" className="danger-text" onClick={() => void signOut()}>{uiText("登出工作區")}</button>
          )}
        </div>
      </Modal>
      {courseMaterials !== null && (
        <FeatureBoundary label={uiText("課程教材")} fallback={null} wrapError={(message) => (
          <Modal open title={uiText("課程教材")} onClose={() => setCourseMaterials(null)}>{message}</Modal>
        )}>
          <CourseMaterials key={courseMaterials.lessonId || courseMaterials.sourceId || courseMaterials.file} onSaved={() => setCoursePreviewRevision((value) => value + 1)} onOpenNote={openEditorNote} initialPath={courseMaterials.file} initialPreview={courseMaterials.path} sourceId={courseMaterials.sourceId} lessonId={courseMaterials.lessonId} onClose={() => setCourseMaterials(null)} />
        </FeatureBoundary>
      )}
      <Modal open={Boolean(importReview)} onClose={cancelImportReview} title={importReview?.reviews.some(review => review.provider === "obsidian") ? uiText("確認匯入") : uiText("確認 Notion 匯入")} className="notion-import-modal">
        {importReview && <NotionImportReview
          reviews={importReview.reviews} busy={importReviewBusy} error={importReview.error}
          busyLabel={transferFeedback?.title}
          onCancelUpload={transferFeedback?.importPhase === "uploading" ? cancelImportUpload : undefined}
          onCancel={cancelImportReview}
          onApply={(decisions) => void importFiles(importReview.files, { decisions, notebookId: importReview.notebookId })}
        />}
      </Modal>
      {transferFeedback && (
        <aside className="transfer-feedback" aria-label={uiText("檔案處理結果")}>
          <div role="status">
            <header>
              {transferFeedback.problems?.length || transferFeedback.warnings?.length ? <CircleAlert size={17} /> :
                transferFeedback.pending ? <Upload size={17} /> : <CheckCircle2 size={17} />}
              <strong>{transferFeedback.title}</strong>
              {transferFeedback.importPhase === "uploading" && <button type="button" onClick={cancelImportUpload}>{uiText("取消上傳")}</button>}
              {transferFeedback.importRetry && <button type="button" onClick={() => void retryImport(transferFeedback.importRetry!)}>{uiText("重新匯入")}</button>}
              {transferFeedback.cancelUploadId && <button type="button" onClick={() => void retryCancelImportUpload(transferFeedback.cancelUploadId!)}>{uiText("重試取消")}</button>}
              {transferFeedback.backupRetry && <button type="button" onClick={() => void downloadBackup(undefined, transferFeedback.backupRetry?.requestId)}>
                {transferFeedback.backupRetry.requestId ? uiText("重試下載") : uiText("重新匯出")}
              </button>}
            </header>
            {transferFeedback.progress && <progress aria-label={uiText("上傳進度")} value={transferFeedback.progress.loaded} max={transferFeedback.progress.total || 1} />}
            {!!transferFeedback.warnings?.length && <ul className="transfer-warnings">
              {transferFeedback.warnings.map((problem, index) => <li key={problem.attachment_id || index}>
                {problem.name && <b>{problem.name}　</b>}{/tesseract|chi_tra|語言資料/i.test(problem.error) ? uiText("圖片已匯入。目前無法辨識文字；可在圖片旁補上筆記，或稍後重試。") : problem.error}
                {problem.attachment_id && <button type="button" disabled={Boolean(transferFeedback.retrying)}
                  onClick={() => void retryAttachmentText(problem)}>
                  {transferFeedback.retrying === problem.attachment_id ? uiText("辨識中…") : uiText("重試文字辨識")}
                </button>}
              </li>)}
            </ul>}
            {!!transferFeedback.problems?.length && (
              <ul>
                {transferFeedback.problems.map((problem, index) => (
                  <li key={index}>{problem.name && <b>{problem.name}　</b>}{problem.error}</li>
                ))}
              </ul>
            )}
          </div>
          {!transferFeedback.importPhase && <button className="icon-button" aria-label={backupRequest.current && transferFeedback.pending ? uiText("停止建立備份") : uiText("關閉檔案處理結果")} onClick={closeTransferFeedback}>
            <X size={15} />
          </button>}
        </aside>
      )}
      <DocumentEditors host={documentHost}
        note={!opening && !readingCourse && !readingExpense && active?.kind === "document" ? active : null}
        notes={allNotes} theme={theme} previewOrigin={boot?.previewOrigin || ""}
        blockId={jump?.id === active?.id ? jump?.block : undefined}
        onOpenNote={openEditorNote}
        onAskAgent={selection => { setAgentSelection(selection); setAgent(true); setPanel(""); }}
        onBlocksChange={(note, blocks) => {
          if (activeId.current === note.id) {
            const headings = blockHeadings(blocks);
            setOutline(old => headings.length === old.length && headings.every((h, i) => h.id === old[i].id && h.title === old[i].title && h.level === old[i].level) ? old : headings);
          }
          const latest = cache.current.get(note.id) || note;
          cacheNote({ ...latest, content: { ...latest.content, blocks } });
        }} />
      <input
        type="file"
        multiple
        hidden
        ref={importRef}
        id="workspace-import-files"
        onChange={(e) => {
          if (e.target.files) importFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
