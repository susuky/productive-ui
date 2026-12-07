import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Folder, FolderOpen, FileText, Table2, MoreHorizontal, Plus, Pencil, GripVertical, Pin, X } from "lucide-react";
import { ContextMenu, useContextMenu, type ContextMenuPoint } from "./ContextMenu";
import type { Notebook, NoteKind } from "../lib/api";
import { kindIcons } from "../lib/workspaceNotes";
import NoteIcon from "./NoteIcon";
import "./workspace-tree.css";

type PageLink = NonNullable<Notebook["page"]>;
export type TreeMove = { itemId: string; targetId: string; placement: "before" | "after" | "inside" };
export type TreeShortcut = { id: string; viewId: string; title: string; sourceTitle?: string; notebookId?: string };
type TreeProps = {
  notebooks: Notebook[]; selectedBook: string; activePage: string; collapsed: Set<string>;
  onToggle: (id: string) => void; onNotebook: (book: Notebook) => void;
  onPage: (page: PageLink, book: Notebook) => void;
  onPageIntent?: (id:string) => void;
  onPageMenu: (page: PageLink, book: Notebook, point: ContextMenuPoint) => void;
  onCreatePage: (page: PageLink) => void;
  onCreateChild: (book: Notebook) => void; onCreate: () => void; onRename: (book: Notebook) => void;
  dropTarget: string; onDragTarget: (id: string) => void; onMove: (id: string, notebookId: string) => void;
  order?: Record<string, string[]>; onReorder: (move: TreeMove) => Promise<void>;
  shortcuts?: TreeShortcut[];
  onAddShortcut: () => void;
  onPageIcon: (page: PageLink, book?: Notebook) => void;
  onBookIcon: (book: Notebook) => void;
  onShortcutIcon: (item: TreeShortcut) => void;
  onRenameShortcut: (item: TreeShortcut) => void;
  onMoveShortcut: (item: TreeShortcut, direction: number) => void;
  onReorderShortcut: (item: TreeShortcut, target: TreeShortcut, placement: "before" | "after") => Promise<void>;
  shortcutPages?: Map<string, PageLink>;
  onShortcut: (item: TreeShortcut) => void; onRemoveShortcut: (item: TreeShortcut) => void;
};
type Entry = { book?: Notebook; parent: Notebook; page?: PageLink; key: string };
const keyOf = (book?: Notebook, page?: PageLink) => page ? "note:" + page.id : "book:" + book!.id;
const shortcutKey = (item: TreeShortcut) => "shortcut:" + item.id + ":" + item.viewId;

export function WorkspaceTree({ notebooks, selectedBook, activePage, collapsed, onToggle, onNotebook, onPage, onPageIntent, onPageMenu, onCreatePage, onCreateChild, onCreate, onRename, dropTarget, onDragTarget, onMove, order = {}, onReorder, shortcuts = [], onAddShortcut, onPageIcon, onBookIcon, onShortcutIcon, onRenameShortcut, onMoveShortcut, onReorderShortcut, shortcutPages, onShortcut, onRemoveShortcut }: TreeProps) {
  const context = useContextMenu<{ book?: Notebook; parent: Notebook; page?: PageLink }>((value, point) => {
    if (value.page) { onPageMenu(value.page, value.book || value.parent, point); return true; }
  });
  const shortcutMenu = useContextMenu<TreeShortcut>();
  const [drop, setDrop] = useState<TreeMove | null>(null), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const [focusedKey, setFocusedKey] = useState(""), [draggingKey, setDraggingKey] = useState("");
  const [viewport, setViewport] = useState({ top: 0, height: 600, width: 0, left: 0 });
  const [sizes, setSizes] = useState({ row: 44, heading: 48 });
  const [rowSizes, setRowSizes] = useState<Record<string, number>>({});
  const tree = useRef<HTMLDivElement>(null), windowHost = useRef<HTMLDivElement>(null), scroller = useRef<HTMLElement | null>(null);
  const rowElements = useRef(new Map<string, HTMLDivElement>()), nextFocus = useRef("");
  const dragged = useRef(""), dragFrame = useRef(0), dragY = useRef(0);
  const { folders, byPage, byBook } = useMemo(() => {
    const folders = new Map<string | null, Notebook[]>(), byPage = new Map<string, Notebook>();
    for (const book of notebooks) {
      if (!book.page && book.id.startsWith("notion-folder-")) continue;
      const key = book.parent_id || null, siblings = folders.get(key) || [];
      siblings.push(book); folders.set(key, siblings);
      if (book.page) byPage.set(book.page.id, book);
    }
    for (const list of folders.values()) list.sort((a, b) => a.position - b.position);
    return { folders, byPage, byBook: new Map(notebooks.map(book => [book.id, book])) };
  }, [notebooks]);

  type EntryLine = { kind: "entry"; key: string; entry: Entry; depth: number; peers: Entry[]; peerIndex: number; parentKey?: string; expandable: boolean };
  type Line = EntryLine | { kind: "heading"; key: string; book?: Notebook; heading: "source" | "books" | "shortcuts" } |
    { kind: "shortcut"; key: string; shortcut: TreeShortcut };
  const model = useMemo(() => {
    const lines: Line[] = [], entriesByBook = new Map<string, Entry[]>(), entryIndexes: number[] = [], entryPosition = new Map<string, number>();
    const byKey = new Map<string, number>();
    let maxDepth = 0;
    const sort = (entries: Entry[], parentId: string) => {
      const rank = new Map((order[parentId] || []).map((key, index) => [key, index]));
      return entries.sort((a, b) => (rank.get(a.key) ?? Infinity) - (rank.get(b.key) ?? Infinity));
    };
    function entries(book: Notebook) {
      if (entriesByBook.has(book.id)) return entriesByBook.get(book.id)!;
      const pages = book.rootPages || book.childPages, foldersHere = folders.get(book.id) || [];
      const result = sort(pages ? [
        ...pages.map(page => ({ book: byPage.get(page.id), parent: book, page, key: keyOf(undefined, page) })),
        ...foldersHere.filter(child => !child.page).map(child => ({ book: child, parent: book, key: keyOf(child) })),
      ] : foldersHere.map(child => ({ book: child, parent: book, page: child.page, key: keyOf(child, child.page) })), book.id);
      entriesByBook.set(book.id, result);
      return result;
    }
    function append(peers: Entry[], depth: number, parentKey?: string) {
      const pending = peers.map((entry, peerIndex) => ({ entry, peers, peerIndex, depth, parentKey })).reverse();
      while (pending.length) {
        const current = pending.pop()!, children = current.entry.book ? entries(current.entry.book) : [];
        const line: EntryLine = { ...current, kind: "entry", key: current.entry.key, expandable: children.length > 0 };
        entryPosition.set(line.key, entryIndexes.length); entryIndexes.push(lines.length);
        lines.push(line); maxDepth = Math.max(maxDepth, line.depth);
        if (line.entry.book && children.length && !collapsed.has(line.entry.book.id)) {
          for (let index = children.length - 1; index >= 0; index--)
            pending.push({ entry: children[index], peers: children, peerIndex: index, depth: line.depth + 1, parentKey: line.key });
        }
      }
    }
    if (shortcuts.length) lines.push({ kind: "heading", key: "heading:shortcuts", heading: "shortcuts" });
    for (const shortcut of shortcuts) lines.push({ kind: "shortcut", key: shortcutKey(shortcut), shortcut });
    const roots = folders.get(null) || [];
    for (const book of roots.filter(book => book.notionRoot || (book.id === "inbox" && entries(book).length > 0))) {
      lines.push({ kind: "heading", key: "heading:" + book.id, heading: "source", book });
      if (!collapsed.has(book.id)) append(entries(book), 0);
    }
    lines.push({ kind: "heading", key: "heading:books", heading: "books" });
    append(sort(roots.filter(book => !book.notionRoot && book.id !== "inbox")
      .map(book => ({ book, parent: book, page: book.page, key: keyOf(book, book.page) })), "root"), 0);
    const sections: { heading: Extract<Line, { kind: "heading" }>; headingIndex: number; indexes: number[] }[] = [];
    lines.forEach((line, index) => {
      byKey.set(line.key, index);
      if (line.kind === "heading") sections.push({ heading: line, headingIndex: index, indexes: [] });
      else sections.at(-1)!.indexes.push(index);
    });
    return { lines, byKey, entryIndexes, entryPosition, maxDepth, sections };
  }, [folders, byPage, collapsed, order, shortcuts]);
  const layout = useMemo(() => {
    const offsets = [0];
    for (const line of model.lines) offsets.push(offsets.at(-1)! + (line.kind === "heading" ? sizes.heading : rowSizes[line.key] || sizes.row));
    return { offsets, total: offsets.at(-1)! };
  }, [model, sizes, rowSizes]);
  function indexAt(offset: number, offsets = layout.offsets) {
    let low = 0, high = Math.max(0, offsets.length - 2);
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (offsets[middle] <= offset) low = middle; else high = middle - 1;
    }
    return low;
  }
  const first = Math.max(0, indexAt(viewport.top) - 8);
  const last = Math.min(model.lines.length, indexAt(viewport.top + viewport.height) + 9);
  const visibleEntry = model.lines.slice(indexAt(viewport.top), last).find(line => line.kind === "entry");
  const tabKey = model.byKey.has(focusedKey) ? focusedKey : (model.byKey.has("note:" + activePage) ? "note:" + activePage :
    visibleEntry?.key || model.lines[model.entryIndexes[0]]?.key);
  const indexes = new Set(Array.from({ length: Math.max(0, last - first) }, (_, index) => first + index));
  const menu = context.target?.value;
  for (const key of [tabKey, draggingKey, menu ? keyOf(menu.book, menu.page) : ""]) {
    const index = key ? model.byKey.get(key) : undefined;
    if (index !== undefined) indexes.add(index);
  }
  const viewportRef = useRef(viewport); viewportRef.current = viewport;

  function measureViewport() {
    const host = scroller.current, list = windowHost.current;
    if (!host || !list) return;
    const top = host.getBoundingClientRect().top + host.clientTop - list.getBoundingClientRect().top;
    const next = { top, height: host.clientHeight, width: list.clientWidth, left: list.scrollLeft };
    viewportRef.current = next;
    setViewport(previous => previous.top === next.top && previous.height === next.height && previous.width === next.width && previous.left === next.left ? previous : next);
  }
  useLayoutEffect(() => {
    const element = tree.current, list = windowHost.current;
    if (!element || !list) return;
    const host = element.closest<HTMLElement>(".sidebar-scroll") || element.closest<HTMLElement>(".sidebar");
    if (!host) return;
    scroller.current = host;
    const measure = () => {
      const label = element.querySelector(".notebook-name"), section = element.querySelector(".section-label");
      const row = Math.max(44, (label ? parseFloat(getComputedStyle(label).lineHeight) : 19) + 16);
      const heading = Math.max(44, (section ? parseFloat(getComputedStyle(section).lineHeight) : 20) + 20);
      setSizes(previous => previous.row === row && previous.heading === heading ? previous : { row, heading });
      measureViewport();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(host); observer.observe(element);
    element.querySelectorAll(".notebook-name > span, .section-label").forEach(label => observer.observe(label));
    host.addEventListener("scroll", measureViewport, { passive: true });
    list.addEventListener("scroll", measureViewport, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => { observer.disconnect(); host.removeEventListener("scroll", measureViewport); list.removeEventListener("scroll", measureViewport); window.removeEventListener("resize", measure); scroller.current = null; };
  }, [model]);
  useLayoutEffect(() => {
    const rows = tree.current?.querySelectorAll<HTMLElement>(".tree-virtual-row");
    if (!rows) return;
    const measure = () => {
      const measured: Record<string, number> = {};
      rows.forEach(row => {
        const key = row.dataset.treeId || row.dataset.shortcutKey;
        if (key) measured[key] = Math.ceil(row.getBoundingClientRect().height);
      });
      setRowSizes(previous => Object.entries(measured).every(([key, value]) => previous[key] === value)
        ? previous : { ...previous, ...measured });
    };
    const observer = new ResizeObserver(measure);
    rows.forEach(row => observer.observe(row));
    measure();
    return () => observer.disconnect();
  }, [model, first, last, viewport.width]);
  const previousLayout = useRef<{ model: typeof model; offsets: number[]; activePage: string } | undefined>(undefined);
  useLayoutEffect(() => {
    const previous = previousLayout.current;
    if (previous && (previous.model !== model || previous.offsets !== layout.offsets) && previous.activePage === activePage && scroller.current && !nextFocus.current) {
      const oldIndex = indexAt(viewportRef.current.top, previous.offsets), key = previous.model.lines[oldIndex]?.key;
      const nextIndex = key ? model.byKey.get(key) : undefined;
      if (nextIndex !== undefined) scroller.current.scrollTop += layout.offsets[nextIndex] - previous.offsets[oldIndex];
    }
    previousLayout.current = { model, offsets: layout.offsets, activePage };
    measureViewport();
  }, [model, layout, activePage]);
  function reveal(key: string) {
    const host = scroller.current, list = windowHost.current, index = model.byKey.get(key);
    if (!host || !list || index === undefined || !host.clientHeight) return false;
    const listTop = host.scrollTop + list.getBoundingClientRect().top - host.getBoundingClientRect().top - host.clientTop;
    const top = listTop + layout.offsets[index], bottom = listTop + layout.offsets[index + 1];
    if (top < host.scrollTop) host.scrollTop = top;
    else if (bottom > host.scrollTop + host.clientHeight) host.scrollTop = bottom - host.clientHeight;
    const line = model.lines[index];
    list.scrollLeft = line.kind === "entry" ? Math.max(0, 172 + line.depth * 13 - list.clientWidth) : 0;
    measureViewport();
    return true;
  }
  const revealedSelection = useRef("");
  useLayoutEffect(() => {
    const selection = activePage + ":" + selectedBook;
    if (revealedSelection.current === selection) return;
    if (!activePage || !selectedBook) { revealedSelection.current = selection; return; }
    const book = byBook.get(selectedBook);
    const key = book?.page ? keyOf(book, book.page) : "book:" + selectedBook;
    const ancestors: Notebook[] = [];
    let parent = book?.parent_id ? byBook.get(book.parent_id) : undefined;
    while (parent) { ancestors.unshift(parent); parent = parent.parent_id ? byBook.get(parent.parent_id) : undefined; }
    const closedParent = ancestors.find(ancestor => collapsed.has(ancestor.id));
    if (closedParent) { onToggle(closedParent.id); return; }
    // Let virtual rows measure before completing this one-time reveal.
    // Later edits and deliberate rail scrolling keep their position.
    let settle = 0;
    const frame = requestAnimationFrame(() => {
      if (!reveal(key)) return;
      settle = requestAnimationFrame(() => {
        if (reveal(key)) revealedSelection.current = selection;
      });
    });
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(settle); };
  }, [activePage, selectedBook, model, layout, viewport.height, viewport.width]);
  function focusRow(key: string | undefined) {
    if (!key) return;
    nextFocus.current = key; setFocusedKey(key); reveal(key);
    const button = rowElements.current.get(key)?.querySelector<HTMLButtonElement>(":scope > .notebook-name");
    if (button) { button.focus({ preventScroll: true }); nextFocus.current = ""; }
  }
  useLayoutEffect(() => {
    const key = nextFocus.current;
    if (!key) return;
    const button = rowElements.current.get(key)?.querySelector<HTMLButtonElement>(":scope > .notebook-name");
    if (!button) return;
    button.focus({ preventScroll: true });
    nextFocus.current = "";
  }, [focusedKey, first, last, model]);
  function accepts(value: TreeMove) {
    if (!value.itemId || value.itemId === value.targetId) return false;
    const source = value.itemId.startsWith("note:") ? byPage.get(value.itemId.slice(5)) : byBook.get(value.itemId.slice(5));
    const target = value.targetId.startsWith("note:") ? byPage.get(value.targetId.slice(5)) : byBook.get(value.targetId.slice(5));
    let parent = value.placement === "inside" ? target : target?.parent_id ? byBook.get(target.parent_id) : undefined;
    if (value.itemId.startsWith("note:") && !parent && value.placement !== "inside") return false;
    if (value.itemId.startsWith("book:") && (parent?.virtualPage || (!target && value.targetId.startsWith("note:")))) return false;
    while (parent) {
      if (source && parent.id === source.id) return false;
      parent = parent.parent_id ? byBook.get(parent.parent_id) : undefined;
    }
    return true;
  }
  function navigateTree(event: React.KeyboardEvent<HTMLDivElement>, line: EntryLine) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        !["ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation();
    const book = line.entry.book, at = model.entryPosition.get(line.key)!;
    if (event.key === "ArrowRight") {
      if (book && line.expandable) {
        if (collapsed.has(book.id)) onToggle(book.id);
        else focusRow(model.lines[model.entryIndexes[at + 1]]?.key);
      }
    } else if (event.key === "ArrowLeft") {
      if (book && line.expandable && !collapsed.has(book.id)) onToggle(book.id);
      else focusRow(line.parentKey);
    } else {
      const next = event.key === "Home" ? 0 : event.key === "End" ? model.entryIndexes.length - 1 :
        Math.max(0, Math.min(model.entryIndexes.length - 1, at + (event.key === "ArrowDown" ? 1 : -1)));
      focusRow(model.lines[model.entryIndexes[next]]?.key);
    }
  }
  function stopDragScroll() { cancelAnimationFrame(dragFrame.current); dragFrame.current = 0; }
  function scrollWhileDragging(y: number) {
    dragY.current = y;
    if (dragFrame.current) return;
    const tick = () => {
      const host = scroller.current;
      if (!host) { dragFrame.current = 0; return; }
      const box = host.getBoundingClientRect(), y = dragY.current;
      const delta = y < box.top + 42 ? -Math.min(18, (box.top + 42 - y) / 2) :
        y > box.bottom - 42 ? Math.min(18, (y - box.bottom + 42) / 2) : 0;
      if (delta) host.scrollTop += delta;
      dragFrame.current = requestAnimationFrame(tick);
    };
    dragFrame.current = requestAnimationFrame(tick);
  }
  useEffect(() => () => stopDragScroll(), []);
  async function move(value: TreeMove) {
    stopDragScroll(); setDrop(null); dragged.current = ""; setDraggingKey("");
    if (busy || !accepts(value)) return;
    setBusy(true); setError("");
    try {
      await onReorder(value);
    }
    catch (reason) { setError((reason as Error).message || "移動失敗，請再試一次"); }
    finally { setBusy(false); }
  }
  function placement(element: HTMLElement, y: number): TreeMove["placement"] {
    const rect = element.getBoundingClientRect(), ratio = (y - rect.top) / rect.height;
    return ratio < .28 ? "before" : ratio > .72 ? "after" : "inside";
  }
  function touchDrag(event: React.PointerEvent<HTMLButtonElement>, id: string) {
    if (event.pointerType === "mouse" || busy) return;
    event.preventDefault(); event.stopPropagation();
    const button = event.currentTarget;
    button.setPointerCapture(event.pointerId); dragged.current = id; setDraggingKey(id);
    let pending: TreeMove | null = null;
    const update = (pointer: PointerEvent) => {
      scrollWhileDragging(pointer.clientY);
      const target = document.elementFromPoint(pointer.clientX, pointer.clientY)?.closest<HTMLElement>("[data-tree-id]");
      if (!target || !tree.current?.contains(target) || target.dataset.treeId === id) { pending = null; setDrop(null); return; }
      pending = { itemId: id, targetId: target.dataset.treeId!, placement: placement(target, pointer.clientY) };
      if (!accepts(pending)) pending = null;
      setDrop(pending);
    };
    const end = (pointer?: PointerEvent) => { if (pointer) update(pointer); button.removeEventListener("pointermove", update); button.removeEventListener("pointerup", end); button.removeEventListener("pointercancel", cancel); stopDragScroll(); if (pending) void move(pending); else { dragged.current = ""; setDraggingKey(""); setDrop(null); } };
    const cancel = () => { pending = null; end(); };
    button.addEventListener("pointermove", update); button.addEventListener("pointerup", end); button.addEventListener("pointercancel", cancel);
  }
  async function reorderShortcut(itemKey: string, targetKey: string, placement: "before" | "after") {
    stopDragScroll(); dragged.current = ""; setDraggingKey(""); setDrop(null);
    if (busy || itemKey === targetKey) return;
    const item = shortcuts.find(value => shortcutKey(value) === itemKey);
    const target = shortcuts.find(value => shortcutKey(value) === targetKey);
    if (!item || !target) return;
    setBusy(true); setError("");
    try { await onReorderShortcut(item, target, placement); }
    catch (reason) { setError((reason as Error).message || "移動失敗，請再試一次"); }
    finally { setBusy(false); }
  }
  function shortcutPlacement(element: HTMLElement, y: number): "before" | "after" {
    const rect = element.getBoundingClientRect();
    return y < rect.top + rect.height / 2 ? "before" : "after";
  }
  function touchShortcutDrag(event: React.PointerEvent<HTMLButtonElement>, key: string) {
    if (event.pointerType === "mouse" || busy) return;
    event.preventDefault(); event.stopPropagation(); shortcutMenu.close();
    const button = event.currentTarget;
    button.setPointerCapture(event.pointerId); dragged.current = key; setDraggingKey(key);
    let pending: { targetKey: string; placement: "before" | "after" } | null = null;
    const update = (pointer: PointerEvent) => {
      scrollWhileDragging(pointer.clientY);
      const target = document.elementFromPoint(pointer.clientX, pointer.clientY)?.closest<HTMLElement>("[data-shortcut-key]");
      if (!target || !tree.current?.contains(target) || target.dataset.shortcutKey === key) { pending = null; setDrop(null); return; }
      pending = { targetKey: target.dataset.shortcutKey!, placement: shortcutPlacement(target, pointer.clientY) };
      setDrop({ itemId: key, targetId: pending.targetKey, placement: pending.placement });
    };
    const end = (pointer?: PointerEvent) => {
      if (pointer) update(pointer);
      button.removeEventListener("pointermove", update); button.removeEventListener("pointerup", end); button.removeEventListener("pointercancel", cancel);
      stopDragScroll();
      if (pending) void reorderShortcut(key, pending.targetKey, pending.placement);
      else { dragged.current = ""; setDraggingKey(""); setDrop(null); }
    };
    const cancel = () => { pending = null; end(); };
    button.addEventListener("pointermove", update); button.addEventListener("pointerup", end); button.addEventListener("pointercancel", cancel);
  }
  function row(line: EntryLine, top: number) {
    const { entry, depth, peers, peerIndex } = line, { book, parent, page, key } = entry;
    const contextBindings = context.bind({ book, parent, page });
    const id = book?.id || page!.id, name = page?.title || book?.name || "未命名", canExpand = line.expandable;
    const isScope = !page && selectedBook === id;
    const isActive = page ? activePage === page.id : isScope && !activePage, icon = page?.icon || book?.icon;
    const currentDrop = drop?.targetId === key ? drop.placement : "", tabIndex = tabKey === key ? 0 : -1;
    return <div key={key} ref={element => { if (element) rowElements.current.set(key, element); else rowElements.current.delete(key); }}
      className={"tree-virtual-row notebook-row" + (isActive ? " active" : "") + (isScope && activePage ? " current-folder" : "") + (dropTarget === id ? " drop-target" : "") + (currentDrop ? " tree-drop-" + currentDrop : "")}
      role="treeitem" aria-level={depth + 1} aria-posinset={peerIndex + 1} aria-setsize={peers.length} aria-expanded={canExpand ? !collapsed.has(id) : undefined}
      data-tree-id={key} style={{ top, paddingInlineStart: 3 + depth * 13, inlineSize: Math.max(viewport.width, 172 + depth * 13) }} {...contextBindings}
      onFocus={() => setFocusedKey(key)}
      onContextMenu={event => { setFocusedKey(key); contextBindings.onContextMenu?.(event); }}
      draggable={!busy} onDragStart={event => { dragged.current = key; setDraggingKey(key); event.dataTransfer.setData("kanso/tree", key); event.dataTransfer.effectAllowed = "move"; }}
      onDragEnd={() => { stopDragScroll(); dragged.current = ""; setDraggingKey(""); setDrop(null); onDragTarget(""); }}
      onDragOver={event => {
        if (event.dataTransfer.types.includes("kanso/tree")) {
          event.preventDefault(); event.stopPropagation(); scrollWhileDragging(event.clientY);
          const next = { itemId: dragged.current, targetId: key, placement: placement(event.currentTarget, event.clientY) };
          event.dataTransfer.dropEffect = accepts(next) ? "move" : "none";
          setDrop(accepts(next) ? next : null); return;
        }
        if ((book || page) && event.dataTransfer.types.includes("kanso/note")) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; scrollWhileDragging(event.clientY); onDragTarget(id); }
      }}
      onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) { onDragTarget(""); setDrop(null); } }}
      onDrop={event => {
        stopDragScroll();
        const source = event.dataTransfer.getData("kanso/tree");
        if (source) { event.preventDefault(); event.stopPropagation(); void move({ itemId: source, targetId: key, placement: placement(event.currentTarget, event.clientY) }); return; }
        const note = event.dataTransfer.getData("kanso/note");
        if (note && (book || page)) {
          event.preventDefault(); event.stopPropagation(); onDragTarget("");
          onMove(note, page ? "page-folder-" + page.id : book!.id);
        }
      }}
      onKeyDown={event => {
        contextBindings.onKeyDown?.(event);
        if (event.defaultPrevented) return;
        navigateTree(event, line);
        if (event.defaultPrevented) return;
        if (!event.altKey || !["ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(event.key)) return;
        event.preventDefault(); event.stopPropagation();
        const other = peers[peerIndex + (event.key === "ArrowDown" ? 1 : -1)];
        if (event.key === "ArrowLeft") {
          const parentBook = byPage.get(parent.page?.id || "") || byBook.get(parent.id);
          if (parentBook && parentBook.parent_id) void move({ itemId: key, targetId: keyOf(parentBook, parentBook.page), placement: "after" });
        } else if (other) void move({ itemId: key, targetId: other.key, placement: event.key === "ArrowUp" ? "before" : event.key === "ArrowDown" ? "after" : "inside" });
      }}>
      <button type="button" className="tree-drag-handle" aria-label={"拖曳排序 " + name} title="拖曳排序；Alt＋方向鍵移動" onPointerDown={event => touchDrag(event, key)} tabIndex={-1}><GripVertical size={12}/></button>
      {canExpand ? <button type="button" className="tree-toggle" tabIndex={tabIndex} aria-expanded={!collapsed.has(id)} aria-label={(collapsed.has(id) ? "展開 " : "收合 ") + name} onClick={() => onToggle(id)}>{collapsed.has(id) ? <ChevronRight size={13}/> : <ChevronDown size={13}/>}</button> : <span className="tree-leaf-spacer"/>}
      <button type="button" className="tree-page-icon tree-icon-edit" title="更換圖示" aria-label={"更換圖示 " + name} tabIndex={tabIndex} onClick={event => {event.stopPropagation(); if (page) onPageIcon(page,book||parent); else if(book) onBookIcon(book);}}>
        <NoteIcon icon={icon} fallback={page ? (()=>{const Icon=kindIcons[page.kind]||FileText;return <Icon size={15}/>})() : <Folder size={15}/>}/>
      </button>
      <button type="button" className="notebook-name" tabIndex={tabIndex} title={name} aria-current={isActive ? "page" : undefined} onPointerEnter={() => { if (page) onPageIntent?.(page.id); else if (book?.page) onPageIntent?.(book.page.id); }} onClick={() => page ? onPage(page, book || parent) : book && onNotebook(book)}>
        <span>{name}</span>
      </button>
      {page && <button type="button" tabIndex={tabIndex} className="notebook-more tree-add-page icon-button" aria-label={"新增子頁面 " + name} title="新增子頁面" onClick={() => onCreatePage(page)}><Plus size={15}/></button>}
      <button type="button" tabIndex={tabIndex} className="notebook-more icon-button" aria-label={"更多操作 " + name} aria-haspopup="menu" onClick={event => { const box = event.currentTarget.getBoundingClientRect(); context.open({ book, parent, page }, { x: box.left, y: box.bottom, trigger: event.currentTarget }); }}><MoreHorizontal size={15}/></button>
    </div>;
  }
  function renderLine(line: Line, index: number) {
    const top = layout.offsets[index];
    if (line.kind === "entry") return row(line, top);
    if (line.kind === "shortcut") {
      const item = line.shortcut, page = shortcutPages?.get(item.id) || byPage.get(item.id)?.page;
      const book = item.notebookId ? byBook.get(item.notebookId) : undefined;
      const Icon = book ? Folder : item.viewId ? Table2 : kindIcons[page?.kind || "document"] || FileText;
      const bindings = shortcutMenu.bind(item), position = shortcuts.indexOf(item);
      const currentDrop = drop?.targetId === line.key ? drop.placement : "";
      return <div key={line.key} className={"tree-virtual-row notebook-row tree-shortcut"+(activePage===item.id&&!item.notebookId?" active":"")+(currentDrop?" tree-drop-"+currentDrop:"")+(draggingKey===line.key?" tree-dragging":"")}
        role="treeitem" aria-level={1} aria-posinset={position+1} aria-setsize={shortcuts.length}
        data-shortcut-key={line.key} style={{ top, insetInlineStart: viewport.left, inlineSize: viewport.width || "100%" }} {...bindings}
        draggable={!busy}
        onDragStart={event=>{event.stopPropagation();shortcutMenu.close();dragged.current=line.key;setDraggingKey(line.key);event.dataTransfer.setData("kanso/shortcut",line.key);event.dataTransfer.effectAllowed="move";}}
        onDragEnd={()=>{stopDragScroll();dragged.current="";setDraggingKey("");setDrop(null);}}
        onDragOver={event=>{
          if(!event.dataTransfer.types.includes("kanso/shortcut"))return;
          event.preventDefault();event.stopPropagation();scrollWhileDragging(event.clientY);
          event.dataTransfer.dropEffect=dragged.current===line.key?"none":"move";
          setDrop(dragged.current===line.key?null:{itemId:dragged.current,targetId:line.key,placement:shortcutPlacement(event.currentTarget,event.clientY)});
        }}
        onDragLeave={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setDrop(null);}}
        onDrop={event=>{
          const source=event.dataTransfer.getData("kanso/shortcut");
          if(!source)return;
          event.preventDefault();event.stopPropagation();
          void reorderShortcut(source,line.key,shortcutPlacement(event.currentTarget,event.clientY));
        }}
        onKeyDown={event=>{
          bindings.onKeyDown?.(event);
          if(event.defaultPrevented||!event.altKey||!["ArrowUp","ArrowDown"].includes(event.key))return;
          event.preventDefault();event.stopPropagation();
          const target=shortcuts[position+(event.key==="ArrowDown"?1:-1)];
          if(target)void reorderShortcut(line.key,shortcutKey(target),event.key==="ArrowDown"?"after":"before");
        }}>
        <button type="button" className="tree-drag-handle" aria-label={"拖曳排序捷徑 "+item.title} title="拖曳排序；Alt＋方向鍵移動" tabIndex={-1} onPointerDown={event=>touchShortcutDrag(event,line.key)}><GripVertical size={12}/></button>
        <button type="button" className="tree-page-icon tree-icon-edit" title="更換圖示" aria-label={"更換圖示 " + item.title} onClick={()=>onShortcutIcon(item)}><NoteIcon icon={book?.icon||page?.icon} fallback={<Icon size={15}/>}/></button>
        <button className="notebook-name" title={[item.sourceTitle, item.title].filter(Boolean).join(" · ")} onPointerEnter={()=>{if(!item.notebookId)onPageIntent?.(item.id);}} onFocus={()=>{if(!item.notebookId)onPageIntent?.(item.id);}} onClick={() => onShortcut(item)}><span>{item.title}</span></button>
        <button className="icon-button notebook-more" aria-label={"捷徑操作 " + item.title} title="捷徑操作" aria-haspopup="menu" onClick={event=>{const box=event.currentTarget.getBoundingClientRect();shortcutMenu.open(item,{x:box.left,y:box.bottom,trigger:event.currentTarget});}}><MoreHorizontal size={15}/></button>
      </div>;
    }
    const book = line.book;
    return <div key={line.key} className="tree-virtual-heading notebook-section" style={{ top, insetInlineStart: viewport.left, inlineSize: viewport.width || "100%" }}>
      {book ? <div className="section-label source-section" {...context.bind({ book, parent: book })}>
        <button className="section-name" title={book.name} onClick={() => onNotebook(book)} aria-current={selectedBook === book.id ? "page" : undefined}>{book.name}</button>
        <button className="icon-button section-toggle" aria-expanded={!collapsed.has(book.id)} aria-label={(collapsed.has(book.id) ? "展開 " : "收合 ") + book.name} onClick={() => onToggle(book.id)}>{collapsed.has(book.id) ? <ChevronRight size={14}/> : <ChevronDown size={14}/>}</button>
      </div> : <div className="section-label"><span>{line.heading === "shortcuts" ? "捷徑" : "筆記本"}</span>{line.heading === "books" && !shortcuts.length && <button className="icon-button section-add" aria-label="新增捷徑" title="新增捷徑" onClick={onAddShortcut}><Pin size={14}/></button>}<button className="icon-button section-add" aria-label={line.heading === "shortcuts" ? "新增捷徑" : "新增筆記本"} title={line.heading === "shortcuts" ? "新增捷徑" : "新增筆記本"} onClick={line.heading === "shortcuts" ? onAddShortcut : onCreate}><Plus size={15}/></button></div>}
    </div>;
  }
  return <div ref={tree} className="workspace-tree" aria-busy={busy} onDragLeave={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) stopDragScroll();
  }}>
    {error && <div className="inline-error" role="alert">{error}</div>}
    <div ref={windowHost} className="tree-window" role="group" aria-label="頁面與筆記本">
      <div className="tree-window-content" style={{ height: layout.total, minWidth: 172 + model.maxDepth * 13, ["--tree-row-height" as string]: sizes.row + "px", ["--tree-heading-height" as string]: sizes.heading + "px" }}>
        {model.sections.map(section => {
          const rows = section.indexes.filter(index => indexes.has(index));
          const headingVisible = indexes.has(section.headingIndex);
          if (!headingVisible && !rows.length) return null;
          // Section tools stay outside the tree; virtual rows keep their original offsets and keyboard handlers.
          return <div key={section.heading.key}>
            {headingVisible && renderLine(section.heading, section.headingIndex)}
            {!!rows.length && <div role="tree" aria-label={section.heading.book?.name || (section.heading.heading === "shortcuts" ? "捷徑" : "筆記本")}>
              {rows.map(index => renderLine(model.lines[index], index))}
            </div>}
          </div>;
        })}
      </div>
    </div>
    {shortcutMenu.target && <ContextMenu target={shortcutMenu.target} label={"捷徑操作 "+shortcutMenu.target.value.title} onClose={shortcutMenu.close} items={[
      {id:"rename",label:"重新命名捷徑",icon:<Pencil size={16}/>,onSelect:()=>onRenameShortcut(shortcutMenu.target!.value)},
      {id:"icon",label:"更換圖示",icon:<FileText size={16}/>,onSelect:()=>onShortcutIcon(shortcutMenu.target!.value)},
      {id:"up",label:"向上移動",disabled:shortcuts[0]===shortcutMenu.target.value,onSelect:()=>onMoveShortcut(shortcutMenu.target!.value,-1)},
      {id:"down",label:"向下移動",disabled:shortcuts.at(-1)===shortcutMenu.target.value,onSelect:()=>onMoveShortcut(shortcutMenu.target!.value,1)},
      {id:"remove",label:"移除捷徑",icon:<X size={16}/>,onSelect:()=>onRemoveShortcut(shortcutMenu.target!.value)},
    ]}/>}
    {context.target?.value.book && <ContextMenu target={context.target} label={"筆記本操作 " + context.target.value.book.name} onClose={context.close} items={[
      { id: "open", label: "開啟筆記本", icon: <FolderOpen size={16}/>, onSelect: () => onNotebook(context.target!.value.book!) },
      {id:"icon",label:"更換圖示",icon:<FileText size={16}/>,onSelect:()=>onBookIcon(context.target!.value.book!)},
      { id: "rename", label: "編輯筆記本…", icon: <Pencil size={16}/>, onSelect: () => onRename(context.target!.value.book!) },
      { id: "child", label: "新增子筆記本", icon: <Plus size={16}/>, onSelect: () => onCreateChild(context.target!.value.book!) },
      ...((folders.get(context.target.value.book.id)?.length || context.target.value.book.childPages?.length) ? [{ id: "expand", label: collapsed.has(context.target.value.book.id) ? "展開" : "收合", icon: <ChevronDown size={14}/>, onSelect: () => onToggle(context.target!.value.book!.id) }] : []),
    ]}/>}
  </div>;
}

export type TrailItem = { id: string; title: string; open: () => void };

export function PageTrail({ items }: { items: TrailItem[] }) {
  if (!items.length) return null;
  const last = items[items.length - 1];
  return <nav className="editor-breadcrumb" aria-label="頁面路徑">
    <details className="trail-menu">
      <summary className="trail-current" title={last.title} aria-label={"頁面路徑：" + last.title}><Folder size={15}/><span>{last.title}</span><ChevronDown size={13}/></summary>
      <div className="popover-menu">
        {items.map(item => <button key={item.id} onClick={event => { event.currentTarget.closest("details")!.open = false; item.open(); }}>{item.title}</button>)}
      </div>
    </details>
  </nav>;
}
