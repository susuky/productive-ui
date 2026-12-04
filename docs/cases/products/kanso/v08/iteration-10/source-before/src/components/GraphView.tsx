import { uuidv4 } from "lib0/random";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  ControlButton,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  BaseEdge,
  getBezierPath,
  type EdgeProps,
  useNodesState,
  useUpdateNodeInternals,
  useViewport,
  type Connection,
  type Viewport,
} from "@xyflow/react";
import {
  Plus,
  Search,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeft,
  ArrowLeftRight,
  Focus,
  Link2,
  ListTree,
  ListChecks,
  SlidersHorizontal,
  ChevronDown,
  Layers,
  FileText,
  Braces,
  BookOpen,
  Table2,
  PencilLine,
  Play,
  Layout,
  MoreHorizontal,
  Copy,
  Trash2,
  Undo2,
  Redo2,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import GraphLinkForm from "./GraphLinkForm";
import GraphReviewDialog from "./GraphReviewDialog";
import NotebookPicker from "./NotebookPicker";
import GraphRecommendations, { RelationEvidence, type RecommendationLink } from "./GraphRecommendations";
import { ContextMenu, useContextMenu, type ContextMenuItem } from "./ContextMenu";
import { copyText } from "../lib/copyText";
import { useGraphLayout } from "../lib/useGraphLayout";
import { connectedGraphLayout } from "../lib/connectedGraphLayout";
import { editableRelation, relationLabels, type RelationAnchors } from "../lib/knowledgeRelations";
import "./GraphView.css";
import "@xyflow/react/dist/style.css";
import { api, type Note, type Notebook, type Link } from "../lib/api";
export type GraphRange = { root?: string; depth: number };
type GraphScope = { folder?: string; offset?: number; limit?: number; direct?: boolean };
type ClusterPath = { members: string[]; folderId?: string; label: string; scope?: GraphScope }[];
type GraphNavigation = {
  range: GraphRange;
  query: string;
  kind: string;
  notebook: string;
  tag: string;
  relationFilter: string;
  showStructure: boolean;
  clusterPath: ClusterPath;
  showNeighbors: boolean;
  viewport?: Viewport;
};
function restoreGraphNavigation(range: GraphRange): GraphNavigation | undefined {
  const saved = history.state?.kansoGraph as GraphNavigation | undefined;
  return saved?.range.depth === range.depth && saved.range.root === range.root ? saved : undefined;
}
type CourseNode = Note & { cluster?: GraphScope & { count: number }; virtual?: boolean; course?: { id: string; title: string; sourceId?: string; kind: string; label?: string } };
type CourseLink = Link & { origin?: string; derived?: boolean; count?: number; sourceUrl?: string; evidence?: string };
const relationFields = ["source", "target", "type", "label", "source_block", "target_block"] as const;
type RelationField = typeof relationFields[number];
type RelationChange = { before: CourseLink | null; after: CourseLink | null; fields: RelationField[] };
type GraphMenu = { kind: "node"; id: string } | { kind: "edge"; edges: CourseLink[] } | { kind: "pane" };
type GraphPayload = { searchFiltered?: boolean; levels?: Record<string, number>; nodes: CourseNode[]; edges: CourseLink[]; scoped?: boolean; tags?: string[]; hasCourses?: boolean; total?: number; visibleCount?: number; relationCount?: number; relationCounts?: Record<string, number> };
type Props = {
  embedded?: boolean;
  range: GraphRange;
  onRangeChange: (range: GraphRange, replace?: boolean) => void;
  notes: Note[];
  notebooks: Notebook[];
  currentId?: string;
  onOpenNote: (id: string, block?: string) => void;
  onOpenCourse?: (sourceId: string) => void | Promise<void>;
  onCreateNote?: (link?: { sourceId: string; type?: string }) => Promise<Note | undefined>;
};
const relationColors: Record<string, string> = {
  concept: "var(--ks-edge-concept, #9b6db5)",
  related: "var(--ks-edge-related, var(--ks-relation-edge))",
  references: "var(--ks-edge-references, var(--ks-reference-edge))",
  prerequisite: "var(--ks-edge-prerequisite, #d97706)",
  explains: "var(--ks-edge-explains, #0284c7)",
  example_of: "var(--ks-edge-example, #7c3aed)",
  depends_on: "var(--ks-edge-depends, #dc2626)",
  contains: "var(--ks-edge-contains, #718096)",
};
const kinds: Record<string, { name: string; icon: LucideIcon }> = {
  document: { name: "筆記", icon: FileText },
  markdown: { name: "文字筆記", icon: PencilLine },
  html: { name: "互動筆記", icon: Braces },
  canvas: { name: "白板", icon: Layout },
  database: { name: "資料庫", icon: Table2 },
};

function relationScore(edge: CourseLink) {
  const priority: Record<string, number> = { references: 9, prerequisite: 8, depends_on: 8, explains: 7, example_of: 6, related: 5, concept: 4, contains: 0 };
  return (priority[edge.type] ?? 3) + (edge.evidence ? 2 : 0) + (edge.derived ? 0 : 1);
}
function watchLink(source?: string) {
  if (!source) return;
  let url: URL;
  try {
    url = new URL(source);
  } catch {
    return;
  }
  if (!["http:", "https:"].includes(url.protocol)) return;
  const youtube = /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/i.test(
    url.hostname,
  );
  const fragment = new URLSearchParams(url.hash.slice(1)).get("t");
  const value =
    fragment ||
    (youtube
      ? url.searchParams.get("t") || url.searchParams.get("start")
      : null);
  if (!value) return;
  const time = value.replace(/^npt:/i, "").split(",")[0].trim();
  let seconds: number;
  if (/^\d+(?:\.\d+)?s?$/i.test(time)) {
    seconds = Number.parseFloat(time);
  } else if (/^\d+(?::[0-5]\d){1,2}(?:\.\d+)?$/.test(time)) {
    seconds = time
      .split(":")
      .reduce((total, part) => total * 60 + Number(part), 0);
  } else {
    const units = time.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+(?:\.\d+)?)s)?$/i);
    if (!units || !time) return;
    seconds =
      Number(units[1] || 0) * 3600 +
      Number(units[2] || 0) * 60 +
      Number(units[3] || 0);
  }
  if (!Number.isFinite(seconds)) return;
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const label =
    minutes < 60
      ? String(minutes)
      : Math.floor(minutes / 60) + ":" + String(minutes % 60).padStart(2, "0");
  return {
    url: url.href,
    label: label + ":" + String(whole % 60).padStart(2, "0"),
  };
}
const handleDiameter = (zoom: number) => Math.max(28, 24 / zoom);
function handleCenter(x: number, y: number, position: Position, radius: number) {
  return { x: x + (position === Position.Left ? radius : position === Position.Right ? -radius : 0),
    y: y + (position === Position.Top ? radius : position === Position.Bottom ? -radius : 0) };
}
function NoteNode({ id, data }: any) {
  const { zoom } = useViewport();
  const diameter = handleDiameter(zoom);
  const updateNodeInternals = useUpdateNodeInternals();
  useLayoutEffect(() => { updateNodeInternals(id); }, [id, data.vertical, data.sourcePosition, data.targetPosition, diameter, updateNodeInternals]);
  const Icon = data.cluster ? Layers : data.course ? BookOpen : kinds[data.noteKind]?.icon || FileText;
  return (
    <div
      style={{ "--ks-graph-zoom": zoom } as any}
      className={
        "graph-note ks-graph-node" +
        (data.active ? " is-active" : "") +
        (data.focused ? " is-focused" : "") +
        (data.dimmed ? " is-dimmed" : "") +
        (data.cluster ? " is-cluster" : "") +
        (["course", "library"].includes(data.course?.kind) ? " is-course-root" : "") +
        (data.watch ? " has-watch-link" : "") +
        (data.vertical ? " has-vertical-handles" : "")
      }
    >
      <Handle
        type="target"
        className={"ks-graph-handle" + (data.cluster || !data.canLink ? " is-disabled" : "")}
        title="連到這篇筆記"
        style={{ width: diameter, height: diameter }}
        position={data.targetPosition || (data.vertical ? Position.Top : Position.Left)}
        isConnectable={!data.cluster && data.canLink}
      />
      <button
        type="button"
        className="ks-graph-open"
        title={data.label}
        onClick={(e) => {
          e.stopPropagation();
          data.open();
        }}
      >
        <small>
          <Icon size={12} aria-hidden="true" />
          {data.kind}
        </small>
        <span>{data.label}</span>
      </button>
      <button type="button" className="ks-graph-menu nodrag nopan" aria-label={"「" + data.label + "」的選單"}
        onClick={(event) => { event.stopPropagation(); data.contextOpen(event.currentTarget); }}><MoreHorizontal size={14} /></button>
      {!data.cluster && (
        <button
          type="button"
          className="ks-graph-focus nodrag"
          aria-label={"探索「" + data.label + "」的關聯"}
          title="探索關聯"
          onClick={(e) => {
            e.stopPropagation();
            data.explore();
          }}
        >
          <Focus size={14} />
        </button>
      )}
      {data.watch && (
        <a
          className="ks-graph-watch nodrag nopan"
          href={data.watch.url}
          target="_blank"
          rel="noreferrer"
          title={"觀看 " + data.watch.label + " · " + data.label}
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.stopPropagation();
          }}
        >
          <Play size={11} aria-hidden="true" />
          觀看 {data.watch.label}
        </a>
      )}
      <Handle
        type="source"
        className={"ks-graph-handle" + (data.cluster || !data.canLink ? " is-disabled" : "")}
        title="從這篇筆記連線"
        style={{ width: diameter, height: diameter }}
        position={data.sourcePosition || (data.vertical ? Position.Bottom : Position.Right)}
        isConnectable={!data.cluster && data.canLink}
      />
    </div>
  );
}

function RelationEdge(props: EdgeProps) {
  const { zoom } = useViewport();
  const { sourcePosition, targetPosition } = props;
  const source = handleCenter(props.sourceX, props.sourceY, sourcePosition, handleDiameter(zoom) / 2);
  const target = handleCenter(props.targetX, props.targetY, targetPosition, handleDiameter(zoom) / 2);
  const sourceX = source.x, sourceY = source.y, targetX = target.x, targetY = target.y;
  let [path, x, y] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });
  const offset = Number(props.data?.offset);
  if (offset) {
    const dx = targetX - sourceX,
      dy = targetY - sourceY;
    const distance = Math.hypot(dx, dy) || 1;
    x -= (dy * offset) / distance;
    y += (dx * offset) / distance;
    const handle = Math.min(72, Math.max(22, distance / 4));
    const direction = (position: Position) => ({
      x: position === Position.Left ? -1 : position === Position.Right ? 1 : 0,
      y: position === Position.Top ? -1 : position === Position.Bottom ? 1 : 0,
    });
    const start = direction(sourcePosition), end = direction(targetPosition);
    const sx = sourceX + start.x * handle, sy = sourceY + start.y * handle;
    const tx = targetX + end.x * handle, ty = targetY + end.y * handle;
    path = `M ${sourceX},${sourceY} C ${sx},${sy} ${x - dx / 7},${y - dy / 7} ${x},${y} S ${tx},${ty} ${targetX},${targetY}`;
  }
  // Long and reverse vertical links travel beside a column, so unrelated cards never
  // appear to be part of the connection. Adjacent cards keep their direct path.
  const vertical = sourcePosition === Position.Bottom && targetPosition === Position.Top;
  const nodeWidth = Number(props.data?.nodeWidth) || 180;
  if (vertical && Math.abs(targetX - sourceX) < nodeWidth && (sourceY >= targetY || targetY - sourceY > 120)) {
    const lane = Number(props.data?.lane) || 0;
    const side = lane % 2 ? -1 : 1;
    const clearance = nodeWidth / 2 + 32 + Math.floor(lane / 2) % 3 * 14;
    const laneX = side > 0 ? Math.max(sourceX, targetX) + clearance : Math.min(sourceX, targetX) - clearance;
    path = `M ${sourceX},${sourceY} C ${sourceX},${sourceY + 16} ${laneX},${sourceY + 16} ${laneX},${sourceY + 32} L ${laneX},${targetY - 32} C ${laneX},${targetY - 16} ${targetX},${targetY - 16} ${targetX},${targetY}`;
    x = laneX;
    y = (sourceY + targetY) / 2;
  }
  return (
    <BaseEdge
      id={props.id}
      path={path}
      markerEnd={props.markerEnd}
      style={props.style}
      labelX={x}
      labelY={y}
      label={props.label}
      labelStyle={props.labelStyle}
    />
  );
}
const edgeTypes = { relation: RelationEdge };

function neighborhood(edges: Link[], root: string, depth: number) {
  const adjacency = new Map<string, { id: string; direction: number }[]>();
  function add(id: string, neighbor: string, direction: number) {
    const list = adjacency.get(id);
    if (list) list.push({ id: neighbor, direction });
    else adjacency.set(id, [{ id: neighbor, direction }]);
  }
  for (const edge of edges) {
    add(edge.source, edge.target, 1);
    add(edge.target, edge.source, -1);
  }
  const levels = new Map([[root, 0]]);
  let frontier = [root];
  for (let hop = 1; hop <= depth && frontier.length; hop++) {
    const next: string[] = [];
    for (const parent of frontier) {
      for (const target of adjacency.get(parent) || []) {
        if (levels.has(target.id)) continue;
        levels.set(
          target.id,
          (Math.sign(levels.get(parent)!) || target.direction) * hop,
        );
        next.push(target.id);
      }
    }
    frontier = next;
  }
  return levels;
}

const graphAriaLabels = {
  "controls.ariaLabel": "圖譜控制",
  "controls.zoomIn.ariaLabel": "放大",
  "controls.zoomOut.ariaLabel": "縮小",
  "controls.fitView.ariaLabel": "縮放至全部",
  "controls.interactive.ariaLabel": "切換圖譜操作",
  "minimap.ariaLabel": "圖譜縮圖",
  "handle.ariaLabel": "連接點",
  "node.a11yDescription.default": "按 Enter 或空白鍵選取節點，方向鍵移動，Escape 取消選取。",
  "node.a11yDescription.keyboardDisabled": "按 Enter 或空白鍵選取節點，Escape 取消選取。",
  "node.a11yDescription.ariaLiveMessage": ({ x, y }: { x: number; y: number }) => "節點已移至 " + Math.round(x) + "、" + Math.round(y),
  "edge.a11yDescription.default": "按 Enter 或空白鍵選取關係，Escape 取消選取。",
};
const nodeTypes = { note: NoteNode };
const graphFitOptions = { padding: 32, maxZoom: 1.15 };
// Leave the count badge, connection handles, and bottom controls outside the fitted nodes.
const localGraphFitOptions = { padding: { top: 52, right: 28, bottom: 76, left: 28 }, minZoom: 0.16, maxZoom: 0.95 };
export default function GraphView({
  embedded = false,
  range,
  onRangeChange,
  notes,
  notebooks,
  currentId,
  onOpenNote,
  onOpenCourse,
  onCreateNote,
}: Props) {
  const fitViewOptions = embedded ? localGraphFitOptions : graphFitOptions;
  const [restoredNavigation] = useState(() => restoreGraphNavigation(range));
  const contextMenu = useContextMenu<GraphMenu>();
  const [history, setHistory] = useState<{ past: RelationChange[]; future: RelationChange[] }>({ past: [], future: [] });
  const [notice, setNotice] = useState("");
  const [mutationBusy, setMutationBusy] = useState(false);
  const mutating = useRef(false);
  const suppressClick = useRef(false);
  const draggingNodes = useRef(new Set<string>());
  const pointerType = useRef("mouse");
  const [creating, setCreating] = useState(false);
  const creatingRef = useRef(false);
  const [graph, setGraph] = useState<GraphPayload>({ nodes: [], edges: [] });
  const [loading, setLoading] = useState(true);
  const graphRequest = useRef<AbortController | null>(null);
  const flow = useRef<any>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0, canvasWidth: 0, canvasHeight: 0 });
  const narrow = stageSize.width > 0 && stageSize.width < 880;
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const resized = () => setStageSize((previous) => {
      const width = element.clientWidth, height = element.clientHeight;
      const canvas = element.querySelector(".react-flow");
      const canvasWidth = canvas?.clientWidth || width, canvasHeight = canvas?.clientHeight || height;
      return previous.width === width && previous.height === height && previous.canvasWidth === canvasWidth && previous.canvasHeight === canvasHeight
        ? previous : { width, height, canvasWidth, canvasHeight };
    });
    resized();
    const observer = new ResizeObserver(resized);
    observer.observe(element);
    const canvas = element.querySelector(".react-flow");
    if (canvas) observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  const [clusterPath, setClusterPath] = useState<ClusterPath>(restoredNavigation?.clusterPath || []);
  const clusterIds = clusterPath.at(-1)?.members || null;
  const [query, setQuery] = useState(restoredNavigation?.query || "");
  const [kind, setKind] = useState(restoredNavigation?.kind || "");
  const [notebook, setNotebook] = useState(restoredNavigation?.notebook || "");
  const [notebookPicker, setNotebookPicker] = useState(false);
  const [tag, setTag] = useState(restoredNavigation?.tag || "");
  const [relationFilter, setRelationFilter] = useState(restoredNavigation?.relationFilter || "");
  const [showStructure, setShowStructure] = useState(() => restoredNavigation?.showStructure ?? localStorage.getItem("kanso-graph-structure") === "true");
  const [focusNode, setFocusNode] = useState("");
  useEffect(() => { localStorage.setItem("kanso-graph-structure", String(showStructure)); }, [showStructure]);
  useEffect(() => { setFocusNode(""); }, [range.root, range.depth, clusterPath, query, kind, notebook, tag]);
  const depth = range.depth;
  const [relation, setRelation] = useState("related");
  const [selected, setSelected] = useState<CourseLink[] | null>(null);
  const [edgeIndex, setEdgeIndex] = useState(0);
  const [neighborPreference, setShowNeighbors] = useState<boolean | undefined>(restoredNavigation?.showNeighbors);
  const showNeighbors = neighborPreference ?? (!embedded && !narrow);
  useEffect(() => {
    if (stageSize.width && neighborPreference === undefined) setShowNeighbors(!embedded && !narrow);
  }, [stageSize.width, neighborPreference, embedded, narrow]);
  const [compose, setCompose] = useState(false);
  const [composeSource, setComposeSource] = useState<string | undefined>();
  const [editing, setEditing] = useState<CourseLink | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const filter = useRef<HTMLDetailsElement>(null);
  const composerButton = useRef<HTMLButtonElement>(null);
  // Each history entry owns its reading context. Device-local navigation never
  // replaces the shared node coordinates maintained by useGraphLayout.
  const viewKey = JSON.stringify([range.root, range.depth, clusterPath, query, kind, notebook, tag, relationFilter, showStructure]);
  const viewPosition = useRef<{ key: string; viewport?: Viewport; ready: boolean; manual: boolean; width: number; height: number; count: number }>({
    key: viewKey, viewport: restoredNavigation?.viewport, ready: false, manual: Boolean(restoredNavigation?.viewport), width: 0, height: 0, count: 0,
  });
  if (viewPosition.current.key !== viewKey)
    viewPosition.current = { key: viewKey, ready: false, manual: false, width: 0, height: 0, count: 0 };
  const rememberNavigation = useCallback(() => {
    const address = new URLSearchParams(location.search);
    if (address.get("view") !== "graph" || (address.get("root") || undefined) !== range.root ||
        Number(address.get("depth") || 0) !== range.depth) return;
    const saved: GraphNavigation = { range, query, kind, notebook, tag, relationFilter, showStructure,
      clusterPath, showNeighbors, viewport: viewPosition.current.viewport };
    window.history.replaceState({ ...window.history.state, kansoGraph: saved }, "");
  }, [range, query, kind, notebook, tag, relationFilter, showStructure, clusterPath, showNeighbors]);
  useLayoutEffect(rememberNavigation, [rememberNavigation]);
  const centerId = range.root || currentId;
  const picked = selected?.[Math.min(edgeIndex, selected.length - 1)];
  const nodeById = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, n])),
    [graph.nodes],
  );
  const localLevels = useMemo(
    () =>
      depth && centerId ? graph.levels ? new Map(Object.entries(graph.levels)) : neighborhood(graph.edges, centerId, depth) : null,
    [graph.edges, graph.levels, centerId, depth],
  );
  const [neighborLimit, setNeighborLimit] = useState(30);
  const neighbors = useMemo(() => {
    const adjacent = new Map<
      string,
      { id: string; incoming: CourseLink[]; outgoing: CourseLink[] }
    >();
    if (!centerId || !depth) return [];
    for (const edge of graph.edges) {
      if (edge.source !== centerId && edge.target !== centerId) continue;
      const incoming = edge.target === centerId;
      const id = incoming ? edge.source : edge.target;
      if (id === centerId || !nodeById.has(id)) continue;
      const group = adjacent.get(id) || { id, incoming: [], outgoing: [] };
      group[incoming ? "incoming" : "outgoing"].push(edge);
      adjacent.set(id, group);
    }
    return Array.from(adjacent.values()).sort((a, b) => {
      const best = (group: typeof a) => Math.max(...[...group.incoming, ...group.outgoing].map(relationScore));
      return best(b) - best(a) || nodeById.get(a.id)!.title.localeCompare(nodeById.get(b.id)!.title, "zh-Hant");
    });
  }, [graph.edges, nodeById, centerId, depth]);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const layoutScope = useMemo(() => JSON.stringify([
    depth ? "nearby" : "global", depth ? centerId : "", depth,
    clusterPath.map(item => item.scope || { folderId: item.folderId, members: item.members }),
  ]), [depth, centerId, clusterPath]);
  const layout = useGraphLayout(layoutScope);
  const [flowNodes, setFlowNodes] = useNodesState<any>([]);
  const graphUrl = useMemo(() => {
    const params = new URLSearchParams({ view: "scoped" });
    if (depth && centerId) { params.set("root", centerId); params.set("depth", String(depth)); }
    else {
      const scope = clusterPath.at(-1)?.scope;
      if (scope) for (const [key, value] of Object.entries(scope)) if (value !== undefined) params.set(key, String(value));
    }
    if (query.trim()) params.set("q", query.trim());
    if (kind) params.set("kind", kind);
    if (notebook) params.set("notebook_id", notebook);
    if (tag) params.set("tag", tag);
    return "/graph?" + params;
  }, [depth, centerId, clusterPath, query, kind, notebook, tag]);
  const refresh = useCallback(() => {
    graphRequest.current?.abort();
    const request = new AbortController();
    graphRequest.current = request;
    api<GraphPayload>(graphUrl, { signal: request.signal })
      .then((value) => {
        if (request.signal.aborted) return;
        setGraph(value);
        setSelected(previous => {
          if (!previous) return previous;
          const available = new Map(value.edges.map(edge => [edge.id, edge]));
          const updated = previous.map(edge => available.get(edge.id)).filter((edge): edge is CourseLink => Boolean(edge));
          return updated.length ? updated : null;
        });
        setLoadError("");
      })
      .catch((e) => { if (!request.signal.aborted) setLoadError(e.message); })
      .finally(() => { if (!request.signal.aborted) setLoading(false); });
  }, [graphUrl]);
  useEffect(() => {
    setLoading(true);
    const initial = setTimeout(refresh, query.trim() ? 180 : 0);
    let timer: ReturnType<typeof setTimeout>;
    const changed = () => {
      clearTimeout(timer);
      timer = setTimeout(refresh, 350);
    };
    const noteChanged = (event: Event) => {
      const note = (event as CustomEvent).detail as Note & { deleted?: boolean; graphChanged?: boolean };
      if (!note?.id) { changed(); return; }
      if (query.trim() || note.graphChanged || note.deleted || note.created_at === note.updated_at) changed();
      setGraph((old) => {
        const existing = old.nodes.find((node) => node.id === note.id);
        if (note.deleted || note.trashed) return { ...old, nodes: old.nodes.filter((node) => node.id !== note.id),
          edges: old.edges.filter((edge) => edge.source !== note.id && edge.target !== note.id) };
        if (!existing) return old;
        if (existing.title === note.title && existing.kind === note.kind && existing.notebook_id === note.notebook_id &&
            JSON.stringify(existing.tags) === JSON.stringify(note.tags)) return old;
        changed();
        return { ...old, nodes: old.nodes.map((node) => node.id === note.id ? { ...node, ...note } : node) };
      });
    };
    window.addEventListener("kanso:refresh", changed);
    window.addEventListener("kanso:graph", changed);
    window.addEventListener("kanso:note", noteChanged);
    return () => {
      clearTimeout(timer);
      clearTimeout(initial);
      graphRequest.current?.abort();
      window.removeEventListener("kanso:refresh", changed);
      window.removeEventListener("kanso:graph", changed);
      window.removeEventListener("kanso:note", noteChanged);
    };
  }, [refresh]);
  const visible = useMemo(() => {
    if (graph.scoped) return graph.nodes;
    const members = clusterIds && new Set(clusterIds);
    if (members && localLevels) {
      const parents = new Map<string, string>();
      for (const edge of graph.edges) {
        const source = localLevels.get(edge.source), target = localLevels.get(edge.target);
        if (source === undefined || target === undefined) continue;
        if (Math.abs(source) + 1 === Math.abs(target) && !parents.has(edge.target)) parents.set(edge.target, edge.source);
        if (Math.abs(target) + 1 === Math.abs(source) && !parents.has(edge.source)) parents.set(edge.source, edge.target);
      }
      for (const member of members) {
        const parent = parents.get(member);
        if (parent) members.add(parent);
      }
      if (centerId) members.add(centerId);
    }
    const term = query.trim().toLocaleLowerCase();
    return graph.nodes.filter(
      (n) =>
        (!members || members.has(n.id)) &&
        !n.trashed &&
        (!localLevels || localLevels.has(n.id)) &&
        (!kind || (kind === "coursehub" ? Boolean(n.course) : n.kind === kind)) &&
        (!notebook || n.notebook_id === notebook) &&
        (!tag || n.tags?.includes(tag)) &&
        (!term || graph.searchFiltered || n.title.toLocaleLowerCase().includes(term)),
    );
  }, [graph.nodes, graph.edges, graph.scoped, graph.searchFiltered, query, kind, notebook, tag, localLevels, clusterIds, centerId]);
  const groups = useMemo(() => {
    const documentGroup = (n: CourseNode) => ({
      id: n.id, label: n.title, kind: n.cluster ? n.cluster.count + " 篇" : n.course?.label || kinds[n.kind]?.name || n.kind,
      noteKind: n.kind, course: n.course, virtual: n.virtual, canLink: !n.virtual || Boolean(n.course?.sourceId), watch: watchLink(n.source_url), members: [n.id], cluster: Boolean(n.cluster),
      level: localLevels?.get(n.id),
    });
    if (graph.scoped || visible.length <= 24) return visible.map(documentGroup);
    if (localLevels) {
      const result: any[] = [];
      const layers = new Map<number, CourseNode[]>();
      for (const note of visible) {
        const level = localLevels.get(note.id) || 0;
        if (!level) { result.push(documentGroup(note)); continue; }
        const items = layers.get(level) || [];
        items.push(note);
        layers.set(level, items);
      }
      const selectedMembers = new Set(clusterIds || []);
      const size = Math.max(20, Math.ceil((visible.length - 1) / 18));
      for (const [level, items] of layers) {
        if (items.length === 1 || (items.length <= 24 && items.every((note) => selectedMembers.has(note.id)))) {
          result.push(...items.map(documentGroup));
          continue;
        }
        items.sort((a, b) => a.title.localeCompare(b.title, "zh-Hant") || a.id.localeCompare(b.id));
        for (let i = 0; i < items.length; i += size) {
          const batch = items.slice(i, i + size);
          const first = batch[0].title || "未命名", last = batch.at(-1)!.title || "未命名";
          result.push({ id: "nearby-" + level + "-" + batch[0].id, level,
            label: first === last ? first : first.slice(0, 28) + " — " + last.slice(0, 28),
            kind: batch.length + " 篇 · 第 " + Math.abs(level) + " 層",
            members: batch.map((note) => note.id), cluster: true });
        }
      }
      return result;
    }
    const byId = new Map(notebooks.map((book) => [book.id, book]));
    const byPage = new Map(notebooks.flatMap((book) => book.page ? [[book.page.id, book] as const] : []));
    const currentFolder = clusterPath.at(-1)?.folderId;
    const buckets = new Map<string, { book?: Notebook; items: CourseNode[] }>();
    for (const note of visible) {
      const lineage: Notebook[] = [];
      let book = byPage.get(note.id) || byId.get(note.notebook_id);
      while (book && !lineage.some((entry) => entry.id === book!.id)) {
        lineage.push(book);
        book = byId.get(book.parent_id || "");
      }
      let group: Notebook | undefined;
      if (currentFolder) {
        const index = lineage.findIndex((entry) => entry.id === currentFolder);
        if (index > 0) group = lineage[index - 1];
      } else {
        group = lineage.find((entry, i) => !lineage[i + 1] || lineage[i + 1].notionRoot);
      }
      const key = group?.id || "";
      const bucket = buckets.get(key) || { book: group, items: [] };
      bucket.items.push(note);
      buckets.set(key, bucket);
    }
    const result: any[] = [];
    for (const [id, { book, items }] of buckets) {
      if (book && items.length > 1) {
        result.push({ id: "folder-" + id, label: book.page?.title || book.name,
          kind: items.length + " 篇", members: items.map((note) => note.id), folderId: id, cluster: true });
        continue;
      }
      if (items.length <= 24) { result.push(...items.map(documentGroup)); continue; }
      items.sort((a, b) => a.title.localeCompare(b.title, "zh-Hant"));
      const size = Math.max(20, Math.ceil(items.length / 20));
      for (let i = 0; i < items.length; i += size) {
        const batch = items.slice(i, i + size);
        const first = batch[0].title || "未命名", last = batch.at(-1)!.title || "未命名";
        result.push({ id: "range-" + batch[0].id,
          label: first === last ? first : first.slice(0, 28) + " — " + last.slice(0, 28),
          kind: batch.length + " 篇", members: batch.map((note) => note.id), folderId: currentFolder, cluster: true });
      }
    }
    return result;
  }, [visible, notebooks, clusterPath, clusterIds, localLevels, graph.scoped]);
  const resetFilters = useCallback(() => {
    setKind("");
    setNotebook("");
    setTag("");
    setRelationFilter("");
  }, []);
  const explore = useCallback(
    (id: string) => {
      setFocusNode("");
      onRangeChange({ root: id, depth: depth || 1 });
      setClusterPath([]);
      setSelected(null);
      setQuery("");
      resetFilters();
      setShowNeighbors(true);
      setNeighborLimit(30);
    },
    [resetFilters, depth, onRangeChange],
  );
  const openNode = useCallback(async (id: string, block?: string) => {
    const node = nodeById.get(id);
    if (node?.cluster) {
      const { count, ...scope } = node.cluster;
      setFocusNode("");
      setClusterPath((path) => [...path, { members: [id], label: node.title, scope }]);
      setSelected(null);
      return;
    }
    if (node?.virtual && !node.course?.sourceId) { explore(id); return; }
    rememberNavigation();
    if (node?.virtual && node.course?.sourceId) {
      try {
        setError("");
        if (onOpenCourse) await onOpenCourse(node.course.sourceId);
        else {
          const note = await api<Note>("/courses/import", { method: "POST", body: JSON.stringify({ id: node.course.sourceId }) });
          window.dispatchEvent(new Event("kanso:refresh"));
          onOpenNote(note.id);
        }
      } catch (cause: any) { setError(cause.message); }
      return;
    }
    onOpenNote(id, block);
  }, [nodeById, explore, onOpenCourse, onOpenNote, rememberNavigation]);
  const openGroup = useCallback(
    (id: string, members: string[], cluster: boolean, folderId?: string, label = "") => {
      if (!cluster) {
        void openNode(id);
        return;
      }
      setFocusNode("");
      const scope = nodeById.get(id)?.cluster;
      setClusterPath((path) => [...path, { members, folderId, label, ...(scope && { scope: { folder: scope.folder, direct: scope.direct, offset: scope.offset, limit: scope.limit } }) }]);
      setSelected(null);
    },
    [openNode, nodeById],
  );

  const focusedGroups = useMemo(() => {
    if (!focusNode || !groups.some(group => group.id === focusNode)) return null;
    const owners = new Map<string, string>();
    for (const group of groups) for (const id of group.members) owners.set(id, group.id);
    const adjacency = new Map<string, Set<string>>();
    for (const edge of graph.edges) {
      if (relationFilter && edge.type !== relationFilter) continue;
      if (!depth && !showStructure && !relationFilter && edge.type === "contains") continue;
      const a = owners.get(edge.source), b = owners.get(edge.target);
      if (!a || !b) continue;
      if (!adjacency.has(a)) adjacency.set(a, new Set());
      if (!adjacency.has(b)) adjacency.set(b, new Set());
      adjacency.get(a)!.add(b); adjacency.get(b)!.add(a);
    }
    const root = depth && centerId ? owners.get(centerId) : undefined;
    if (root && root !== focusNode) {
      const parents = new Map<string, string | null>([[root, null]]);
      const queue = [root];
      for (let i = 0; i < queue.length && !parents.has(focusNode); i++) {
        for (const id of adjacency.get(queue[i]) || []) if (!parents.has(id)) {
          parents.set(id, queue[i]); queue.push(id);
        }
      }
      if (parents.has(focusNode)) {
        const path = new Set<string>();
        let id: string | null = focusNode;
        while (id !== null) { path.add(id); id = parents.get(id) ?? null; }
        return path;
      }
    }
    return new Set([focusNode, ...(adjacency.get(focusNode) || [])]);
  }, [focusNode, groups, graph.edges, depth, centerId, relationFilter, showStructure]);
  const nodes = useMemo(() => {
    const courseLayout = !depth && groups.length <= 8 && groups.some((group) => group.course);
    const rows = new Map<number, string[]>();
    if (localLevels && groups.length <= 80) {
      for (const g of groups) {
        const level = g.level ?? localLevels.get(g.id) ?? 0;
        const lane = rows.get(level) || [];
        lane.push(g.id);
        rows.set(level, lane);
      }
    }
    const localPositions = new Map<string, { x: number; y: number }>();
    const levels = [...rows.keys()];
    const vertical = narrow || (!!depth && groups.length <= 8 && levels.length > 1
      && (stageSize.canvasWidth || stageSize.width) < (Math.max(...levels) - Math.min(...levels) + 1) * 275 * 0.85);
    if (vertical && rows.size) {
      localPositions.set(centerId!, { x: 0, y: 0 });
      for (const direction of [-1, 1]) {
        let nextRow = 1;
        for (let level = 1; level <= depth; level++) {
          const ids = rows.get(level * direction) || [];
          const columns = Math.min(ids.length, stageSize.width < 400 ? 1 : 2);
          ids.forEach((id, i) => {
            const countInRow = Math.min(
              columns,
              ids.length - Math.floor(i / columns) * columns,
            );
            const x = ((i % columns) - (countInRow - 1) / 2) * (narrow ? 220 : 244);
            localPositions.set(id, {
              x,
              y: direction * (nextRow + Math.floor(i / columns)) * (narrow ? groups.length <= 3 ? 124 : 140 : 132),
            });
          });
          if (ids.length) nextRow += Math.ceil(ids.length / columns);
        }
      }
    } else {
      const ranked = new Map(neighbors.map((item, index) => [item.id, index]));
      for (const id of rows.get(0) || []) localPositions.set(id, { x: 0, y: 0 });
      for (const direction of [-1, 1]) {
        let columnStart = 275;
        for (let distance = 1; distance <= depth; distance++) {
          const ids = rows.get(direction * distance) || [];
          ids.sort((a, b) => (ranked.get(a) ?? 10000) - (ranked.get(b) ?? 10000));
          ids.forEach((id, index) => {
            const row = index % 7;
            // Useful neighbors stay near the center. Each depth reserves its full width.
            const offset = row === 0 ? 0 : Math.ceil(row / 2) * (row % 2 ? -1 : 1);
            localPositions.set(id, { x: direction * (columnStart + Math.floor(index / 7) * 232), y: offset * 99 });
          });
          columnStart += Math.max(1, Math.ceil(ids.length / 7)) * 232 + 80;
        }
      }
    }
    if (courseLayout) {
      const ranks = new Map<number, typeof groups>();
      for (const group of groups) {
        const rank = group.course?.kind === "library" ? 0 : group.course?.kind === "course" ? 1
          : ["video", "qa"].includes(group.course?.kind) ? 3 : group.course ? 2 : 1;
        const items = ranks.get(rank) || [];
        items.push(group); ranks.set(rank, items);
      }
      let row = 0;
      for (const rank of [...ranks.keys()].sort((a,b) => a-b)) {
        const items = ranks.get(rank)!;
        items.forEach((group, index) => localPositions.set(group.id, narrow
          ? { x: (index % (stageSize.width < 400 ? 1 : 2)) * 220, y: (row + Math.floor(index / (stageSize.width < 400 ? 1 : 2))) * 140 }
          : { x: rank * 232, y: (index - (items.length - 1) / 2) * 110 }));
        row += Math.ceil(items.length / (stageSize.width < 400 ? 1 : 2));
      }
    }
    const globalPositions = !depth && !courseLayout ? connectedGraphLayout(
      groups,
      graph.edges.filter(edge => relationFilter ? edge.type === relationFilter : showStructure || edge.type !== "contains"),
      stageSize.canvasWidth || stageSize.width,
      narrow,
    ) : new Map<string, { x: number; y: number }>();
    const memberGroups = new Map<string, string>();
    for (const group of groups) for (const id of group.members) memberGroups.set(id, group.id);
    const visibleLinks = graph.edges.filter(edge => relationFilter ? edge.type === relationFilter : showStructure || edge.type !== "contains");
    const pointFor = (id: string) => layout.positions[id] || globalPositions.get(id);
    const facing = (from: {x: number; y: number}, to: {x: number; y: number}) =>
      Math.abs(to.x - from.x) > Math.abs(to.y - from.y) * 1.5
        ? to.x > from.x ? Position.Right : Position.Left
        : to.y > from.y ? Position.Bottom : Position.Top;
    return groups.map((g) => {
      const position = localPositions.get(g.id) || globalPositions.get(g.id) || { x: 0, y: 0 };
      const placed = layout.positions[g.id] || position;
      const incoming = visibleLinks.filter(edge => memberGroups.get(edge.target) === g.id)
        .map(edge => pointFor(memberGroups.get(edge.source)!)).filter(Boolean);
      const outgoing = visibleLinks.filter(edge => memberGroups.get(edge.source) === g.id)
        .map(edge => pointFor(memberGroups.get(edge.target)!)).filter(Boolean);
      const directional = !depth && !courseLayout && !narrow && incoming.length <= 1 && outgoing.length <= 1;
      return {
        id: g.id,
        type: "note",
        position: layout.positions[g.id] || position,
        data: {
          ...g,
          focused: focusedGroups?.has(g.id),
          dimmed: focusedGroups && !focusedGroups.has(g.id),
          vertical: narrow || !!depth && vertical,
          sourcePosition: directional && outgoing[0] ? facing(placed, outgoing[0]) : undefined,
          targetPosition: directional && incoming[0] ? facing(placed, incoming[0]) : undefined,
          active: g.members.includes((depth ? centerId : currentId) || ""),
          open: () => openGroup(g.id, g.members, g.cluster, "folderId" in g ? g.folderId : undefined, g.label),
          explore: () => explore(g.id),
          contextOpen: (trigger: HTMLElement) => {
            const box = trigger.getBoundingClientRect();
            contextMenu.open({ kind: "node", id: g.id }, { x: box.left, y: box.bottom, trigger });
          },
        },
      };
    });
  }, [
    groups,
    depth,
    currentId,
    centerId,
    localLevels,
    openGroup,
    explore,
    narrow,
    stageSize.width,
    stageSize.canvasWidth,
    focusedGroups,
    neighbors,
    layout.positions,
    graph.edges,
    relationFilter,
    showStructure,
  ]);
  const edges = useMemo(() => {
    const memberGroups = new Map<string, string>();
    for (const g of groups)
      for (const id of g.members) memberGroups.set(id, g.id);
    const byPair = new Map<
      string,
      { source: string; target: string; relations: CourseLink[] }
    >();
    for (const e of graph.edges) {
      if (!depth && !showStructure && !relationFilter && e.type === "contains") continue;
      if (relationFilter && e.type !== relationFilter) continue;
      const source = memberGroups.get(e.source),
        target = memberGroups.get(e.target);
      if (!source || !target || source === target) continue;
      const key = source + "|" + target + "|" + e.type;
      const bundle = byPair.get(key);
      if (bundle) bundle.relations.push(e);
      else byPair.set(key, { source, target, relations: [e] });
    }
    const crowded = groups.length > 28 || byPair.size > 48;
    const bundles = Array.from(byPair.values());
    const parallels = new Map<string, string[]>();
    for (const bundle of bundles) {
      const key = bundle.source + "|" + bundle.target;
      const ids = parallels.get(key) || [];
      ids.push(bundle.relations[0].id);
      parallels.set(key, ids);
    }
    return bundles.map(({ source, target, relations }, lane) => {
      const edge = relations[0];
      const pair = parallels.get(source + "|" + target)!;
      const offset = (pair.indexOf(edge.id) - (pair.length - 1) / 2) * 39;
      const label =
        (edge.label || relationLabels[edge.type] || edge.type) +
        (relations.reduce((sum, edge) => sum + (edge.count || 1), 0) > 1 ? " ×" + relations.reduce((sum, edge) => sum + (edge.count || 1), 0) : "");
      const color =
        relationColors[edge.type] || "var(--ks-relation-edge)";
      const highlighted = Boolean(focusedGroups?.has(source) && focusedGroups?.has(target));
      const pickedEdge = selected?.some(item => relations.some(relation => item.id === relation.id));
      const hideLabel = !pickedEdge && !highlighted && (crowded || groups.length > 12 || edge.type === "contains");
      const dimmed = focusedGroups && !highlighted && !pickedEdge;
      return {
        id: edge.id,
        source,
        target,
        label,
        ariaLabel: label,
        className: hideLabel ? "ks-context-edge" : undefined,
        style: { stroke: color, strokeWidth: highlighted || pickedEdge ? 2.4 : 1.5, opacity: dimmed ? 0.16 : edge.type === "contains" && !highlighted && !pickedEdge ? 0.32 : 1, ...(edge.type === "contains" ? { strokeDasharray: "5 4" } : {}) },
        labelStyle: { fontSize: 11 },
        markerEnd: crowded
          ? undefined
          : { type: MarkerType.ArrowClosed, width: 12, height: 12, color },
        type: "relation",
        selected: Boolean(pickedEdge),
        reconnectable: relations.length === 1 && editableRelation(edge),
        data: { relations, offset, lane, nodeWidth: narrow ? 180 : 192 },
      };
    });
  }, [graph.edges, groups, depth, relationFilter, showStructure, focusedGroups, selected, narrow]);
  useLayoutEffect(() => {
    setFlowNodes((previous) => {
      const existing = new Map(previous.map((n) => [n.id, n]));
      return nodes.map((n) => {
        const previous = existing.get(n.id);
        return { ...previous, ...n,
          ...(previous && draggingNodes.current.has(n.id) ? { position: previous.position, dragging: previous.dragging } : {}) };
      });
    });
  }, [nodes, setFlowNodes]);
  const measured = flowNodes.length === nodes.length && flowNodes.every((node, index) =>
    node.id === nodes[index].id && node.measured?.width && node.measured?.height,
  );
  useEffect(() => {
    if (loading || !nodes.length || !measured || !stageSize.width) return;
    const width = stageSize.canvasWidth || stageSize.width, height = stageSize.canvasHeight || stageSize.height;
    const position = viewPosition.current;
    if (position.ready && position.width === width && position.height === height && (position.manual || position.count === nodes.length)) return;
    const frame = requestAnimationFrame(() => {
      if (viewPosition.current !== position) return;
      const restore = !position.ready && position.viewport;
      const previousWidth = position.width, previousHeight = position.height;
      const preserveCamera = position.ready && position.manual && position.viewport;
      position.ready = true;
      position.width = width;
      position.height = height;
      position.count = nodes.length;
      if (restore) {
        void flow.current?.setViewport(restore, { duration: 0 });
        return;
      }
      if (preserveCamera) {
        void flow.current?.setViewport({
          ...preserveCamera,
          x: preserveCamera.x + (width - previousWidth) / 2,
          y: preserveCamera.y + (height - previousHeight) / 2,
        }, { duration: 0 });
        return;
      }
      if (embedded) {
        void flow.current?.fitView({ ...fitViewOptions, duration: 0 });
        return;
      }
      if (depth && narrow && groups.length <= 3) {
        const bounds = flow.current?.getNodesBounds(nodes);
        if (bounds?.width && bounds?.height) {
          // Fit a small neighborhood above the controls at a readable label size.
          const top = 44, bottom = 64;
          const zoom = Math.min(0.95, (width - 48) / bounds.width, (height - top - bottom) / bounds.height);
          if (zoom >= 0.925) {
            void flow.current?.setViewport({
              x: width / 2 - (bounds.x + bounds.width / 2) * zoom,
              y: top + (height - top - bottom) / 2 - (bounds.y + bounds.height / 2) * zoom,
              zoom,
            }, { duration: 0 });
            return;
          }
        }
      }
      if (depth && (narrow || groups.length > 8)) {
        const center = nodes.find((node) => node.id === centerId);
        if (center) {
          const zoom = narrow ? 0.95 : 0.85;
          const height = stageSize.canvasHeight || stageSize.height;
          const width = stageSize.canvasWidth || stageSize.width;
          const centerHeight = flowNodes.find(node => node.id === center.id)?.measured?.height || 92;
          flow.current?.setViewport({
            x: width / 2 - (center.position.x + (narrow ? 90 : 96)) * zoom,
            y: narrow ? 44 + Math.max(0, height - 108) / 2 - (center.position.y + centerHeight / 2) * zoom
              : height / 2 - (center.position.y + 32) * zoom,
            zoom,
          });
          return;
        }
      }
      if (narrow && !depth) {
        const zoom = 0.95;
        const center = nodes.find(node => node.id === currentId) || [...nodes].sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x)[0];
        if (!center) return;
        const width = stageSize.canvasWidth || stageSize.width;
        const height = stageSize.canvasHeight || stageSize.height;
        flow.current?.setViewport({
          x: width / 2 - (center.position.x + 90) * zoom,
          y: center.id === currentId ? height / 2 - (center.position.y + 45) * zoom : 24 - center.position.y * zoom,
          zoom,
        });
      } else {
        void flow.current?.fitView({ ...fitViewOptions, duration: 0 });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [
    viewKey,
    embedded,
    fitViewOptions,
    loading,
    query,
    kind,
    notebook,
    tag,
    depth,
    centerId,
    clusterIds,
    narrow,
    showNeighbors,
    measured,
    stageSize.width,
    stageSize.canvasWidth,
    stageSize.height,
    stageSize.canvasHeight,
    groups.length,
  ]);
  const tags = useMemo(
    () => graph.tags || [...new Set(graph.nodes.flatMap((n) => n.tags || []))].sort(),
    [graph.nodes, graph.tags],
  );
  function recordChange(before: CourseLink | null, after: CourseLink | null, message: string, changedFields?: RelationField[]) {
    const fields = changedFields || relationFields.filter(field => (before?.[field] || "") !== (after?.[field] || ""));
    if (before && after && !fields.length) return;
    setHistory(old => ({ past: [...old.past, { before, after, fields }], future: [] }));
    setNotice(message);
  }
  function publishRelation(before: CourseLink | null, after: CourseLink | null) {
    setGraph(old => ({
      ...old, edges: [...old.edges.filter(edge => edge.id !== before?.id && edge.id !== after?.id), ...(after ? [after] : [])],
    }));
    setError("");
    refresh();
    window.dispatchEvent(new Event("kanso:graph"));
  }
  async function materialize(id: string) {
    const node = nodeById.get(id);
    const sourceId = node?.course?.sourceId || (id.startsWith("coursehub:lesson:") ? id.slice("coursehub:lesson:".length) : undefined);
    if (!node?.virtual && !id.startsWith("coursehub:lesson:")) return id;
    if (!sourceId) throw new Error("請選擇講義或筆記");
    const note = await api<Note>("/courses/import", { method: "POST", body: JSON.stringify({ id: sourceId }) });
    if (id === centerId) onRangeChange({ root: note.id, depth }, true);
    return note.id;
  }
  const applyLink = async (source: string, target: string, type: string, detail?: RecommendationLink & RelationAnchors, label?: string) => {
    if (source === target) { setError("請連接兩篇不同的筆記"); return false; }
    if (mutating.current) { setError("正在儲存關係，完成後即可繼續連線。"); return false; }
    mutating.current = true; setMutationBusy(true);
    try {
      source = await materialize(source);
      target = await materialize(target);
      if (source === target) throw new Error("請連接兩篇不同的筆記");
      const id = uuidv4();
      const created = await api<CourseLink>("/links", {
        method: "POST", body: JSON.stringify({ id, source, target, type, ...detail, ...(label !== undefined && { label }) }),
      });
      if (created.id === id) recordChange(null, created, "已建立關係");
      else setNotice("這條關係已存在");
      publishRelation(null, created);
      return true;
    } catch (cause: any) {
      setError(cause.message);
      return false;
    } finally { mutating.current = false; setMutationBusy(false); }
  };
  async function editRelation(edge: CourseLink, source: string, target: string, type: string, label?: string, anchors?: RelationAnchors) {
    if (source === target) { setError("請連接兩篇不同的筆記"); return false; }
    if (mutating.current) return false;
    mutating.current = true; setMutationBusy(true);
    try {
      source = await materialize(source); target = await materialize(target);
      const desired = { source, target, type, label: label ?? edge.label ?? "",
        source_block: anchors?.source_block ?? (source !== edge.source ? "" : edge.source_block || ""),
        target_block: anchors?.target_block ?? (target !== edge.target ? "" : edge.target_block || "") };
      const fields = relationFields.filter(field => (edge[field] || "") !== desired[field]);
      const patch = Object.fromEntries(fields.map(field => [field, desired[field]]));
      if (!fields.length) return true;
      const saved = await api<CourseLink>("/links/" + encodeURIComponent(edge.id), {
        method: "PATCH", body: JSON.stringify(patch),
      });
      const before = { ...saved, ...Object.fromEntries(fields.map(field => [field, edge[field] || ""])) };
      recordChange(before, saved, "已更新關係", fields);
      publishRelation(edge, saved);
      setSelected([saved]); setEdgeIndex(0);
      return true;
    } catch (cause: any) { setError(cause.message); return false; }
    finally { mutating.current = false; setMutationBusy(false); }
  }
  async function travelHistory(redo = false) {
    const change = (redo ? history.future : history.past).at(-1);
    if (!change || mutating.current) return;
    const from = redo ? change.before : change.after, to = redo ? change.after : change.before;
    mutating.current = true; setMutationBusy(true);
    try {
      let saved: CourseLink | null = null;
      if (!to && from) await api("/links/" + encodeURIComponent(from.id), { method: "DELETE" });
      else if (to) saved = await api<CourseLink>("/links" + (from ? "/" + encodeURIComponent(from.id) : ""), {
        method: from ? "PATCH" : "POST",
        body: JSON.stringify(from ? Object.fromEntries(change.fields.map(field => [field, to[field] || ""])) : to),
      });
      const updated: RelationChange = redo
        ? { ...change, after: saved, before: saved && change.before ? { ...change.before, id: saved.id } : change.before }
        : { ...change, before: saved, after: saved && change.after ? { ...change.after, id: saved.id } : change.after };
      publishRelation(from, saved);
      setSelected(saved ? [saved] : null); setEdgeIndex(0);
      setHistory(old => redo
        ? { past: [...old.past, updated], future: old.future.slice(0, -1) }
        : { past: old.past.slice(0, -1), future: [...old.future, updated] });
      setNotice(redo ? "已重做關係變更" : "已復原關係變更");
    } catch (cause: any) { setError(cause.message); }
    finally { mutating.current = false; setMutationBusy(false); }
  }
  async function createGraphNote() {
    if (!onCreateNote || creatingRef.current) return;
    creatingRef.current = true; setCreating(true); setError("");
    try {
      const sourceId = depth && centerId && (!nodeById.get(centerId)?.virtual || nodeById.get(centerId)?.course?.sourceId)
        ? await materialize(centerId) : undefined;
      await onCreateNote(sourceId ? { sourceId, type: relation } : undefined);
      refresh();
    } catch (cause: any) { setError(cause.message); }
    finally { creatingRef.current = false; setCreating(false); }
  }
  const closeForm = () => {
    setCompose(false); setEditing(null); setComposeSource(undefined);
    setError("");
    composerButton.current?.focus();
  };
  function openEdit(edge: CourseLink) {
    setEditing(edge); setCompose(true); setError("");
    if (filter.current) filter.current.open = false;
  }
  const validConnection = (source?: string | null, target?: string | null) =>
    Boolean(source && target && source !== target
      && groups.some(group => group.id === source && !group.cluster && group.canLink)
      && groups.some(group => group.id === target && !group.cluster && group.canLink));
  const relationTypes = useMemo(
    () => [
      ...new Set([
        ...Object.keys(relationLabels),
        ...graph.edges.map((edge) => edge.type),
      ]),
    ],
    [graph.edges],
  );
  const filterCount =
    Number(!!kind) + Number(!!notebook) + Number(!!tag) + Number(!!relationFilter);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (
        filter.current?.open &&
        !filter.current.contains(event.target as Node)
      )
        filter.current.open = false;
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  const contextAt = (target: EventTarget | null): GraphMenu | null => {
    if (target instanceof Element) {
      if (target.closest(".ks-selected-relation,.ks-graph-neighbors,.react-flow__controls,.react-flow__minimap,.ks-graph-count")) return null;
      const nodeId = target.closest(".react-flow__node")?.getAttribute("data-id");
      if (nodeId) return { kind: "node", id: nodeId };
      const edgeId = target.closest(".react-flow__edge")?.getAttribute("data-id");
      const edge = edges.find(item => item.id === edgeId);
      if (edge) return { kind: "edge", edges: edge.data.relations };
    }
    return { kind: "pane" };
  };
  const contextBindings = (target: EventTarget | null): ReturnType<typeof contextMenu.bind> => {
    const value = contextAt(target);
    return value ? contextMenu.bind(value) : {};
  };
  async function removeRelation(edge: CourseLink) {
    if (mutating.current || !editableRelation(edge)) return;
    mutating.current = true; setMutationBusy(true);
    try {
      await api("/links/" + encodeURIComponent(edge.id), { method: "DELETE" });
      recordChange(edge, null, "已移除關係"); setSelected(null);
      publishRelation(edge, null);
    } catch (cause: any) { setError(cause.message); }
    finally { mutating.current = false; setMutationBusy(false); }
  }
  const activeMenu = contextMenu.target?.value;
  let contextItems: ContextMenuItem[] = [];
  if (activeMenu?.kind === "node") {
    const id = activeMenu.id, group = flowNodes.find(node => node.id === id)?.data, node = nodeById.get(id);
    if (group) {
      contextItems = [{ id: "open", label: group.cluster ? "展開群組" : "開啟筆記", icon: <ArrowUpRight size={15} />,
        onSelect: () => openGroup(id, group.members, group.cluster, group.folderId, group.label) }];
      if (!group.cluster) {
        contextItems.push({ id: "explore", label: "探索關聯", icon: <Focus size={15} />, onSelect: () => explore(id) });
        if (group.canLink) contextItems.push({ id: "link", label: "新增關係", icon: <Link2 size={15} />, onSelect: () => {
          setComposeSource(id); setEditing(null); setCompose(true); setSelected(null); setError("");
        } });
        if (node && (!node.virtual || node.source_url)) contextItems.push({ id: "copy", label: node.virtual ? "複製來源連結" : "複製筆記連結", icon: <Copy size={15} />, onSelect: () => copyText(node.virtual ? node.source_url : new URL("/?note=" + encodeURIComponent(id), location.origin).href) });
      }
    }
  } else if (activeMenu?.kind === "edge") {
    const edge = activeMenu.edges[0];
    contextItems = [{ id: "inspect", label: "查看關係", icon: <Link2 size={15} />, onSelect: () => { setSelected(activeMenu.edges); setEdgeIndex(0); setCompose(false); } },
      { id: "source", label: "開啟來源", onSelect: () => { void openNode(edge.source, edge.source_block); } },
      { id: "target", label: "開啟目標", onSelect: () => { void openNode(edge.target, edge.target_block); } }];
    if (edge.sourceUrl) contextItems.push({ id: "copy-source", label: "複製共同來源", icon: <Copy size={15} />, onSelect: () => copyText(edge.sourceUrl!) });
    if (activeMenu.edges.length === 1 && editableRelation(edge)) contextItems.push(
      { id: "edit", label: "編輯關係", icon: <PencilLine size={15} />, onSelect: () => openEdit(edge) },
      { id: "remove-divider", separator: true },
      { id: "remove", label: "移除關係", icon: <Trash2 size={15} />, danger: true, onSelect: () => removeRelation(edge) });
  } else if (activeMenu) {
    contextItems = [{ id: "fit", label: "縮放至全部", icon: <Focus size={15} />, onSelect: () => { void flow.current?.fitView({ ...fitViewOptions, duration: 0 }); } },
      ...(!embedded ? [{ id: "all", label: "全部筆記", icon: <Layers size={15} />, onSelect: () => { onRangeChange({ depth: 0 }); setClusterPath([]); setQuery(""); resetFilters(); } }] : [])];
    if (onCreateNote) contextItems.push({ id: "create-divider", separator: true }, { id: "create", label: "新增筆記", icon: <Plus size={15} />, onSelect: createGraphNote });
  }

  const rangeControl = (<select
          aria-label="圖譜範圍"
          className="ks-graph-range"
          value={depth}
          onChange={(e) => {
            onRangeChange({ root: +e.target.value ? centerId : undefined, depth: +e.target.value });
            setClusterPath([]);
            setShowNeighbors(!embedded);
            setFocusNode("");
          }}
        >
          {!embedded && <option value={0}>全域圖譜</option>}
          {[1, 2, 3].map((n) => (
            <option key={n} value={n} disabled={!centerId}>
              附近{["", "一", "兩", "三"][n]}層
            </option>
          ))}
        </select>);
  return (
    <section
      className={"graph-view ks-graph" + (embedded ? " ks-graph-embedded" : "")}
      onKeyDown={(event) => {
        const editable = event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable=true],dialog");
        if (!editable && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
          event.preventDefault(); event.stopPropagation(); void travelHistory(event.shiftKey); return;
        }
        if (!editable && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "y") {
          event.preventDefault(); event.stopPropagation(); void travelHistory(true); return;
        }
        if (!editable && (event.key === "Delete" || event.key === "Backspace") && picked && editableRelation(picked)) {
          event.preventDefault(); event.stopPropagation(); void removeRelation(picked); return;
        }
        if (event.key !== "Escape" || event.target instanceof Element && event.target.closest("dialog")) return;
        if (compose) closeForm();
        else if (filter.current?.open) {
          filter.current.open = false;
          filter.current.querySelector("summary")?.focus();
        } else if (selected) setSelected(null);
        else setShowNeighbors(false);
      }}
    >
      {reviewOpen && <GraphReviewDialog onClose={() => setReviewOpen(false)} onChange={() => { refresh(); window.dispatchEvent(new Event("kanso:graph")); }} onOpenNote={onOpenNote} onOpenCourse={onOpenCourse} />}
      {notebookPicker && <NotebookPicker notebooks={notebooks} current={notebook} rootOption="所有筆記本" label="篩選筆記本"
        onSelect={id => { setNotebook(id); setClusterPath([]); }}
        onClose={() => { setNotebookPicker(false); requestAnimationFrame(() => filter.current?.querySelector("summary")?.focus()); }} />}
      {contextMenu.target && <ContextMenu target={contextMenu.target} label={activeMenu?.kind === "node" ? "節點操作" : activeMenu?.kind === "edge" ? "關係操作" : "圖譜操作"} items={contextItems} onClose={contextMenu.close} />}
      <div className="feature-toolbar ks-graph-tools">
        {clusterIds && (
          <button className="ks-graph-all" aria-label="返回上一層圖譜"
            title={clusterPath.length > 1 ? clusterPath[clusterPath.length - 2].label : depth ? "附近筆記" : "全域圖譜"}
            onClick={() => { setFocusNode(""); setClusterPath((path) => path.slice(0, -1)); setSelected(null); }}>
            <ArrowLeft size={14} />
            <span>{clusterPath.length > 1 ? clusterPath[clusterPath.length - 2].label : depth ? "附近筆記" : "全域圖譜"}</span>
          </button>
        )}
        <label className="search-field">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            aria-label="搜尋圖譜"
            placeholder="搜尋標題與正文"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
          />
        </label>
        {!narrow && rangeControl}
        <details
          ref={filter}
          className="ks-graph-filters"
          onToggle={(event) => {
            if (event.currentTarget.open) setCompose(false);
          }}
        >
          <summary title="篩選圖譜" aria-label="篩選圖譜">
            <SlidersHorizontal size={16} />
            {filterCount > 0 && <b>{filterCount}</b>}
          </summary>
          <div className="ks-graph-filter-panel">
            <div className="ks-graph-display-settings">
              {narrow && <label>顯示範圍{rangeControl}</label>}
              <label>拖曳連線
                <select className="ks-graph-drag-type" aria-label="拉線關係類型" title="拉線關係類型"
          value={relation} onChange={event => setRelation(event.target.value)}>
          {relationTypes.map(type => <option key={type} value={type}>連線：{relationLabels[type] || type}</option>)}
        </select>
              </label>
            </div>
            <label>
              文件類型
              <select
                aria-label="文件類型"
                value={kind}
                onChange={(e) => {
                  setKind(e.target.value);
                  setClusterPath([]);
                }}
              >
                <option value="">全部類型</option>
                {(graph.hasCourses || graph.nodes.some((node) => node.course)) && <option value="coursehub">Course Hub 教材</option>}
                {Object.entries(kinds).map(([id, k]) => (
                  <option key={id} value={id}>
                    {k.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              筆記本
              <button type="button" className="ks-graph-picker-trigger" aria-label="筆記本篩選" aria-haspopup="dialog" onClick={() => {
                if (filter.current) filter.current.open = false;
                setNotebookPicker(true);
              }}><span>{notebooks.find(book => book.id === notebook)?.name || "所有筆記本"}</span><ChevronDown size={14} /></button>
            </label>
            <label>
              標籤
              <select
                aria-label="標籤篩選"
                value={tag}
                onChange={(e) => {
                  setTag(e.target.value);
                  setClusterPath([]);
                }}
              >
                <option value="">全部標籤</option>
                {tags.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              關係類型
              <select
                aria-label="關係類型篩選"
                value={relationFilter}
                onChange={(e) => setRelationFilter(e.target.value)}
              >
                <option value="">全部關係</option>
                {relationTypes.map((type) => (
                  <option key={type} value={type}>
                    {relationLabels[type] || type}
                  </option>
                ))}
              </select>
            </label>
            {!!filterCount && (
              <button type="button" onClick={resetFilters}>
                清除篩選
              </button>
            )}
          </div>
        </details>
        <button type="button" className="ks-graph-action ks-graph-review-trigger" title="關聯審閱" aria-label="關聯審閱" aria-haspopup="dialog" onClick={() => setReviewOpen(true)}><ListChecks size={17}/><span>關聯審閱</span></button>
        <div className="ks-graph-compose">
          <button
            type="button"
            className="ks-graph-action"
            title="新增關係"
            aria-label="新增關係"
            aria-expanded={compose}
            ref={composerButton}
            onClick={() => {
              if (filter.current) filter.current.open = false;
              setCompose(!compose); setEditing(null); setComposeSource(centerId); setError("");
              setSelected(null);
            }}
          >
            <Link2 size={17} />
          </button>
          {compose && (
            <GraphLinkForm
              notes={graph.nodes.filter((node) => !node.virtual || node.course?.sourceId)}
              notebooks={notebooks}
              key={editing?.id || composeSource || "new"}
              sourceId={editing?.source || composeSource}
              targetId={editing?.target}
              mode={editing ? "edit" : "create"}
              initialLabel={editing?.label}
              initialAnchors={editing || undefined}
              relation={editing?.type || relation}
              labels={relationLabels}
              error={error}
              onConnect={(source, target, type, label, anchors) => editing
                ? editRelation(editing, source, target, type, label, anchors)
                : applyLink(source, target, type, anchors, label)}
              onClose={closeForm}
            />
          )}
        </div>
        {onCreateNote && (
          <button
            type="button"
            className="ks-graph-action"
            title="新增筆記"
            aria-label="新增筆記"
            disabled={creating}
            onClick={() => void createGraphNote()}
          >
            <Plus size={17} />
          </button>
        )}
      </div>
      {!depth && !picked && !relationFilter && graph.edges.some(edge => edge.type === "contains") && <div className="ks-graph-structure-toggle">
        <button type="button" aria-pressed={showStructure} onClick={() => setShowStructure(value => !value)}>
          <Layers size={14} />目錄連線 <span>{graph.edges.filter(edge => edge.type === "contains").length}</span>
        </button>
      </div>}
      {notice && <div className="ks-suggestion-undo" role="status"><span>{notice}</span>
        <button type="button" aria-label="關閉復原提示" onClick={() => setNotice("")}><X size={13} /></button>
      </div>}
      {layout.error && <div role="alert" className="inline-error"><span>{layout.error}</span>
        <button type="button" onClick={layout.retry}>重試儲存排列</button></div>}
      {loadError && (
        <div role="alert" className="inline-error">
          <span>{loadError}</span><button onClick={refresh}>重試</button>
        </div>
      )}
      {error && !compose && <div role="alert" className="inline-error">{error}</div>}
      <div
        className={
          "graph-stage" + (narrow ? " ks-graph-narrow" : "") + (depth && narrow ? " ks-graph-portrait" : "") +
          (picked || depth && centerId && nodeById.has(centerId) && !compose && showNeighbors ? " ks-graph-inspecting" : "")
        }
        ref={stage}
        tabIndex={0}
        aria-label="圖譜畫布"
        onContextMenu={event => contextBindings(event.target).onContextMenu?.(event)}
        onFocusCapture={event => { const id = (event.target as Element).closest(".react-flow__node")?.getAttribute("data-id"); if (id && pointerType.current === "keyboard") setFocusNode(id); }}
        onBlurCapture={event => { if (!(event.relatedTarget as Element | null)?.closest?.(".react-flow__node")) setFocusNode(""); }}
        onKeyDownCapture={() => { pointerType.current = "keyboard"; suppressClick.current = false; }}
        onKeyDown={event => contextBindings(event.target).onKeyDown?.(event)}
        onPointerDownCapture={event => { pointerType.current = event.pointerType; suppressClick.current = false; }}
        onPointerDown={event => contextBindings(event.target).onPointerDown?.(event)}
        onPointerMove={event => contextBindings(event.target).onPointerMove?.(event)}
        onPointerUp={event => contextBindings(event.target).onPointerUp?.(event)}
        onPointerCancel={event => contextBindings(event.target).onPointerCancel?.(event)}
        onClickCapture={event => {
          if ((event.target as Element).closest(".react-flow__controls button")) viewPosition.current.manual = true;
          if (suppressClick.current) { suppressClick.current = false; event.preventDefault(); event.stopPropagation(); return; }
          contextBindings(event.target).onClickCapture?.(event);
        }}
      >
        <ReactFlow
          ariaLabelConfig={graphAriaLabels}
          key={clusterIds?.[0] || "global"}
          onInit={(instance) => {
            flow.current = instance;
          }}
          onMoveStart={event => {
            if (event) viewPosition.current.manual = true;
          }}
          onViewportChange={viewport => {
            if (viewPosition.current.ready) viewPosition.current.viewport = viewport;
          }}
          onMoveEnd={(_, viewport) => {
            if (!viewPosition.current.ready) return;
            viewPosition.current.viewport = viewport;
            rememberNavigation();
          }}
          nodes={flowNodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitViewOptions={fitViewOptions}
          onPaneClick={() => {
            setFocusNode("");
            setSelected(null);
            if (compose) closeForm();
          }}
          deleteKeyCode={null}
          onNodesChange={(changes) => {
            setFlowNodes(old => changes.applyTo(old));
            // Pointer drags stay in ReactFlow until release. Persist keyboard moves here.
            const settled: Record<string, { x: number; y: number }> = {};
            for (const change of changes.getByType("position"))
              if (change.position && !change.dragging && !draggingNodes.current.has(change.id)) settled[change.id] = change.position;
            if (Object.keys(settled).length) layout.remember(settled);
          }}
          onSelectionDragStart={(_, selected) => {
            draggingNodes.current = new Set(selected.map(node => node.id));
            suppressClick.current = true; setFocusNode("");
          }}
          onSelectionDragStop={(_, selected) => {
            draggingNodes.current.clear();
            layout.remember(Object.fromEntries(selected.map(node => [node.id, node.position])));
            suppressClick.current = true;
          }}
          onNodeMouseEnter={(_, node) => { if (window.matchMedia("(hover: hover)").matches) setFocusNode(node.id); }}
          onNodeMouseLeave={() => setFocusNode("")}
          onNodeDragStart={(_, node, selected) => {
            draggingNodes.current = new Set((selected?.length ? selected : [node]).map(item => item.id));
            suppressClick.current = true; setFocusNode("");
          }}
          onNodeDragStop={(_, node, selected) => {
            const moved = selected?.length ? selected : [node];
            draggingNodes.current.clear();
            layout.remember(Object.fromEntries(moved.map(item => [item.id, item.position])));
            suppressClick.current = true;
          }}
          isValidConnection={connection => validConnection(connection.source, connection.target)}
          onConnectStart={() => { suppressClick.current = true; setError(""); }}
          onConnect={(connection: Connection) => {
            if (connection.source && connection.target) void applyLink(connection.source, connection.target, relation);
          }}
          onConnectEnd={(event, state) => {
            suppressClick.current = true;
            if (state.isValid || !state.fromNode) return;
            const point = "changedTouches" in event ? event.changedTouches[0] : event;
            const target = point && document.elementFromPoint(point.clientX, point.clientY)?.closest(".react-flow__node")?.getAttribute("data-id");
            if (!target) return;
            const source = state.fromHandle?.type === "target" ? target : state.fromNode.id;
            const destination = state.fromHandle?.type === "target" ? state.fromNode.id : target;
            if (validConnection(source, destination)) void applyLink(source, destination, relation);
            else setError(source === destination ? "請連接兩篇不同的筆記" : "請展開群組，再選擇要連接的筆記。");
          }}
          onReconnectStart={() => { suppressClick.current = true; setError(""); }}
          onReconnect={(edge, connection) => {
            const original = edge.data?.relations?.[0];
            if (original && connection.source && connection.target)
              void editRelation(original, connection.source, connection.target, original.type, original.label);
          }}
          onReconnectEnd={() => { suppressClick.current = true; }}
          reconnectRadius={24}
          onNodeClick={(_, n) =>
            openGroup(n.id, n.data.members, n.data.cluster, n.data.folderId, n.data.label)
          }
          onEdgeClick={(_, e) => {
            setSelected(e.data.relations);
            setEdgeIndex(0);
            setCompose(false);
          }}
          fitView={false}
          minZoom={0.01}
          maxZoom={2.5}
          onlyRenderVisibleElements={nodes.length > 80}
        >
          <Background gap={24} size={1} />
          <Controls showInteractive={false} fitViewOptions={fitViewOptions}>
            <ControlButton aria-label="復原" title="復原關係變更 (Ctrl+Z)" disabled={mutationBusy || !history.past.length}
              onClick={() => void travelHistory()}><Undo2 size={16} /></ControlButton>
            <ControlButton aria-label="重做" title="重做關係變更 (Ctrl+Shift+Z)" disabled={mutationBusy || !history.future.length}
              onClick={() => void travelHistory(true)}><Redo2 size={16} /></ControlButton>
            <ControlButton aria-label="重設圖譜排列" title="重設圖譜排列" onClick={() => {
              viewPosition.current.manual = false;
              layout.reset(); setFocusNode(""); setNotice("已恢復自動排列");
              requestAnimationFrame(() => void flow.current?.fitView({ ...fitViewOptions, duration: 0 }));
            }}><RotateCcw size={16} /></ControlButton>
          </Controls>
          {nodes.length > 30 && (
            <MiniMap pannable zoomable nodeColor="#9cb3a4" />
          )}
        </ReactFlow>
        <div className="ks-graph-count" role="status" aria-label="圖譜統計">
          {!loading && !loadError && graph.nodes.length > 0 && <>
            {(graph.visibleCount ?? graph.nodes.length).toLocaleString("zh-TW")} 篇
            <span aria-hidden="true"> · </span>
            {(relationFilter ? graph.relationCounts?.[relationFilter] ?? graph.edges.filter((edge) => edge.type === relationFilter).reduce((sum, edge) => sum + (edge.count || 1), 0) :
              graph.relationCount ?? graph.edges.reduce((sum, edge) => sum + (edge.count || 1), 0)).toLocaleString("zh-TW")} 個連接
          </>}
        </div>
        {loading && <div className="ks-graph-empty" role="status">載入圖譜…</div>}
        {!loading && !loadError && !error && !graph.nodes.length && !(query.trim() || filterCount || clusterPath.length || depth) && <div className="ks-graph-empty">
          <FileText size={24} /><strong>尚無筆記</strong>
          {onCreateNote && <button disabled={creating} onClick={() => void createGraphNote()}>新增筆記</button>}
        </div>}
        {!loading && !loadError && !visible.length && Boolean(query.trim() || filterCount || clusterPath.length || depth) && (
          <div className="ks-graph-empty">
            <Search size={22} />
            <strong>沒有相符的節點</strong>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                resetFilters();
                setClusterPath([]);
                onRangeChange({ depth: 0 });
              }}
            >
              清除搜尋與篩選
            </button>
          </div>
        )}
        {!!depth &&
          centerId &&
          nodeById.has(centerId) &&
          !compose &&
          !picked && (
            <aside className="ks-graph-neighbors" aria-label="相鄰筆記">
              <button
                className="ks-graph-neighbor-heading"
                type="button"
                aria-expanded={showNeighbors}
                onClick={() => setShowNeighbors(!showNeighbors)}
              >
                <ListTree size={16} />
                <strong>{nodeById.get(centerId)?.title}</strong>
                <small>{neighbors.length}</small>
                <ChevronDown size={15} />
              </button>
              {showNeighbors && (
                <div className="ks-neighbor-list">
                  {!neighbors.length && <p>這篇筆記還沒有關聯</p>}
                  {neighbors.slice(0, neighborLimit).map((group) => {
                    const title = nodeById.get(group.id)?.title || group.id;
                    const types = (links: CourseLink[]) =>
                      Array.from(
                        new Set(
                          links.map((e) => e.label || relationLabels[e.type] || e.type),
                        ),
                      ).join("、");
                    const description = [
                      group.outgoing.length
                        ? "連出 · " + types(group.outgoing)
                        : "",
                      group.incoming.length
                        ? "連入 · " + types(group.incoming)
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" ／ ");
                    const Arrow =
                      group.incoming.length && group.outgoing.length
                        ? ArrowLeftRight
                        : group.incoming.length
                          ? ArrowDownLeft
                          : ArrowUpRight;
                    const sourceBlocks = [
                      ...group.incoming.map((e) => e.source_block),
                      ...group.outgoing.map((e) => e.target_block),
                    ].filter(Boolean);
                    return (
                      <div key={group.id} className="ks-neighbor-row">
                        <button
                          type="button"
                          className="ks-neighbor-note"
                          onClick={() =>
                            void openNode(
                              group.id,
                              sourceBlocks.length === 1
                                ? sourceBlocks[0]
                                : undefined,
                            )
                          }
                        >
                          <Arrow size={15} aria-hidden="true" />
                          <span>
                            <strong>{title}</strong>
                            <small>{description}</small>
                          </span>
                        </button>
                        <button type="button" title="查看關係依據" aria-label={"檢視「" + title + "」的關係"}
                          onClick={() => { setSelected([...group.outgoing, ...group.incoming].sort((a,b) => relationScore(b) - relationScore(a))); setEdgeIndex(0); }}>
                          <Link2 size={15} />
                        </button>
                        <button
                          type="button"
                          title="探索關聯"
                          aria-label={"以「" + title + "」為中心"}
                          onClick={() => explore(group.id)}
                        >
                          <Focus size={15} />
                        </button>
                      </div>
                    );
                  })}
                  <GraphRecommendations noteId={centerId} sourceTitle={nodeById.get(centerId)?.title} onConnect={applyLink}
                    onOpen={(node) => {
                      if (node.virtual && node.course?.sourceId) {
                        if (onOpenCourse) void onOpenCourse(node.course.sourceId);
                      } else onOpenNote(node.id);
                    }} />
                  {neighbors.length > neighborLimit && (
                    <button
                      type="button"
                      onClick={() => setNeighborLimit(neighborLimit + 30)}
                    >
                      顯示更多筆記
                    </button>
                  )}
                </div>
              )}
            </aside>
          )}
        {picked && !compose && (
          <div className="graph-relation-popover ks-selected-relation">
            <button
              type="button"
              className="icon-button close"
              aria-label="關閉關係"
              onClick={() => setSelected(null)}
            >
              <X size={16} />
            </button>
            <strong>
              <Link2 size={15} />
              {picked.label || relationLabels[picked.type] || picked.type}
            </strong>
            <RelationEvidence evidence={picked.evidence} sourceLabel={nodeById.get(picked.source)?.title || "來源"} targetLabel={nodeById.get(picked.target)?.title || "目標"} />
            {picked.sourceUrl && <a className="ks-relation-source" href={picked.sourceUrl} target="_blank" rel="noreferrer">
              查看共同來源<ArrowUpRight size={13} aria-hidden="true" />
            </a>}
            {selected!.length > 1 && (
              <select
                aria-label="群組內的關係"
                value={edgeIndex}
                onChange={(e) => setEdgeIndex(Number(e.target.value))}
              >
                {selected!.map((edge, index) => (
                  <option key={edge.id} value={index}>
                    {nodeById.get(edge.source)?.title} →{" "}
                    {nodeById.get(edge.target)?.title}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => void openNode(picked.source, picked.source_block)}
            >
              <small>來源</small>
              <span>{nodeById.get(picked.source)?.title || picked.source}</span>
              <ArrowUpRight size={14} />
            </button>
            <button
              type="button"
              onClick={() => void openNode(picked.target, picked.target_block)}
            >
              <small>目標</small>
              <span>{nodeById.get(picked.target)?.title || picked.target}</span>
              <ArrowUpRight size={14} />
            </button>
            <button type="button" onClick={() => nodeById.get(picked.source)?.cluster ? void openNode(picked.source) : explore(picked.source)}>
              <Focus size={14} />
              {nodeById.get(picked.source)?.cluster ? "開啟群組" : "探索附近筆記"}
            </button>
            {editableRelation(picked) && <button type="button" disabled={mutationBusy} onClick={() => openEdit(picked)}>
              <PencilLine size={14} />編輯關係
            </button>}
            {editableRelation(picked) && <button
              type="button"
              disabled={mutationBusy}
              className="danger-text"
              onClick={() => void removeRelation(picked)}
            >
              移除關係
            </button>}
          </div>
        )}
      </div>
    </section>
  );
}
