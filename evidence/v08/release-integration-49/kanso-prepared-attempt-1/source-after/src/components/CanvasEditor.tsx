import { importableCanvasFile } from "../lib/nativeCanvasImport";
import { setLocalPreference } from "../lib/localPreference";
import { uuidv4 } from "lib0/random";
import { flushSync } from "react-dom";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Excalidraw,
  convertToExcalidrawElements,
  CaptureUpdateAction,
  getCommonBounds,
  viewportCoordsToSceneCoords,
  sceneCoordsToViewportCoords,
  newElementWith,
  restoreElements,
  reconcileElements,
  serializeAsJSON,
  exportToBlob,
  exportToSvg,
} from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import HtmlPreview from "./HtmlPreview";
import { FilePlus2, ArrowUpRight, Network, StickyNote, MoreHorizontal, PencilRuler, Plus, Scan, BookOpen, ArrowLeft, Download, Upload, Minus } from "lucide-react";
import CanvasNotePicker from "./CanvasNotePicker";
import CanvasToolScroll from "./CanvasToolScroll";
import NoteExportMenu, { type CanvasExportFormat } from "./NoteExportMenu";
import "./structured-workspace.css";
import "./canvas-focus.css";
import "./editor-context-menus.css";
import { api, type Note } from "../lib/api";
import { useCollabSession } from "../lib/collab";
import { blockText, documentBlocks } from "../lib/documentOutline";
import { listExcerpt } from "../lib/workspaceNotes";

// Earlier app stickies inherited their border colour as text. Upgrade only
// the untouched default style; authored colours, fonts and shapes stay authored.
function readableStickyText(scene: readonly any[]) {
  const containers = new Map(scene.filter(el => el.type === "rectangle" && !el.isDeleted).map(el => [el.id, el]));
  return scene.map(el => {
    if (el.type !== "text" || el.isDeleted || !el.containerId) return el;
    const card = containers.get(el.containerId);
    if (!card || card.customData?.noteId) return el;
    const light = card.backgroundColor === "#fef5d4" && card.strokeColor === "#d4a62a";
    const dark = card.backgroundColor === "#3b341e" && card.strokeColor === "#d9b752";
    const appSticky = card.customData?.kansoSticky === true || !Object.keys(card.customData || {}).length;
    if (!appSticky || (!light && !dark) || card.roundness?.type !== 3
      || card.fillStyle !== "solid" || card.strokeStyle !== "solid"
      || card.strokeWidth !== 1 || card.roughness !== 0 || card.opacity !== 100
      || el.strokeColor !== card.strokeColor || el.fontSize !== 18 || el.fontFamily !== 2
      || el.textAlign !== "center" || el.verticalAlign !== "middle"
      || el.opacity !== 100 || el.strokeWidth !== 2 || el.roughness !== 1 || el.strokeStyle !== "solid") return el;
    return newElementWith(el, { strokeColor: light ? "#5c4813" : "#f2de9b" });
  });
}

function cardText(value: string, limit: number) {
  const characters = Array.from(value.replace(/\s+/g, " ").trim());
  return characters.length > limit ? characters.slice(0, limit - 1).join("").trimEnd() + "…" : characters.join("");
}

function referenceParagraphs(note: Partial<Note>) {
  const paragraphs = Array.from(documentBlocks(note.content?.blocks || [])).map(block => {
    const text = blockText(block.content).replace(/\s+/g, " ").trim();
    return { text: text ? (block.type === "bulletListItem" ? "• " : "") + text : "", heading: block.type === "heading" };
  }).filter(part => part.text && part.text !== note.title).slice(0, 3);
  const content = paragraphs.length ? paragraphs.map(part => part.text).join("\n\n") : listExcerpt(note as Note);
  const characters = Array.from(content.trim());
  const excerpt = characters.length > 180 ? characters.slice(0, 179).join("").trimEnd() + "…" : characters.join("");
  return excerpt ? excerpt.split("\n\n").map((text, index) => ({ text, heading: Boolean(paragraphs[index]?.heading) })) : [];
}

function referenceCard(note: Partial<Note>, theme: "light" | "dark", x: number, y: number, width: number, previous: any[] = []) {
  const oldCard = previous[0], id = oldCard?.id || uuidv4();
  const layout = oldCard?.customData?.noteCardLayout;
  const groupIds = oldCard?.groupIds?.length ? oldCard.groupIds : [id + "-group"];
  const oldTitle = previous.find(el => el.customData?.noteCardPart === "title") || previous.find(el => el.containerId === id);
  const oldExcerpt = previous.find(el => el.customData?.noteCardPart === "excerpt");
  const titleSize = oldTitle?.customData?.noteCardPart ? oldTitle.fontSize * (layout === "summary" || layout === "sections" ? 1 : 23 / 20) : 23;
  const excerptSize = oldExcerpt ? oldExcerpt.fontSize / (oldExcerpt.customData?.noteCardHeading ? (layout === "summary" ? 17 : 19) / 16 : 1) : 16;
  const padding = excerptSize * 1.25;
  const text = (part: string, value: string, size: number, old: any, heading = false) => {
    // Keep native editable/exportable text and the full source excerpt. The
    // displayed line count belongs to the card's available reading space.
    const [, measured] = convertToExcalidrawElements([{
      type: "rectangle", x: 0, y: 0, width: Math.max(40, width - padding * 2) + 10,
      label: { text: value, fontSize: size, fontFamily: old?.fontFamily ?? 2, textAlign: "left", verticalAlign: "top" },
    }] as any) as any[];
    const lineHeight = part === "title" ? 1.3 : heading ? 1.4 : 1.5;
    return { ...old, ...measured, id: old?.id || id + "-" + part, x: x + padding, y: 0,
      lineHeight, height: measured.text.split("\n").length * size * lineHeight,
      strokeColor: old?.strokeColor ?? (part === "title" ? (theme === "dark" ? "#e6f1eb" : "#203c2f") : heading
        ? (theme === "dark" ? "#cbded3" : "#365342") : (theme === "dark" ? "#bfd0c6" : "#4a6154")),
      groupIds, containerId: null, angle: 0, isDeleted: false, autoResize: false,
      customData: { ...old?.customData, noteCardId: id, noteCardPart: part, noteCardHeading: heading },
    };
  };
  const limitLines = (item: any, count: number) => {
    const lines = item.text.split("\n");
    if (lines.length > count) {
      const visible = lines.slice(0, count);
      visible[count - 1] = Array.from(visible[count - 1].trimEnd()).slice(0, -1).join("") + "…";
      item.text = visible.join("\n");
    }
    item.height = Math.min(lines.length, count) * item.fontSize * item.lineHeight;
  };
  const title = text("title", cardText(note.title || "未命名", 64), titleSize, oldTitle);
  limitLines(title, 2);
  const paragraphs = referenceParagraphs(note);
  const content = paragraphs.map((paragraph, index) => {
    const part = index ? "excerpt-" + index : "excerpt";
    return text(part, paragraph.text, excerptSize * (paragraph.heading ? 17 / 16 : 1),
      previous.find(el => el.customData?.noteCardPart === part), paragraph.heading);
  });
  const gaps = content.map((_, index) => padding * (index === 0 ? 0.7 : paragraphs[index - 1].heading ? 0.25 : 0.65));
  const lineCounts = content.map((item, index) => Math.min(item.text.split("\n").length, index === 0 ? 4 : paragraphs[index].heading ? 2 : 3));
  if (oldCard) {
    const available = oldCard.height - padding * 2 - title.height - gaps.reduce((sum, value) => sum + value, 0);
    const used = () => content.reduce((sum, item, index) => sum + lineCounts[index] * item.fontSize * item.lineHeight, 0);
    // Give the lead summary priority while retaining every source text element.
    for (let index = content.length - 1; index >= 0 && used() > available; index--)
      while (lineCounts[index] > 1 && used() > available) lineCounts[index]--;
  }
  title.y = y + padding;
  let top = title.y + title.height;
  content.forEach((item, index) => {
    limitLines(item, lineCounts[index]);
    item.y = top + gaps[index];
    top = item.y + item.height;
  });
  // Existing dimensions are the user's spatial arrangement, including manual resize.
  const height = oldCard?.height ?? Math.max(padding * 5, top - y + padding);
  const [card] = convertToExcalidrawElements([{
    ...oldCard, id, type: "rectangle", x, y, width, height,
    roughness: oldCard?.roughness ?? 0, strokeWidth: oldCard?.strokeWidth ?? 1,
    backgroundColor: oldCard?.backgroundColor ?? (theme === "dark" ? "#21322a" : "#fffef9"),
    strokeColor: oldCard?.strokeColor ?? (theme === "dark" ? "#5b7868" : "#b4c3b9"), roundness: oldCard?.roundness ?? null,
    link: "/?note=" + note.id, groupIds,
    boundElements: oldCard?.boundElements?.filter((binding: any) => binding.type !== "text") || [],
    customData: { ...oldCard?.customData, noteId: note.id, kind: note.kind, noteCardLayout: "summary" },
  }] as any, { regenerateIds: false });
  const angle = oldCard?.angle || 0, cx = x + width / 2, cy = y + height / 2;
  const parts = [title, ...content].map(part => {
    const dx = part.x + part.width / 2 - cx, dy = part.y + part.height / 2 - cy;
    return { ...part, angle, x: cx + dx * Math.cos(angle) - dy * Math.sin(angle) - part.width / 2,
      y: cy + dx * Math.sin(angle) + dy * Math.cos(angle) - part.height / 2 };
  });
  return [card, ...parts];
}

type Props = {
  note: Note;
  notes: Note[];
  onOpenNote: (id: string, block?: string) => void;
  onReadFocus?: () => void;
  readingMode?: boolean;
  onLeaveReadFocus?: () => void;
  theme?: "light" | "dark";
  previewOrigin?: string;
};
export default function CanvasEditor({
  note,
  notes,
  onOpenNote,
  onReadFocus,
  readingMode = false,
  onLeaveReadFocus,
  theme = "light",
  previewOrigin = "",
}: Props) {
  const libraryKey = "kanso-canvas-library-" + note.workspace_id;
  const session = useCollabSession(note.id, note.yjs_state);
  const elements = useMemo(
    () => session.doc.getMap<any>("canvasElements"),
    [session],
  );
  const files = useMemo(
    () => session.doc.getMap<any>("canvasFiles"),
    [session],
  );
  const [ready, setReady] = useState(false),
    [drawing, setDrawing] = useState<any>(null),
    [drawingTools, setDrawingTools] = useState(false),
    [zoomPercent, setZoomPercent] = useState(100),
    [exporting, setExporting] = useState(false),
    [picker, setPicker] = useState(false),
    [hasSelection, setHasSelection] = useState(false),
    [source, setSource] = useState<{ noteId: string; blockId?: string } | null>(
      null,
    ),
    [singleSource, setSingleSource] = useState<{ noteId: string; blockId?: string } | null>(null),
    [error, setError] = useState("");
  const sourceAction = source || singleSource;
  const lastSelected = useRef("");
  const stage = useRef<HTMLDivElement>(null);
  const readViewportSize = useRef<{ width: number; height: number } | null>(null);
  const focusAfterPicker = useRef(false);
  const nativeImport = useRef<HTMLInputElement>(null);
  const editedText = useRef(new Set<string>());
  function fitEditedText() {
    if (!drawing || !editedText.current.size || document.fonts.status !== "loaded"
      || drawing.getAppState().editingTextElement) return;
    const scene = drawing.getSceneElementsIncludingDeleted();
    const automatic = scene.filter((element: any) => editedText.current.has(element.id)
      && element.type === "text" && !element.isDeleted && element.autoResize !== false
      && !element.containerId && !element.customData?.noteCardId);
    editedText.current.clear();
    const fitted = restoreElements(structuredClone(automatic), null, { repairBindings: true, refreshDimensions: true });
    const replacements = new Map();
    for (const measured of fitted) {
      const original = automatic.find((element: any) => element.id === measured.id);
      if (original && (Math.abs(original.width - measured.width) > 0.01 || Math.abs(original.height - measured.height) > 0.01))
        replacements.set(original.id, newElementWith(original, { width: measured.width, height: measured.height }));
    }
    if (replacements.size) drawing.updateScene({
      elements: scene.map((element: any) => replacements.get(element.id) || element),
      captureUpdate: CaptureUpdateAction.NEVER,
    });
  }
  async function importEmptyCanvas(file: File) {
    if (!drawing) return;
    setError("");
    try {
      const imported = JSON.parse(await (await importableCanvasFile(file)).text());
      if (imported.kind !== "canvas" || !Array.isArray(imported.content?.elements))
        throw new Error("白板檔案格式不正確");
      const content = restoreElements(imported.content.elements, null);
      drawing.addFiles(Object.values(imported.content.files || {}));
      drawing.updateScene({
        elements: [...drawing.getSceneElementsIncludingDeleted(), ...content],
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
      manualViewport.current = false;
      frameContent(content.filter(element => !element.isDeleted));
      focusCanvas();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "匯入失敗，請再試一次");
    }
  }
  async function exportCanvas(format: CanvasExportFormat) {
    if (!drawing || exporting) return;
    setExporting(true); setError("");
    try {
      if (editedText.current.size) {
        await document.fonts.ready;
        fitEditedText();
      }
      const scene = drawing.getSceneElements(), state = drawing.getAppState(), assets = drawing.getFiles();
      const options = { elements: scene, appState: { ...state, exportEmbedScene: true }, files: assets };
      let blob: Blob;
      if (format === "excalidraw") {
        blob = new Blob([serializeAsJSON(scene, state, assets, "local")], { type: "application/vnd.excalidraw+json" });
      } else if (format === "svg" || format === "html") {
        const svg = await exportToSvg(options);
        if (format === "svg") blob = new Blob([svg.outerHTML], { type: "image/svg+xml" });
        else {
          const html = document.implementation.createHTMLDocument(note.title || "白板");
          html.documentElement.lang = "zh-Hant";
          const meta = html.createElement("meta"); meta.setAttribute("charset", "utf-8");
          const style = html.createElement("style");
          style.textContent = "body{font:16px/1.6 system-ui,sans-serif;margin:32px;color:#233d32}h1{font-size:24px}svg{display:block;max-width:100%;height:auto}@media print{body{margin:0}}";
          const heading = html.createElement("h1"); heading.textContent = note.title || "白板";
          html.head.prepend(meta); html.head.append(style); html.body.append(heading, svg);
          blob = new Blob(["<!doctype html>" + html.documentElement.outerHTML], { type: "text/html;charset=utf-8" });
        }
      } else {
        blob = await exportToBlob({ ...options, mimeType: "image/png", getDimensions: (width: number, height: number) => ({ width: width * (format === "pdf" ? 2 : 1), height: height * (format === "pdf" ? 2 : 1), scale: format === "pdf" ? 2 : 1 }) });
        if (format === "pdf") {
          const canvasImage = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(reader.error); reader.readAsDataURL(blob);
          });
          const response = await fetch("/api/export/notes/" + note.id + "?format=pdf", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ canvasImage }) });
          if (!response.ok) throw new Error("PDF 匯出失敗，請再試一次");
          blob = await response.blob();
        }
      }
      const url = URL.createObjectURL(blob), link = document.createElement("a");
      link.href = url; link.download = (note.title || "白板") + "." + format;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "匯出失敗，請再試一次"); }
    finally { setExporting(false); }
  }
  useEffect(() => {
    const requestExport = (event: Event) => {
      const request = (event as CustomEvent<{ noteId: string; format: CanvasExportFormat }>).detail;
      if (request.noteId === note.id) void exportCanvas(request.format);
    };
    window.addEventListener("kanso:canvas-export", requestExport);
    return () => window.removeEventListener("kanso:canvas-export", requestExport);
  }, [drawing, exporting, note.id]);
  function openCanvasMenu() {
    if (!drawing) return;
    const state = drawing.getAppState();
    const selected = drawing.getSceneElements().filter((element: any) => state.selectedElementIds[element.id]);
    const canvas = stage.current?.querySelector<HTMLCanvasElement>("canvas.interactive");
    if (!canvas) return;
    const box = canvas.getBoundingClientRect();
    const bounds = selected.length ? getCommonBounds([selected[0]]) : null;
    const point = bounds ? sceneCoordsToViewportCoords({
      sceneX: (bounds[0] + bounds[2]) / 2,
      sceneY: (bounds[1] + bounds[3]) / 2,
    }, state) : { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    canvas.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: point.x, clientY: point.y, button: 2 }));
  }
  useEffect(() => {
    const host = stage.current;
    if (!host || !drawing) return;
    let menu: HTMLElement | null = null, cleanup: (() => void) | undefined;
    const observe = () => {
      const next = host.querySelector<HTMLElement>(".context-menu");
      if (next === menu) return;
      cleanup?.(); cleanup = undefined; menu = next;
      if (!menu) return;
      const activeMenu = menu, popover = menu.closest<HTMLElement>(".popover") || menu;
      activeMenu.setAttribute("role", "menu"); activeMenu.setAttribute("aria-label", "物件操作");
      const viewport = window.visualViewport;
      const fitMenu = () => {
        const bounds = host.getBoundingClientRect();
        const left = Math.max(bounds.left, viewport?.offsetLeft || 0) + 8;
        const top = Math.max(bounds.top, viewport?.offsetTop || 0) + 8;
        const right = Math.min(bounds.right, (viewport?.offsetLeft || 0) + (viewport?.width || window.innerWidth)) - 8;
        const bottom = Math.min(bounds.bottom, (viewport?.offsetTop || 0) + (viewport?.height || window.innerHeight)) - 8;
        const width = Math.max(1, right - left);
        activeMenu.style.maxHeight = Math.max(1, bottom - top) + "px";
        activeMenu.style.maxWidth = width + "px";
        activeMenu.style.minWidth = Math.min(220, width) + "px";
        // Keep scrolling on the menu itself, so every focused action is visible.
        popover.style.height = "auto"; popover.style.width = "max-content"; popover.style.overflow = "visible";
        const rect = popover.getBoundingClientRect();
        const x = Math.min(Math.max(rect.left, left), Math.max(left, right - rect.width));
        const y = Math.min(Math.max(rect.top, top), Math.max(top, bottom - rect.height));
        popover.style.left = popover.offsetLeft + x - rect.left + "px";
        popover.style.top = popover.offsetTop + y - rect.top + "px";
      };
      let fitFrame = 0;
      const scheduleFit = () => { cancelAnimationFrame(fitFrame); fitFrame = requestAnimationFrame(fitMenu); };
      fitMenu();
      window.addEventListener("resize", scheduleFit);
      viewport?.addEventListener("resize", scheduleFit);
      viewport?.addEventListener("scroll", scheduleFit);
      const allButtons = [...activeMenu.querySelectorAll<HTMLButtonElement>("button")];
      allButtons.forEach(button => { button.setAttribute("role", "menuitem"); button.tabIndex = -1; });
      const buttons = allButtons.filter(button => !button.disabled && button.getAttribute("aria-disabled") !== "true");
      const focusItem = (index: number) => {
        buttons.forEach((button, i) => { button.tabIndex = i === index ? 0 : -1; });
        buttons[index]?.focus({ preventScroll: true });
        buttons[index]?.scrollIntoView({ block: "nearest", inline: "nearest" });
      };
      focusItem(0);
      const keydown = (event: KeyboardEvent) => {
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        if (event.key === "Escape" || event.key === "Tab") {
          event.preventDefault(); event.stopPropagation(); drawing.updateScene({ appState: { contextMenu: null } }); focusCanvas(); return;
        }
        if (!buttons.length) return;
        const target = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : event.key === "ArrowDown" ? (index + 1) % buttons.length : event.key === "ArrowUp" ? (index - 1 + buttons.length) % buttons.length : -1;
        if (target < 0) return;
        event.preventDefault(); event.stopPropagation(); focusItem(target);
      };
      activeMenu.addEventListener("keydown", keydown);
      cleanup = () => {
        activeMenu.removeEventListener("keydown", keydown);
        window.removeEventListener("resize", scheduleFit);
        viewport?.removeEventListener("resize", scheduleFit);
        viewport?.removeEventListener("scroll", scheduleFit);
        cancelAnimationFrame(fitFrame);
      };
    };
    const observer = new MutationObserver(observe);
    observer.observe(host, { childList: true, subtree: true }); observe();
    return () => { observer.disconnect(); cleanup?.(); };
  }, [drawing]);
  function focusCanvas() { stage.current?.querySelector<HTMLElement>(".excalidraw")?.focus({ preventScroll: true }); }
  useLayoutEffect(() => {
    if (!picker && focusAfterPicker.current) { focusAfterPicker.current = false; focusCanvas(); }
  }, [picker]);
  const workspaceNotes = useRef(notes);
  workspaceNotes.current = notes;
  const initial = useRef<any>(null);
  const restoredSelection = useRef<Record<string, boolean>>({});
  const restoredGroups = useRef<Record<string, boolean>>({});
  const restoredViewportSize = useRef<{ width: number; height: number } | null>(null);
  const cameraViewportSize = useRef<{ width: number; height: number } | null>(null);
  const manualViewport = useRef(false);
  const pointerViewport = useRef<{ scrollX: number; scrollY: number; zoom: number } | null>(null);
  const localOrigin = useRef({});
  const viewportSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    let live = true;
    session.ready.then(() => {
      if (!live) return;
      let savedView = {};
      let savedLibrary = [];
      const restoredElements = readableStickyText(restoreElements(structuredClone(Array.from(elements.values())), null));
      try {
        const saved = localStorage.getItem("kanso-canvas-view-" + note.id);
        const { manual = false, viewportWidth, viewportHeight, selectedElementIds = {}, ...viewport } = JSON.parse(saved || "{}");
        restoredSelection.current = selectedElementIds;
        // Older saved views kept only element IDs. Recover a whole native group
        // only when all of its existing members were selected.
        restoredGroups.current = viewport.selectedGroupIds ?? Object.fromEntries(
          [...new Set(restoredElements.filter(el => selectedElementIds[el.id]).map(el => el.groupIds.at(-1)).filter(Boolean))]
            .filter(group => restoredElements.filter(el => !el.isDeleted && el.customData?.noteCardPart !== "heading-rule" && el.groupIds.includes(group!)).every(el => selectedElementIds[el.id]))
            .map(group => [group, true]),
        );
        restoredViewportSize.current = viewportWidth && viewportHeight ? { width: viewportWidth, height: viewportHeight } : null;
        cameraViewportSize.current = restoredViewportSize.current;
        manualViewport.current = manual;
        savedView = { ...viewport, selectedElementIds, selectedGroupIds: restoredGroups.current };
      } catch {}
      try {
        savedLibrary = JSON.parse(localStorage.getItem(libraryKey) || "[]");
      } catch {}
      initial.current = {
        libraryItems: savedLibrary,
        elements: restoredElements,
        files: Object.fromEntries(files.entries()),
        appState: {
          currentItemStrokeColor: theme === "dark" ? "#a6c4b4" : "#526b5e",
          currentItemStrokeWidth: 1,
          currentItemRoughness: 0,
          ...savedView,
          viewBackgroundColor: theme === "dark" ? "#1c1c1e" : "#ffffff",
        },
      };
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [session, elements, files, libraryKey]);
  // Excalidraw redraws restored text after fonts load. Only text edited in this
  // session needs its new dimensions completed with the loaded font metrics.
  useEffect(() => {
    if (!drawing) return;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fitEditedText);
    };
    const stop = drawing.onChange(schedule);
    document.fonts.addEventListener("loadingdone", schedule);
    return () => { stop(); cancelAnimationFrame(frame); document.fonts.removeEventListener("loadingdone", schedule); };
  }, [drawing]);
  useEffect(() => {
    if (!drawing) return;
    drawing.updateScene({
      appState: { viewBackgroundColor: theme === "dark" ? "#1c1c1e" : "#ffffff" },
      captureUpdate: CaptureUpdateAction.NEVER,
    });
  }, [drawing, theme]);
  useEffect(() => {
    if (!drawing || !session.provider.awareness) return;
    const awareness = session.provider.awareness;
    const syncCollaborators = () => {
      const collaborators = new Map<string, any>();
      awareness.getStates().forEach((state: any, clientId: number) => {
        if (clientId === awareness.clientID || !state?.user) return;
        collaborators.set(String(clientId), {
          username: state.user.name || "協作者",
          color: { background: state.user.color || "#1f7a5c", stroke: state.user.color || "#1f7a5c" },
          pointer: state.pointer || undefined,
          button: state.button || "up",
          selectedElementIds: state.selectedElementIds || {},
        });
      });
      drawing.updateScene({
        collaborators,
        captureUpdate: CaptureUpdateAction.NEVER,
      });
    };
    awareness.on("change", syncCollaborators);
    syncCollaborators();
    return () => {
      awareness.off("change", syncCollaborators);
    };
  }, [drawing, session]);
  useEffect(() => {
    if (!drawing) return;
    function updateElements(event: any, transaction: any) {
      if (transaction.origin === localOrigin.current) return;
      const ids: Set<string> = event.keysChanged;
      const incoming = Array.from(ids, (id) => elements.get(id)).filter(
        (el) => el && (el.type !== "text" || el.text || el.isDeleted),
      );
      const remote = restoreElements(structuredClone(incoming), null);
      const local = drawing
        .getSceneElementsIncludingDeleted()
        .filter((el: any) => !ids.has(el.id) || elements.has(el.id));
      drawing.updateScene({
        elements: reconcileElements(
          local,
          remote as unknown as Parameters<typeof reconcileElements>[1],
          drawing.getAppState(),
        ),
        captureUpdate: CaptureUpdateAction.NEVER,
      });
    }
    function updateFiles(event: any, transaction: any) {
      if (transaction.origin === localOrigin.current) return;
      const added = Array.from(event.keysChanged as Set<string>, (id) =>
        files.get(id),
      ).filter(Boolean);
      if (added.length) drawing.addFiles(added);
    }
    elements.observe(updateElements);
    files.observe(updateFiles);
    return () => {
      elements.unobserve(updateElements);
      files.unobserve(updateFiles);
    };
  }, [drawing, elements, files]);
  function changeZoom(value: number) {
    const host = stage.current;
    if (!drawing || !host) return;
    const state = drawing.getAppState(), zoom = Math.max(0.1, Math.min(30, value));
    const centerX = host.clientWidth / 2, centerY = host.clientHeight / 2;
    manualViewport.current = true;
    drawing.updateScene({ appState: {
      zoom: { value: zoom },
      scrollX: state.scrollX + centerX / zoom - centerX / state.zoom.value,
      scrollY: state.scrollY + centerY / zoom - centerY / state.zoom.value,
    }, captureUpdate: CaptureUpdateAction.NEVER });
    focusCanvas();
  }
  function frameContent(content: any[], keepZoom = false) {
    const host = stage.current;
    if (!drawing || !host || !content.length) return;
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    const [x1, y1, x2, y2] = getCommonBounds(content);
    const hostBounds = host.getBoundingClientRect();
    const visibleBounds = (selector: string) => [...host.querySelectorAll<HTMLElement>(selector)]
      .filter(element => element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
      .map(element => element.getBoundingClientRect())
      .filter(bounds => bounds.width && bounds.height && bounds.right > hostBounds.left &&
        bounds.left < hostBounds.right && bounds.bottom > hostBounds.top && bounds.top < hostBounds.bottom);
    let left = 16, top = 16, right = width - 16, bottom = height - 16;
    // Native controls float above the canvas. Frame inside their visible edges,
    // including the mobile properties sheet, without changing any scene element.
    for (const bounds of visibleBounds(".App-toolbar-container, .App-menu_top__right"))
      top = Math.max(top, bounds.bottom - hostBounds.top + 16);
    for (const bounds of visibleBounds(".App-menu__left"))
      left = Math.max(left, bounds.right - hostBounds.left + 16);
    for (const bounds of visibleBounds(".App-menu_bottom, .App-bottom-bar > .Island"))
      bottom = Math.min(bottom, bounds.top - hostBounds.top - 16);
    for (const bounds of visibleBounds(".mobile-misc-tools-container")) {
      if (bounds.height > bounds.width) {
        if ((bounds.left + bounds.right) / 2 > (hostBounds.left + hostBounds.right) / 2)
          right = Math.min(right, bounds.left - hostBounds.left - 16);
        else left = Math.max(left, bounds.right - hostBounds.left + 16);
      } else if ((bounds.top + bounds.bottom) / 2 < (hostBounds.top + hostBounds.bottom) / 2)
        top = Math.max(top, bounds.bottom - hostBounds.top + 16);
      else bottom = Math.min(bottom, bounds.top - hostBounds.top - 16);
    }
    const availableWidth = Math.max(1, right - left), availableHeight = Math.max(1, bottom - top);
    const zoom = keepZoom ? drawing.getAppState().zoom.value
      : Math.max(0.1, Math.min(1, availableWidth / Math.max(1, x2 - x1), availableHeight / Math.max(1, y2 - y1)));
    cameraViewportSize.current = { width, height };
    drawing.updateScene({ appState: {
      zoom: { value: zoom },
      scrollX: (left + availableWidth / 2) / zoom - (x1 + x2) / 2,
      scrollY: (top + availableHeight / 2) / zoom - (y1 + y2) / 2,
    }, captureUpdate: CaptureUpdateAction.NEVER });
  }
  useEffect(() => {
    const host = stage.current;
    if (!drawing || !host) return;
    let frame = 0, pending = false;
    const requestFit = () => {
      if (manualViewport.current) { pending = false; return; }
      pending = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // A properties panel can appear during pointer-down. Finish the native
        // selection or drag before adjusting an automatically fitted camera.
        if (!pending || pointerViewport.current || manualViewport.current) return;
        pending = false;
        frameContent(drawing.getSceneElements());
      });
    };
    const controls = new Set<HTMLElement>();
    const resize = new ResizeObserver(requestFit);
    const observeControls = () => {
      const next = new Set(host.querySelectorAll<HTMLElement>(
        ".App-toolbar-container, .App-menu__left, .App-menu_bottom, .App-bottom-bar > .Island, .mobile-misc-tools-container, .App-menu_top__right"));
      let changed = false;
      for (const element of controls) if (!next.has(element)) {
        resize.unobserve(element); controls.delete(element); changed = true;
      }
      for (const element of next) if (!controls.has(element)) {
        controls.add(element); resize.observe(element); changed = true;
      }
      if (changed) requestFit();
    };
    const afterPointer = () => { if (pending) requestFit(); };
    const mutations = new MutationObserver(observeControls);
    mutations.observe(host, { childList: true, subtree: true });
    observeControls();
    requestFit();
    window.addEventListener("pointerup", afterPointer);
    window.addEventListener("pointercancel", afterPointer);
    return () => {
      mutations.disconnect(); resize.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener("pointerup", afterPointer);
      window.removeEventListener("pointercancel", afterPointer);
    };
  }, [drawing, drawingTools]);
  async function readSelectedContent() {
    flushSync(() => { setDrawingTools(false); onReadFocus?.(); });
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const host = stage.current;
    if (!drawing || !host) return;
    const scene = drawing.getSceneElements(), state = drawing.getAppState();
    const selected = scene.filter((element: any) => state.selectedElementIds[element.id]);
    const selectedIds = new Set(selected.map((element: any) => element.id));
    let content = scene.filter((element: any) => selectedIds.has(element.id)
      || selectedIds.has(element.containerId) || selectedIds.has(element.customData?.noteCardId));
    if (!content.length && sourceAction) {
      const card = scene.find((element: any) => element.customData?.noteId === sourceAction.noteId && !element.customData?.noteCardPart);
      if (card) content = scene.filter((element: any) => element.id === card.id || element.customData?.noteCardId === card.id || element.containerId === card.id);
    }
    if (!content.length) return;
    const [x1, y1, x2, y2] = getCommonBounds(content);
    const widthZoom = Math.min(1, (host.clientWidth - 32) / Math.max(1, x2 - x1));
    const textSizes = content.filter((element: any) => element.type === "text" && element.fontSize > 0)
      .map((element: any) => element.fontSize);
    const readableZoom = textSizes.length ? 14 / Math.min(...textSizes) : widthZoom;
    const heightZoom = (host.clientHeight - 16) / Math.max(1, y2 - y1);
    const zoom = Math.max(0.1, Math.min(1, Math.max(readableZoom, Math.min(widthZoom, heightZoom))));
    // Frame the selected native content at a readable size. Long text and tall
    // cards keep that size and start at their leading edge for panning.
    manualViewport.current = true;
    readViewportSize.current = { width: host.clientWidth, height: host.clientHeight };
    cameraViewportSize.current = readViewportSize.current;
    flushSync(() => drawing.updateScene({ appState: {
      zoom: { value: zoom },
      scrollX: (x2 - x1) * zoom + 16 > host.clientWidth
        ? 8 / zoom - x1 : host.clientWidth / (2 * zoom) - (x1 + x2) / 2,
      scrollY: (y2 - y1) * zoom + 16 > host.clientHeight
        ? 8 / zoom - y1 : host.clientHeight / (2 * zoom) - (y1 + y2) / 2,
    }, captureUpdate: CaptureUpdateAction.NEVER }));
    focusCanvas();
  }
  useEffect(() => {
    const host = stage.current;
    if (!drawing || !host) return;
    let width = host.clientWidth, height = host.clientHeight;
    host.style.setProperty("--kanso-canvas-height", height + "px");
    const fit = (content: any[]) => frameContent(content);
    const preserveCenter = (previousWidth: number, previousHeight: number, nextWidth: number, nextHeight: number, state = drawing.getAppState()) => {
      const zoom = state.zoom.value;
      let scrollX = state.scrollX + (nextWidth - previousWidth) / (2 * zoom);
      let scrollY = state.scrollY + (nextHeight - previousHeight) / (2 * zoom);
      const selected = drawing.getSceneElements().filter((element: any) =>
        state.selectedElementIds?.[element.id]);
      if (selected.length && (nextWidth < previousWidth || nextHeight < previousHeight)) {
        const [x1, y1, x2, y2] = getCommonBounds(selected);
        const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
        const wasVisible = (cx + state.scrollX) * zoom >= 0 && (cx + state.scrollX) * zoom <= previousWidth
          && (cy + state.scrollY) * zoom >= 0 && (cy + state.scrollY) * zoom <= previousHeight;
        const clipped = (x1 + scrollX) * zoom < 16 || (x2 + scrollX) * zoom > nextWidth - 16
          || (y1 + scrollY) * zoom < 16 || (y2 + scrollY) * zoom > nextHeight - 16;
        // A viewport change keeps the working selection visible at the user's
        // exact zoom. An unselected or intentionally offscreen view keeps its center.
        if (wasVisible && clipped) {
          scrollX = nextWidth / (2 * zoom) - cx;
          scrollY = nextHeight / (2 * zoom) - cy;
        }
      }
      const scene = drawing.getSceneElements();
      const intersects = (element: any, x: number, y: number, w: number, h: number) => {
        const [left, top, right, bottom] = getCommonBounds([element]);
        return (right + x) * zoom > 0 && (left + x) * zoom < w
          && (bottom + y) * zoom > 0 && (top + y) * zoom < h;
      };
      const previouslyVisible = scene.filter((element: any) => intersects(element, state.scrollX, state.scrollY, previousWidth, previousHeight));
      if (previouslyVisible.length && !scene.some((element: any) => intersects(element, scrollX, scrollY, nextWidth, nextHeight))) {
        const [x1, y1, x2, y2] = getCommonBounds(previouslyVisible);
        scrollX = nextWidth / (2 * zoom) - (x1 + x2) / 2;
        scrollY = nextHeight / (2 * zoom) - (y1 + y2) / 2;
      }
      cameraViewportSize.current = { width: nextWidth, height: nextHeight };
      drawing.updateScene({ appState: { scrollX, scrollY }, captureUpdate: CaptureUpdateAction.NEVER });
    };
    // An empty restored scene already has its camera. Its first authored element
    // must never become an initial-fit target while a pointer gesture is in flight.
    let initialized = !(initial.current?.elements || []).some((element: any) => !element.isDeleted);
    if (initialized) cameraViewportSize.current = { width, height };
    const restoreCamera = () => {
      if (initialized) return;
      const content = drawing.getSceneElements();
      // The API can arrive before initialData. Frame the restored native scene.
      if (!content.length) return;
      initialized = true;
      if (Object.keys(restoredSelection.current).length) {
        drawing.updateScene({ appState: { selectedElementIds: restoredSelection.current, selectedGroupIds: restoredGroups.current }, captureUpdate: CaptureUpdateAction.NEVER });
      }
      const saved = restoredViewportSize.current;
      const resized = saved && (Math.abs(saved.width - width) > 1 || Math.abs(saved.height - height) > 1);
      if (!manualViewport.current) {
        const state = drawing.getAppState();
        const selected = content.filter((el: any) => state.selectedElementIds[el.id] || restoredSelection.current[el.id]);
        fit(selected.length ? selected : content);
      } else if (manualViewport.current && saved && resized) {
        // Excalidraw can expose its API before applying initialData. Restore
        // from the saved camera, not that transient zero-scroll state.
        preserveCenter(saved.width, saved.height, width, height, initial.current.appState);
      } else {
        cameraViewportSize.current = { width, height };
      }
    };
    let frame = requestAnimationFrame(restoreCamera);
    const stopInitial = drawing.onChange(() => {
      if (initialized) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(restoreCamera);
    });
    const observer = new ResizeObserver(() => {
      const nextWidth = host.clientWidth, nextHeight = host.clientHeight;
      host.style.setProperty("--kanso-canvas-height", nextHeight + "px");
      if (!nextWidth || !nextHeight || (Math.abs(nextWidth - width) < 20 && Math.abs(nextHeight - height) < 20)) return;
      const previousWidth = width, previousHeight = height;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        width = nextWidth;
        height = nextHeight;
        if (!initialized) { restoreCamera(); return; }
        const framed = readViewportSize.current;
        readViewportSize.current = null;
        // ReadCard has already positioned the new reading surface.
        if (framed?.width === width && framed.height === height) return;
        const state = drawing.getAppState();
        if (manualViewport.current) {
          // Keep the user's world center and zoom when the available surface changes.
          preserveCenter(previousWidth, previousHeight, nextWidth, nextHeight);
          return;
        }
        const content = drawing.getSceneElements();
        const selected = content.filter((el:any) => state.selectedElementIds[el.id]);
        fit(selected.length ? selected : content);
      });
    });
    observer.observe(host);
    return () => { stopInitial(); observer.disconnect(); cancelAnimationFrame(frame); };
  }, [drawing]);
  function persistViewport(state: any) {
    setLocalPreference("kanso-canvas-view-" + note.id, JSON.stringify({
      scrollX: state.scrollX, scrollY: state.scrollY, zoom: state.zoom, manual: manualViewport.current,
      currentItemStrokeColor: state.currentItemStrokeColor, currentItemStrokeWidth: state.currentItemStrokeWidth,
      currentItemRoughness: state.currentItemRoughness,
      selectedElementIds: state.selectedElementIds, selectedGroupIds: state.selectedGroupIds, editingGroupId: state.editingGroupId,
      // Save the dimensions belonging to this camera. A pagehide between
      // resize and its animation frame must retain the previous world center.
      viewportWidth: cameraViewportSize.current?.width || state.width, viewportHeight: cameraViewportSize.current?.height || state.height,
    }));
  }
  function finishViewportGesture() {
    const start = pointerViewport.current;
    pointerViewport.current = null;
    if (!start || !drawing) return;
    const state = drawing.getAppState();
    if (state.scrollX !== start.scrollX || state.scrollY !== start.scrollY || state.zoom.value !== start.zoom) {
      manualViewport.current = true;
      persistViewport(state);
    }
  }
  useEffect(() => {
    if (!drawing) return;
    const saveView = () => {
      if (viewportSaveTimer.current) clearTimeout(viewportSaveTimer.current);
      viewportSaveTimer.current = null;
      persistViewport(drawing.getAppState());
    };
    window.addEventListener("pagehide", saveView);
    return () => {
      window.removeEventListener("pagehide", saveView);
      saveView();
    };
  }, [drawing, note.id]);
  function changed(next: readonly any[], state: any, assets: any) {
    if (!ready) return;
    setZoomPercent(Math.round(state.zoom.value * 100));
    if (state.editingTextElement) editedText.current.add(state.editingTextElement.id);
    const selectedIds = Object.keys(state.selectedElementIds);
    setHasSelection(selectedIds.some(id => next.some(element => element.id === id && !element.isDeleted)));
    const cards = selectedIds.length ? [] : next.filter(el => !el.isDeleted && el.customData?.noteId);
    const only = cards.length === 1 ? { noteId: cards[0].customData.noteId, blockId: cards[0].customData.blockId } : null;
    setSingleSource(previous => previous?.noteId === only?.noteId && previous?.blockId === only?.blockId ? previous : only);
    const selection = selectedIds.join(",");
    if (selection !== lastSelected.current) {
      lastSelected.current = selection;
      const selectedCards = new Map<string, any>();
      for (const id of selectedIds) {
        const selected = next.find(el => el.id === id && !el.isDeleted);
        const cardId = selected?.customData?.noteCardId || selected?.containerId;
        const card = cardId ? next.find(el => el.id === cardId) : selected;
        if (card?.customData?.noteId) selectedCards.set(card.id, card);
      }
      const card = selectedCards.size === 1 ? [...selectedCards.values()][0] : null;
      setSource(card ? { noteId: card.customData.noteId, blockId: card.customData.blockId } : null);
    }
    if (viewportSaveTimer.current) clearTimeout(viewportSaveTimer.current);
    viewportSaveTimer.current = setTimeout(() => {
      viewportSaveTimer.current = null;
      persistViewport(state);
    }, 200);
    session.doc.transact(() => {
      for (const el of next) {
        // Excalidraw's import routine turns an empty text draft into a deletion.
        // Share it once the writer types, or when they actually delete it.
        if (el.type === "text" && !el.text && !el.isDeleted) continue;
        const old = elements.get(el.id);
        if (
          !old ||
          old.version == null ||
          el.version > old.version ||
          (el.version === old.version && el.versionNonce < old.versionNonce)
        )
          elements.set(el.id, structuredClone(el));
      }
      for (const [id, file] of Object.entries(assets))
        if (!files.has(id)) files.set(id, file);
    }, localOrigin.current);
  }
  useEffect(() => {
    if (!drawing) return;
    let live = true;
    async function refresh(meta: Pick<Note, "id"> & Partial<Note>) {
      const cards = drawing
        .getSceneElements()
        .filter(
          (el: any) =>
            el.customData?.noteId === meta.id && el.type !== "embeddable",
        );
      if (!cards.length) return;
      const needsBlocks = cards.some((card: any) => card.customData.blockId);
      const current =
        needsBlocks || !meta.content
          ? await api<Note>("/notes/" + meta.id)
          : meta;
      if (!live) return;
      const blocks = needsBlocks
        ? new Map(
            Array.from(documentBlocks(current.content?.blocks || []), (b) => [
              b.id,
              b,
            ]),
          )
        : null;
      const changes = new Map<string, { card: any; label: string }>();
      const replacements = new Map<string, any>();
      const existing = drawing.getSceneElementsIncludingDeleted();
      for (const card of cards) {
        if (!card.customData.graph && !card.customData.blockId && card.type === "rectangle") {
          const parts = existing.filter((el: any) => el.containerId === card.id || el.customData?.noteCardId === card.id);
          const title = cardText(current.title || "未命名", 64), paragraphs = referenceParagraphs(current);
          const visibleParts = parts.filter((el: any) => !el.isDeleted && el.type === "text");
          const same = card.customData.noteCardLayout === "summary"
            && visibleParts.length === paragraphs.length + 1
            && visibleParts.find((el: any) => el.customData?.noteCardPart === "title")?.originalText === title
            && paragraphs.every((paragraph, index) => {
              const part = visibleParts.find((el: any) => el.customData?.noteCardPart === (index ? "excerpt-" + index : "excerpt"));
              return part?.originalText === paragraph.text && part.customData.noteCardHeading === paragraph.heading;
            });
          if (same) {
            // Section headings are text hierarchy, not another source link.
            for (const part of parts) if (!part.isDeleted && part.customData?.noteCardPart === "heading-rule")
              replacements.set(part.id, newElementWith(part, { isDeleted: true }));
            continue;
          }
          const next = referenceCard(current, theme, card.x, card.y, card.width, [card, ...parts]);
          for (const el of next) {
            const old = existing.find((item: any) => item.id === el.id);
            if (!old) replacements.set(el.id, el);
            else { const { version, versionNonce, updated, ...props } = el; replacements.set(el.id, newElementWith(old, props)); }
          }
          for (const part of parts) if (!part.isDeleted && !next.some(el => el.id === part.id)) replacements.set(part.id, newElementWith(part, { isDeleted: true }));
          continue;
        }
        const block = blocks?.get(card.customData.blockId);
        const label = block
          ? blockText(block).slice(0, 160)
          : card.customData.graph
            ? current.title
            : [current.title, (current.excerpt || "").slice(0, 60)]
                .filter(Boolean)
                .join("\n");
        changes.set(card.id, { card, label });
      }
      let changed = replacements.size > 0;
      const scene = existing.map((el: any) => {
          if (replacements.has(el.id)) { const next = replacements.get(el.id); replacements.delete(el.id); return next; }
          const change = changes.get(el.containerId);
          if (el.isDeleted || !change || el.type !== "text") return el;
          const { card, label } = change;
          if (label === el.originalText && el.text !== el.originalText)
            return el;
          const [, fitted] = restoreElements(
            structuredClone([
              card,
              { ...el, text: label, originalText: label },
            ]),
            null,
            { repairBindings: true, refreshDimensions: true },
          );
          if (
            fitted?.type !== "text" ||
            (el.originalText === label && el.text === fitted.text)
          )
            return el;
          changed = true;
          return newElementWith(el, {
            text: fitted.text,
            originalText: label,
            x: fitted.x,
            y: fitted.y,
            width: fitted.width,
            height: fitted.height,
          } as any);
        });
      if (changed) drawing.updateScene({ elements: [...scene, ...replacements.values()] });
    }
    const onNote = (event: Event) => {
      const meta = (event as CustomEvent<Note>).detail;
      refresh(meta).catch((e) => {
        if (live) setError(e.message);
      });
    };
    // A source can change while this canvas is closed.
    const pending = new Set<string>(
      initial.current.elements
        .filter(
          (el: any) =>
            !el.isDeleted && el.type !== "embeddable" && el.customData?.noteId,
        )
        .map((el: any) => el.customData.noteId),
    );
    let stopInitial: (() => void) | undefined;
    function restoreSources() {
      if (!live) return;
      const visible = new Set(
        drawing.getSceneElements().map((el: any) => el.customData?.noteId),
      );
      for (const id of pending) {
        if (!visible.has(id)) continue;
        pending.delete(id);
        const meta = workspaceNotes.current.find((n) => n.id === id);
        refresh(meta || { id }).catch(() => {});
      }
      if (!pending.size) stopInitial?.();
    }
    if (pending.size) {
      stopInitial = drawing.onChange(() => queueMicrotask(restoreSources));
      restoreSources();
    }
    window.addEventListener("kanso:note", onNote);
    return () => {
      live = false;
      stopInitial?.();
      window.removeEventListener("kanso:note", onNote);
    };
  }, [drawing]);
  async function addDocument(n: Note) {
    if (!drawing || !stage.current) return;
    focusAfterPicker.current = true;
    setPicker(false);
    setDrawingTools(false);
    setError("");
    try {
      if (n.kind !== "html") n = await api<Note>("/notes/" + n.id);
      const state = drawing.getAppState();
      const bounds = stage.current.getBoundingClientRect();
      const center = viewportCoordsToSceneCoords(
        {
          clientX: bounds.left + bounds.width / 2,
          clientY: bounds.top + bounds.height / 2,
        },
        state,
      );
      const width =
        n.kind === "html"
          ? Math.min(600, Math.max(280, bounds.width / state.zoom.value - 32))
          : 320;
      const reference = n.kind === "html" ? null : referenceCard(n, theme, 0, 0, width);
      const height = reference ? reference[0].height : width * 0.7;
      let y = center.y - height / 2;
      let x = center.x - width / 2;
      const phone = bounds.width <= 600;
      const scene = drawing.getSceneElements();
      const neighbors = scene.filter((element: any) =>
        state.selectedElementIds[element.id] ||
        (element.containerId && state.selectedElementIds[element.containerId]));
      // Native bounds include rotated objects and bound text. Try the selected
      // content's adjacent spaces; existing objects keep every authored coordinate.
      if (scene.length) {
        const anchor = getCommonBounds(neighbors.length ? neighbors : scene);
        const occupied = scene.map(element => getCommonBounds([element]));
        const gap = 24;
        const beside = [anchor[2] + gap, anchor[1]];
        const below = [anchor[0], anchor[3] + gap];
        const positions = [
          ...(phone ? [below, beside] : [beside, below]),
          [anchor[0] - width - gap, anchor[1]],
          [anchor[0], anchor[1] - height - gap],
        ];
        const clear = ([left, top]: number[]) => occupied.every(([x1, y1, x2, y2]) =>
          left + width + gap <= x1 || left >= x2 + gap ||
          top + height + gap <= y1 || top >= y2 + gap);
        const position = positions.find(clear);
        if (position) [x, y] = position;
        else {
          const all = getCommonBounds(scene);
          [x, y] = phone ? [anchor[0], all[3] + gap] : [all[2] + gap, anchor[1]];
        }
      }
      const preview =
        n.kind === "html"
          ? await api<{ url: string }>(
              "/html/" +
                n.id +
                "/preview?parentOrigin=" +
                encodeURIComponent(location.origin),
            )
          : null;
      const additions =
        n.kind === "html"
          ? restoreElements(
              [
                {
                  id: uuidv4(),
                  type: "embeddable",
                  x,
                  y,
                  width,
                  height,
                  link: preview!.url,
                  customData: { noteId: n.id, kind: "html" },
                  strokeColor: "#9aafa0",
                  version: 1,
                  isDeleted: false,
                },
              ] as any,
              null,
            )
          : reference!.map(element => ({ ...element, x: element.x + x, y: element.y + y }));
      drawing.setActiveTool({ type: "selection" });
      drawing.updateScene({
        elements: [...drawing.getSceneElementsIncludingDeleted(), ...additions],
        appState: { selectedElementIds: Object.fromEntries(additions.map((el: any) => [el.id, true])),
          selectedGroupIds: Object.fromEntries((additions[0]?.groupIds || []).map((id: string) => [id, true])) },
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
      // New references get a readable phone view. A chosen zoom stays chosen;
      // only the new selection is centered. Fit all remains an explicit action.
      frameContent(
        !phone && !manualViewport.current && neighbors.length
          ? [...neighbors, ...additions] : additions,
        manualViewport.current,
      );
    } catch (e: any) {
      setError(e.message);
    }
  }
  function addStickyNote() {
    if (!drawing || !stage.current) return;
    const state = drawing.getAppState();
    const bounds = stage.current.getBoundingClientRect();
    const center = viewportCoordsToSceneCoords(
      {
        clientX: bounds.left + bounds.width / 2,
        clientY: bounds.top + bounds.height / 2,
      },
      state,
    );
    const additions = convertToExcalidrawElements([
      {
        type: "rectangle",
        x: center.x - 180,
        y: center.y - 110,
        width: 360,
        height: 220,
        roughness: 0,
        strokeWidth: 1,
        backgroundColor: theme === "dark" ? "#3b341e" : "#fef5d4",
        strokeColor: theme === "dark" ? "#d9b752" : "#d4a62a",
        roundness: null,
        customData: { kansoSticky: true },
        label: { text: "便條貼", fontSize: 20, fontFamily: 2, textAlign: "left", verticalAlign: "top",
          strokeColor: theme === "dark" ? "#f2de9b" : "#5c4813" },
      },
    ] as any);
    drawing.setActiveTool({ type: "selection" });
    drawing.updateScene({
      elements: [...drawing.getSceneElementsIncludingDeleted(), ...additions],
      appState: { selectedElementIds: { [additions[0].id]: true } },
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    });
    focusCanvas();
  }
  async function addGraph() {
    const relNames: Record<string, string> = {
      related: "相關",
      references: "引用",
      prerequisite: "先備",
      explains: "解釋",
      example_of: "範例",
      depends_on: "依賴",
    };
    try {
      setError("");
      const params = new URLSearchParams({ presentation: "canvas", limit: "30", exclude: note.id });
      if (source) {
        params.set("root", source.noteId);
        params.set("depth", "1");
      }
      const graph = await api<{ nodes: Note[]; edges: any[] }>("/graph?" + params);
      if (!graph.edges.length) {
        setError(source ? "這篇筆記還沒有關聯。" : "目前沒有可插入的關聯。");
        return;
      }
      const known = graph.nodes;
      const additions: any[] = [];
      const prefix = "doc-" + uuidv4().slice(0, 6) + "-";
      const right = drawing
        .getSceneElements()
        .reduce(
          (edge: number, el: any) => Math.max(edge, el.x + el.width + 40),
          0,
        );
      known.forEach((n, i) => {
        const x = right + (i % 5) * 240,
          y = Math.floor(i / 5) * 160;
        additions.push({
          id: prefix + n.id,
          type: "rectangle",
          x,
          y,
          width: 210,
          height: 110,
          backgroundColor: theme === "dark" ? "#21322a" : "#edf6f2",
          strokeColor: theme === "dark" ? "#5ec299" : "#2d7d60",
          link: "/?note=" + n.id,
          customData: { noteId: n.id, graph: true },
          roughness: 0,
          strokeWidth: 1,
          label: { text: n.title, fontSize: 16, fontFamily: 2 },
        });
      });
      const indexed = new Map(known.map((n, i) => [n.id, i]));
      for (const e of graph.edges) {
        const a = indexed.get(e.source),
          b = indexed.get(e.target);
        if (a === undefined || b === undefined) continue;
        const ax = right + (a % 5) * 240 + 105,
          ay = Math.floor(a / 5) * 160 + 110,
          bx = right + (b % 5) * 240 + 105,
          by = Math.floor(b / 5) * 160;
        const edgeLabel = e.label || relNames[e.type] || e.type;
        additions.push({
          type: "arrow",
          start: { id: prefix + e.source },
          end: { id: prefix + e.target },
          customData: { relationType: e.type },
          roughness: 0,
          x: ax,
          y: ay,
          points: [
            [0, 0],
            [bx - ax, by - ay],
          ],
          strokeColor: theme === "dark" ? "#7ea897" : "#6c877c",
          ...(edgeLabel ? { label: { text: edgeLabel, fontSize: 13, fontFamily: 2 } } : {}),
        });
      }
      const graphElements = convertToExcalidrawElements(additions);
      drawing.updateScene({
        elements: [
          ...drawing.getSceneElementsIncludingDeleted(),
          ...graphElements,
        ],
        appState: { selectedElementIds: {} },
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
      manualViewport.current = false;
      drawing.scrollToContent(graphElements, {
        fitToViewport: true,
        viewportZoomFactor: 0.82,
        maxZoom: 1,
      });
      focusCanvas();
    } catch (e: any) {
      setError(e.message);
    }
  }
  return (
    <section className={"canvas-editor" + (readingMode ? " canvas-reading" : "") + (drawingTools ? " drawing-tools-open" : "") + (sourceAction ? " has-source" : "")}>
      <div className="canvas-tools">
        {readingMode && <button className="canvas-exit-reading" type="button" aria-label="返回白板" title="返回白板" onClick={onLeaveReadFocus}><ArrowLeft size={17}/><span>白板</span></button>}
        <button className="canvas-insert-note" onClick={() => setPicker(true)} disabled={!drawing} title="插入筆記" aria-label="插入筆記">
          <FilePlus2 size={16}/><span>插入筆記</span>
        </button>
        <details name={`canvas-tools-${note.id}`} className="canvas-add-menu">
          <summary className="icon-button" aria-label="新增白板物件" title="新增白板物件"><Plus size={17}/></summary>
          <div className="popover-menu">
            <button onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); addStickyNote(); }} disabled={!drawing}><StickyNote size={16}/>便條貼</button>
            <button onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); void addGraph(); }} disabled={!drawing}><Network size={16}/>{source ? "插入關聯圖" : "插入圖譜"}</button>
          </div>
        </details>
        <button className="canvas-fit-all" type="button" aria-label="顯示全部內容" title="顯示全部內容" disabled={!drawing} onClick={() => {
          manualViewport.current = false;
          if (drawing) frameContent(drawing.getSceneElements());
        }}><Scan size={17}/></button>
        <details name={`canvas-tools-${note.id}`} className="canvas-add-menu canvas-zoom-menu" onKeyDown={event => {
          if (event.key === "Escape") { event.currentTarget.open = false; event.currentTarget.querySelector("summary")?.focus(); event.stopPropagation(); }
        }}>
          <summary className="icon-button" aria-label={`畫布縮放：${zoomPercent}%`} title="縮放">{zoomPercent}%</summary>
          <div className="popover-menu">
            <button disabled={!drawing || zoomPercent >= 3000} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); changeZoom(drawing.getAppState().zoom.value + 0.1); }}><Plus size={16}/>放大</button>
            <button disabled={!drawing || zoomPercent <= 10} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); changeZoom(drawing.getAppState().zoom.value - 0.1); }}><Minus size={16}/>縮小</button>
            <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); changeZoom(1); }}>100% 實際大小</button>
            <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); manualViewport.current = false; frameContent(drawing.getSceneElements()); }}><Scan size={16}/>顯示全部內容</button>
          </div>
        </details>
        <button className="canvas-read-source" type="button" aria-label={hasSelection ? "聚焦所選內容" : "聚焦所選卡片"} title={hasSelection ? "聚焦所選內容" : "聚焦所選卡片"} disabled={!drawing || (!hasSelection && !sourceAction)} onClick={readSelectedContent}><BookOpen size={17}/><span>聚焦</span></button>
        <button className="canvas-drawing-toggle" type="button" aria-label={drawingTools ? "收合繪圖工具" : "展開繪圖工具"} title="繪圖工具" aria-pressed={drawingTools}
          onClick={() => setDrawingTools(value => !value)}><PencilRuler size={17}/><span>繪圖</span></button>
        <details name={`canvas-tools-${note.id}`} className="canvas-add-menu canvas-actions-menu" onKeyDown={event => {
          if (event.key === "Escape") { event.currentTarget.open = false; event.currentTarget.querySelector("summary")?.focus(); event.stopPropagation(); }
        }}>
          <summary className="icon-button" aria-label="白板檔案與操作" title="白板檔案與操作"><MoreHorizontal size={17}/></summary>
          <div className="popover-menu">
            {!readingMode && <div className="canvas-mobile-actions">
              <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); addStickyNote(); }}><StickyNote size={16}/>便條貼</button>
              <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); void addGraph(); }}><Network size={16}/>{source ? "插入關聯圖" : "插入圖譜"}</button>
            </div>}
            <button type="button" onClick={event => {
              event.currentTarget.closest("details")?.removeAttribute("open");
              if (drawing && !drawing.getSceneElementsIncludingDeleted().length) nativeImport.current?.click();
              else document.getElementById("workspace-import-files")?.click();
            }}><Upload size={16}/>匯入白板檔案</button>
            <NoteExportMenu note={note} onCanvasExport={exportCanvas} busy={!drawing || exporting} inline/>


            {readingMode && <>
              <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); manualViewport.current = false; frameContent(drawing.getSceneElements()); }}><Scan size={16}/>顯示全部內容</button>
              <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); onLeaveReadFocus?.(); setDrawingTools(true); }}><PencilRuler size={16}/>繪圖工具</button>
              <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); setPicker(true); }}><FilePlus2 size={16}/>插入筆記</button>
              <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); addStickyNote(); }}><StickyNote size={16}/>便條貼</button>
              <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); void addGraph(); }}><Network size={16}/>{source ? "插入關聯圖" : "插入圖譜"}</button>
            </>}
            <button disabled={!drawing} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); openCanvasMenu(); }}>物件操作</button>

          </div>
        </details>
        {sourceAction && <button className="canvas-open-source" onClick={() => onOpenNote(sourceAction.noteId, sourceAction.blockId)}
          title={notes.find(n => n.id === sourceAction.noteId)?.title} aria-label="開啟原筆記"><ArrowUpRight size={16}/><span>原筆記</span></button>}
      </div>
      <input ref={nativeImport} type="file" hidden accept=".excalidraw,application/vnd.excalidraw+json" onChange={event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) void importEmptyCanvas(file);
      }}/>
      {picker && (
        <CanvasNotePicker
          notes={notes}
          canvasId={note.id}
          notebookId={note.notebook_id}
          onPick={addDocument}
          onClose={() => setPicker(false)}
        />
      )}
      {error && (
        <div role="alert" className="inline-error">
          {error}
        </div>
      )}
      <div className="canvas-stage" ref={stage}
        onPointerDownCapture={() => {
          if (!drawing) return;
          const state = drawing.getAppState();
          pointerViewport.current = { scrollX: state.scrollX, scrollY: state.scrollY, zoom: state.zoom.value };
        }}
        onPointerUpCapture={finishViewportGesture}
        onPointerCancelCapture={finishViewportGesture}
        onWheelCapture={event => { if (event.target instanceof HTMLCanvasElement) manualViewport.current = true; }}
        onClickCapture={event => { if ((event.target as Element).closest(".zoom-actions")) manualViewport.current = true; }}
        onKeyDownCapture={event => {
          // Native radio keys belong to the focused setting, not the canvas's
          // Space-to-pan / arrow-to-move shortcuts.
          if (event.target instanceof HTMLInputElement && event.target.type === "radio"
            && [" ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
            event.stopPropagation();
            return;
          }
          if (["+", "-", "="].includes(event.key) && !(event.target as Element).closest("input,textarea,[contenteditable=true]")) manualViewport.current = true;
        }}
        onKeyUpCapture={event => {
          if (event.target instanceof HTMLInputElement && event.target.type === "radio"
            && [" ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) event.stopPropagation();
        }}
        onKeyDown={event => {
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
          if ((event.target as Element).closest("input,textarea,[contenteditable=true]")) return;
          event.preventDefault(); event.stopPropagation(); openCanvasMenu();
        }
      }}>
        <CanvasToolScroll stage={stage} enabled={ready && drawingTools} />
        {ready ? (
          <Excalidraw
            excalidrawAPI={setDrawing}
            initialData={initial.current}
            onChange={changed}
            onLibraryChange={(items) => setLocalPreference(libraryKey, JSON.stringify(items))}
            onPointerUpdate={(payload) => {
              session.provider.awareness?.setLocalStateField("pointer", payload.pointer);
              session.provider.awareness?.setLocalStateField("button", payload.button);
            }}
            theme={theme}
            zenModeEnabled={!drawingTools}
            langCode="zh-TW"
            validateEmbeddable={(link) => {
              try {
                return (
                  new URL(link).origin ===
                  new URL(previewOrigin || location.origin).origin
                );
              } catch {
                return false;
              }
            }}
            renderEmbeddable={(el) =>
              el.customData?.kind === "html" ? (
                <HtmlPreview
                  noteId={String(el.customData.noteId)}
                  title={
                    notes.find((n) => n.id === el.customData?.noteId)?.title ||
                    "HTML 教材"
                  }
                  revision={
                    notes.find((n) => n.id === el.customData?.noteId)
                      ?.updated_at
                  }
                  style={{
                    width: "100%",
                    height: "100%",
                    border: 0,
                    background: "white",
                  }}
                />
              ) : null
            }
            onLinkOpen={(el, event) => {
              const id =
                el.customData?.noteId ||
                new URL(el.link || "", location.origin).searchParams.get(
                  "note",
                );
              if (id) {
                event.preventDefault();
                onOpenNote(String(id), el.customData?.blockId || undefined);
              }
            }}
            UIOptions={{
              canvasActions: {
                loadScene: false,
                saveToActiveFile: false,
                export: { saveFileToDisk: true },
              },
            }}
          />
        ) : (
          <div className="loading-surface">開啟白板…</div>
        )}
      </div>
    </section>
  );
}
