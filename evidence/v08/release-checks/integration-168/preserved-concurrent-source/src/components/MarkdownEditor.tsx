import { createPortal } from "react-dom";
import { setLocalPreference } from "../lib/localPreference";
import { MoreHorizontal, CodeXml, Copy, Clipboard, Scissors, Trash2, Undo2, Redo2, Bold, Italic, List, Paperclip, Pencil, Check } from "lucide-react";
import { ContextMenu, useContextMenu, type ContextMenuItem } from "./ContextMenu";
import { copyText } from "../lib/copyText";
import { useTextPaste } from "./TextPasteDialog";
import "./editor-context-menus.css";
import { uuidv4 } from "lib0/random";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EditorView, basicSetup } from "codemirror";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { keymap, placeholder } from "@codemirror/view";
import * as Y from "yjs";
import { autocompletion, type CompletionContext } from "@codemirror/autocomplete";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { yCollab, ySyncFacet, yUndoManagerKeymap, type YRange } from "y-codemirror.next";
import { Marked } from "marked";
import { agentMarkdownForDisplay, markedAgentMarkdown } from "../lib/agentMarkdown";
import MarkdownPreview from "./MarkdownPreview";
import MarkdownToolbar from "./MarkdownToolbar";
import { liveMarkdown, parseWiki, refreshMarkdownPresentation } from "../lib/markdownLive";
import { markdownTaskLinks } from "../lib/markdownTaskLinks";
import { decorateMarkdownTasks, noteTaskOpenEvent } from "../lib/noteTaskLinks";
import { taskLocalEvent } from "../lib/taskSync";
import { markdownMathExtensions } from "../../shared/markdown-math.mjs";
import { inlineFormat, lineFormat } from "../lib/markdownActions";
import { useMarkdownAttachments } from "../lib/markdownAttachments";
import "./MarkdownEditor.css";
import { kansoCodeHighlight } from "../lib/codeHighlight";
import {
  markdownHeadingEvent,
  type OutlineHeading,
} from "../lib/documentOutline";
import { useCollabSession } from "../lib/collab";
import { api, type Note } from "../lib/api";
type Mode = "edit" | "source" | "split" | "preview";
const mathExtensions = markdownMathExtensions.map(extension => ({
  ...extension,
  renderer(token: { text?: string }) {
    return formulaPlaceholder(token.text || "", extension.name === "blockMath");
  },
}));
function formulaPlaceholder(value: string, display: boolean) {
  const tag = display ? "div" : "span";
  return "<" + tag + ' data-kanso-equation>' + value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;") + "</" + tag + ">";
}
const markdownRenderer = new Marked({
  walkTokens: markedAgentMarkdown,
  extensions: mathExtensions,
  renderer: {
    checkbox({ checked }) {
      return '<input data-kanso-task-checkbox disabled type="checkbox"' + (checked ? " checked" : "") + ">";
    },
    paragraph({ tokens }) {
      return `<p data-kanso-paragraph>${this.parser.parseInline(tokens)}</p>\n`;
    },
    heading({ depth, tokens }) {
      return `<h${depth} data-kanso-heading>${this.parser.parseInline(tokens)}</h${depth}>\n`;
    },
  },
});

function indexHeadings(source: string, parsed: Document): OutlineHeading[] {
  const paragraphs = Array.from(parsed.body.querySelectorAll<HTMLElement>(":scope > p[data-kanso-paragraph]"));
  let paragraph = 0, offset = 0;
  for (const token of markdownRenderer.lexer(source)) {
    if (token.type === "paragraph" && paragraphs[paragraph]) paragraphs[paragraph++].id = "kanso-md-pos-" + offset;
    offset += token.raw.length;
  }
  const elements = Array.from(
    parsed.body.querySelectorAll<HTMLElement>("[data-kanso-heading]"),
  );
  if (!elements.length) return [];
  const headings: OutlineHeading[] = [];
  let index = 0;
  markdownLanguage.parser.parse(source).iterate({
    enter(node) {
      if (!/^(ATX|Setext)Heading[1-6]$/.test(node.name)) return;
      const el = elements[index++];
      if (!el) return false;
      el.id = "kanso-md-pos-" + node.from;
      el.tabIndex = -1;
      const title = el.textContent?.trim();
      if (title)
        headings.push({ id: el.id, level: Number(el.tagName.slice(1)), title });
      return false;
    },
  });
  return headings;
}

function readPosition(id: string): {
  source: number;
  preview: number;
  mode: Mode;
  selection?: YRange;
} {
  const remembered = localStorage.getItem("kanso-md-mode");
  const fallback: Mode = ["edit", "source", "split", "preview"].includes(remembered || "") ? remembered as Mode : "edit";
  try {
    const saved = JSON.parse(
      localStorage.getItem("kanso-md-reading-" + id) || "{}",
    );
    return {
      source: Number(saved.source) || 0,
      preview: Number(saved.preview) || 0,
      selection: saved.selection,
      mode: ["edit", "source", "split", "preview"].includes(saved.mode)
        ? saved.mode
        : fallback,
    };
  } catch {
    return { source: 0, preview: 0, mode: fallback };
  }
}

type Props = {
  note: Note;
  jump?: { id: string; block: string } | null;
  notes?: Note[];
  theme?: "light" | "dark";
  onChange?: (text: string) => void;
  onOutlineChange?: (headings: OutlineHeading[]) => void;
  onOpenNote?: (id: string, block?: string) => void;
  readingSize?: number;
  toolbarHost?: HTMLElement | null;
};
export default function MarkdownEditor({
  note,
  jump,
  notes = [],
  theme = "light",
  onChange,
  onOutlineChange,
  onOpenNote,
  readingSize,
  toolbarHost,
}: Props) {
  const session = useCollabSession(note.id, note.yjs_state);
  const attachments = useMarkdownAttachments(note.id, session.doc);
  const fileInput = useRef<HTMLInputElement>(null);
  function dropAttachments(event: DragEvent, editor: EditorView) {
    if (!event.dataTransfer?.files.length) return false;
    const at = editor.posAtCoords({ x: event.clientX, y: event.clientY }, false);
    attachments.queue.attach(event.dataTransfer.files, editor, at);
    return true;
  }
  const host = useRef<HTMLDivElement>(null),
    view = useRef<EditorView | null>(null);
  const [narrow, setNarrow] = useState(() => matchMedia("(max-width:760px)").matches);
  const phoneCourse = narrow && (note.source || note.content?.source)?.provider === "coursehub";
  useEffect(() => {
    const media = matchMedia("(max-width:760px)");
    const changed = () => setNarrow(media.matches);
    media.addEventListener("change", changed);
    return () => media.removeEventListener("change", changed);
  }, []);
  const initial = useMemo(() => readPosition(note.id), [note.id]);
  const position = useRef(initial);
  const frame = useRef<HTMLIFrameElement>(null);
  const [mode, setMode] = useState<Mode>(phoneCourse ? "preview" : initial.mode);
  const courseModeTarget = useRef<number | null>(null);
  useEffect(() => { if (phoneCourse) setMode("preview"); }, [phoneCourse, note.id]);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const chooseMode = (next: Mode) => {
    if (phoneCourse && next !== mode) {
      if (mode === "preview") {
        const element = Array.from(frame.current?.contentDocument?.querySelectorAll<HTMLElement>('[id^="kanso-md-pos-"]') || [])
          .find(item => item.getBoundingClientRect().height > 0 && item.getBoundingClientRect().bottom > 12);
        if (element) courseModeTarget.current = Number(element.id.slice("kanso-md-pos-".length));
      } else if (view.current) {
        const editor = view.current, top = editor.scrollDOM.getBoundingClientRect().top + 12;
        const line = Array.from(editor.contentDOM.querySelectorAll<HTMLElement>(".cm-line"))
          .find(item => item.getBoundingClientRect().height > 0 && item.getBoundingClientRect().bottom > top && item.textContent?.trim());
        if (line) courseModeTarget.current = editor.state.doc.lineAt(editor.posAtDOM(line)).from;
      }
      if (next === "preview") setHtml(null);
    } else setLocalPreference("kanso-md-mode", next);
    setMode(next);
  };
  const liveConfig = useMemo(() => new Compartment(), [session]);
  const [editorView, setEditorView] = useState<EditorView | null>(null);
  const [undoManager, setUndoManager] = useState<Y.UndoManager | null>(null);
  const openNote = useRef(onOpenNote);
  openNote.current = onOpenNote;
  const [html, setHtml] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState("");
  const renderAgain = useRef<(() => void) | null>(null);
  const previewVisible = mode === "split" || mode === "preview";
  const wantsPreview = useRef(previewVisible);
  wantsPreview.current = previewVisible;
  const handled = useRef<typeof jump>(null);
  const openAnchor = useCallback((doc: Document) => {
    const editor = view.current;
    if (mode === "preview" && courseModeTarget.current !== null) {
      const offset = courseModeTarget.current;
      const target = doc.getElementById("kanso-md-pos-" + offset) || Array.from(doc.querySelectorAll<HTMLElement>('[id^="kanso-md-pos-"]'))
        .filter(item => Number(item.id.slice("kanso-md-pos-".length)) <= offset).at(-1);
      if (target) { target.scrollIntoView({ block: "start" }); courseModeTarget.current = null; return; }
    }
    if (!editor || !jump || handled.current === jump) return;
    const name = jump.block.trim();
    if (/^line:\d+$/.test(name)) {
      const line = editor.state.doc.line(Math.max(1, Math.min(editor.state.doc.lines, Number(name.slice(5)))));
      if (mode !== "preview")
        editor.dispatch({ selection: { anchor: line.from }, effects: EditorView.scrollIntoView(line.from, { y: "center" }) });
      if (mode === "preview" || mode === "split") {
        let target = doc.getElementById("kanso-md-pos-" + line.from);
        if (!target) {
          const snippet = line.text.trim().replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, name, label) => label || name);
          const html = markdownRenderer.parse(snippet, { async: false });
          const plain = new DOMParser().parseFromString(html, "text/html").body.textContent?.replace(/\s+/g, " ").trim();
          if (plain) {
            const elements = Array.from(doc.querySelectorAll<HTMLElement>("p,li,pre,td,th,blockquote,h1,h2,h3,h4,h5,h6"));
            const text = (el: HTMLElement) => el.textContent?.replace(/\s+/g, " ").trim();
            target = elements.find(el => text(el) === plain) || elements.find(el => text(el)?.includes(plain)) || null;
          }
        }
        if (!target) return;
        target.scrollIntoView({ block: "center" });
      }
      handled.current = jump;
      return;
    }
    let target = doc.getElementById(name) || undefined;
    let offset: number | undefined;
    if (target) {
      const positioned = target.closest<HTMLElement>('[id^="kanso-md-pos-"]');
      if (positioned) offset = Number(positioned.id.slice("kanso-md-pos-".length));
      if (offset === undefined) {
        markdownLanguage.parser.parse(editor.state.doc.toString()).iterate({
          enter(node) {
            if (offset !== undefined || ["FencedCode", "CodeBlock", "InlineCode"].includes(node.name)) return false;
            if (node.name !== "HTMLTag" && node.name !== "HTMLBlock") return;
            const fragment = new DOMParser().parseFromString(editor.state.sliceDoc(node.from, node.to), "text/html");
            if (fragment.getElementById(name)) offset = node.from;
            return false;
          },
        });
      }
    } else if (name.startsWith("^")) {
      target = Array.from(doc.querySelectorAll<HTMLElement>("p,li,blockquote,td")).find((el) => {
        const last = el.textContent?.trim().split(/\s+/).at(-1);
        return last === name && !el.closest("pre,code");
      });
      if (target) {
        markdownLanguage.parser.parse(editor.state.doc.toString()).iterate({
          enter(node) {
            if (["FencedCode", "CodeBlock", "InlineCode"].includes(node.name)) return false;
            if (offset === undefined && node.name === "Paragraph" && editor.state.sliceDoc(node.from, node.to).trim().split(/\s+/).at(-1) === name) offset = node.from;
          },
        });
      }
    } else {
      const parts = name.toLocaleLowerCase().split("#").map((part) => part.trim());
      const parents: { level: number; title: string }[] = [];
      for (const el of doc.querySelectorAll<HTMLElement>("[data-kanso-heading]")) {
        const level = Number(el.tagName.slice(1));
        while (parents.length && parents.at(-1)!.level >= level) parents.pop();
        parents.push({ level, title: el.textContent?.trim().toLocaleLowerCase() || "" });
        if (el.id === name || (parents.length >= parts.length && parts.every((p, i) => p === parents[parents.length - parts.length + i].title))) {
          target = el; offset = Number(el.id.slice("kanso-md-pos-".length)); break;
        }
      }
    }
    if (!target) return;
    if (mode !== "preview" && offset !== undefined && Number.isInteger(offset))
      editor.dispatch({ selection: { anchor: offset }, effects: EditorView.scrollIntoView(offset, { y: "start" }) });
    if (mode === "split" || mode === "preview") target.scrollIntoView({ block: "start" });
    handled.current = jump;
  }, [jump, mode]);
  const renderTaskLinks = useCallback((doc: Document) => {
    decorateMarkdownTasks(note.id, session.doc, doc, taskId => frame.current?.dispatchEvent(new CustomEvent(noteTaskOpenEvent, { bubbles: true, detail: { taskId } })));
  }, [note.id, session]);
  const previewRendered = useCallback((doc: Document) => {
    openAnchor(doc);
    renderTaskLinks(doc);
  }, [openAnchor, renderTaskLinks]);
  useEffect(() => {
    const refresh = () => { if (frame.current?.contentDocument) renderTaskLinks(frame.current.contentDocument); };
    window.addEventListener(taskLocalEvent, refresh);
    return () => window.removeEventListener(taskLocalEvent, refresh);
  }, [renderTaskLinks]);
  const jumpToAnchor = useRef(openAnchor);
  jumpToAnchor.current = openAnchor;
  const outlineCallback = useRef(onOutlineChange);
  outlineCallback.current = onOutlineChange;
  position.current.mode = mode;
  useEffect(() => {
    const save = () => {
      const state = view.current?.state;
      if (state) position.current.selection = state.facet(ySyncFacet).toYRange(state.selection.main);
      setLocalPreference("kanso-md-reading-" + note.id, JSON.stringify(position.current));
    };
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [note.id]);
  useEffect(() => {
    const reveal = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const offset = Number(id.slice("kanso-md-pos-".length));
      const editor = view.current;
      if (
        !editor ||
        !Number.isInteger(offset) ||
        offset < 0 ||
        offset > editor.state.doc.length
      )
        return;
      if (mode !== "preview") {
        editor.dispatch({
          selection: { anchor: offset },
          effects: EditorView.scrollIntoView(offset, {
            y: "start",
            yMargin: 16,
          }),
        });
        editor.focus();
      }
      if (mode === "split" || mode === "preview") {
        const target = frame.current?.contentDocument?.getElementById(id);
        target?.scrollIntoView({ block: "start" });
        if (mode === "preview") target?.focus({ preventScroll: true });
      }
    };
    window.addEventListener(markdownHeadingEvent, reveal);
    return () => window.removeEventListener(markdownHeadingEvent, reveal);
  }, [mode]);
  const liveExtensions = () => [
    EditorView.contentAttributes.of({ "aria-label": modeRef.current === "edit" ? "Markdown 內容" : "Markdown 原始碼" }),
    ...(modeRef.current === "edit" ? liveMarkdown({
      resolveWiki: name => resolved.current.get(name) || noteIndex.current.find(item => item.title === name || item.id === name),
      onOpenNote: (id, block) => openNote.current?.(id, block),
    }) : []),
  ];
  useEffect(() => {
    const editor = view.current;
    if (editor) {
      editor.dispatch({ effects: liveConfig.reconfigure(liveExtensions()) });
      editor.requestMeasure();
      if (mode !== "preview" && courseModeTarget.current !== null) {
        const offset = Math.min(editor.state.doc.length, courseModeTarget.current);
        courseModeTarget.current = null;
        editor.dispatch({ selection: { anchor: offset }, effects: EditorView.scrollIntoView(offset, { y: "start", yMargin: 12 }) });
      }
    }
  }, [mode]);
  const callback = useRef(onChange);
  callback.current = onChange;
  const noteIndex = useRef(notes);
  noteIndex.current = notes;
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const resolved = useRef(new Map<string, { id: string; title: string }>());
  const resolvedBlocks = useRef(new Map<string, { noteId: string; blockId: string; title: string; label: string }>());
  useEffect(() => {
    let active = true,
      timer: ReturnType<typeof setTimeout>,
      generation = 0;
    let request: AbortController | undefined;
    let history: Y.UndoManager | undefined;
    const text = session.doc.getText("markdown");
    const refresh = () => {
      const current = ++generation;
      clearTimeout(timer);
      request?.abort();
      const controller = new AbortController();
      request = controller;
      const render = async () => {
        const source = text.toString();
        const parsed = new DOMParser().parseFromString(await markdownRenderer.parse(agentMarkdownForDisplay(source)), "text/html");
        if (!active || current !== generation) return;
        if (!wantsPreview.current && modeRef.current !== "edit") {
          outlineCallback.current?.(indexHeadings(source, parsed));
          callback.current?.(source);
          jumpToAnchor.current(parsed);
          setPreviewError("");
          return;
        }
        const failedLinks: string[] = [];
        const walker = parsed.createTreeWalker(parsed.body, NodeFilter.SHOW_TEXT);
        const tokens: Text[] = [], names = new Set<string>(), ids = new Set<string>();
        while (walker.nextNode()) {
          const node = walker.currentNode as Text, body = node.textContent || "";
          if (node.parentElement?.closest("code,pre,a,script,style") || (!body.includes("[[") && !body.includes("(("))) continue;
          tokens.push(node);
          for (const m of body.matchAll(/\[\[([^\]]+)\]\]/g)) {
            const name = parseWiki(m[1]).name;
            if (name && !resolved.current.has(name)) names.add(name);
          }
          for (const m of body.matchAll(/\(\(([^)\n]+)\)\)/g)) {
            const id = m[1].trim();
            if (id && !resolvedBlocks.current.has(id)) ids.add(id);
          }
        }
        await Promise.all([
          names.size && api<{ resolved: { name: string; id: string; title: string }[] }>(
            "/links/resolve?names=" + encodeURIComponent(JSON.stringify([...names])), { signal: controller.signal },
          ).then(({ resolved: hits }) => { for (const hit of hits) resolved.current.set(hit.name, hit); })
            .catch(() => { failedLinks.push("筆記連結"); }),
          ids.size && api<{ resolved: { id: string; noteId: string; blockId: string; title: string; label: string }[] }>(
            "/blocks/resolve?" + new URLSearchParams({ ids: JSON.stringify([...ids]), note_id: note.id }), { signal: controller.signal },
          ).then(({ resolved: hits }) => { for (const hit of hits) resolvedBlocks.current.set(hit.id, hit); })
            .catch(() => { failedLinks.push("區塊連結"); }),
        ]);
        if (!active || current !== generation) return;
        if (!wantsPreview.current) {
          outlineCallback.current?.(indexHeadings(source, parsed));
          callback.current?.(source);
          jumpToAnchor.current(parsed);
          if ((names.size || ids.size) && view.current)
            view.current.dispatch({ effects: refreshMarkdownPresentation.of() });
          setPreviewError(failedLinks.length ? failedLinks.join("、") + "載入失敗" : "");
          return;
        }
        const equations = parsed.body.querySelectorAll<HTMLElement>("[data-kanso-equation]");
        if (equations.length) {
          const katex = await import("katex");
          for (const equation of equations)
            katex.render(equation.textContent || "", equation, { displayMode: equation.tagName === "DIV", output: "mathml", throwOnError: false });
        }
        for (const node of tokens) {
          const bits = node.textContent!.split(/(\[\[[^\]]+\]\]|\(\([^)\n]+\)\))/g);
          const fragment = parsed.createDocumentFragment();
          for (const bit of bits) {
            const raw = /^\[\[(.*?)\]\]$/.exec(bit)?.[1];
            const wiki = raw ? parseWiki(raw) : null;
            const blockId = /^\(\(([^)\n]+)\)\)$/.exec(bit)?.[1].trim();
            const block = blockId ? resolvedBlocks.current.get(blockId) : undefined;
            const target = wiki ? resolved.current.get(wiki.name) || noteIndex.current.find((n) => n.title === wiki.name || n.id === wiki.name) : undefined;
            const id = block?.noteId || target?.id;
            if (!id) { fragment.append(parsed.createTextNode(bit)); continue; }
            const anchor = parsed.createElement("a"), params = new URLSearchParams({ note: id });
            if (blockId || wiki?.block) params.set("block", block?.blockId || blockId || wiki!.block);
            anchor.href = "/?" + params;
            anchor.target = "_top";
            anchor.textContent = block?.label || block?.title || wiki?.label || target!.title;
            fragment.append(anchor);
          }
          node.replaceWith(fragment);
        }
        if (!active || current !== generation) return;
        outlineCallback.current?.(indexHeadings(source, parsed));
        callback.current?.(source);
        const diagrams = Array.from(
          parsed.querySelectorAll("code.language-mermaid"),
        );
        if (diagrams.length) {
          const { default: m } = await import("mermaid");
          m.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: themeRef.current === "dark" ? "dark" : "neutral",
            suppressErrorRendering: true,
          });
          for (const code of diagrams) {
            if (!active || current !== generation) return;
            try {
              const diagram = await m.render(
                "md-" + uuidv4(),
                code.textContent || "",
              );
              const holder = parsed.createElement("div");
              holder.className = "mermaid-diagram";
              holder.innerHTML = diagram.svg;
              code.parentElement?.replaceWith(holder);
            } catch (reason) {
              const message = parsed.createElement("p");
              const line = reason instanceof Error && reason.message.match(/line\s+(\d+)/i)?.[1];
              message.setAttribute("role", "alert");
              message.textContent = line ? "Mermaid 圖表第 " + line + " 行有語法錯誤" : "無法解析 Mermaid 圖表";
              code.parentElement?.before(message);
            }
          }
        }
        for (const bad of parsed.body.querySelectorAll(
          "script, iframe, object, embed, applet, base, form, meta[http-equiv='refresh']",
        )) {
          bad.remove();
        }
        for (const el of parsed.body.querySelectorAll("*")) {
          if (el.closest(".mermaid-diagram")) continue;
          for (const attr of Array.from(el.attributes)) {
            const attrName = attr.name.toLowerCase();
            if (attrName.startsWith("on") || attrName === "srcdoc") {
              el.removeAttribute(attr.name);
              continue;
            }
            if (["href", "src", "action", "formaction"].includes(attrName)) {
              const cleaned = attr.value.replace(/[\u0000-\u001f\s]+/g, "").toLowerCase();
              if (cleaned.startsWith("javascript:") || cleaned.startsWith("vbscript:"))
                el.removeAttribute(attr.name);
            }
          }
        }
        if (active && current === generation) {
          setHtml(parsed.body.innerHTML);
          setPreviewError(failedLinks.length ? failedLinks.join("、") + "載入失敗" : "");
        }
      };
      timer = setTimeout(() => {
        void render().catch((reason) => {
          if (active && current === generation) setPreviewError(reason instanceof Error ? reason.message : "無法顯示 Markdown 預覽");
        });
      }, 180);
    };
    renderAgain.current = refresh;
    const metadata = (event: Event) => {
      const n = (event as CustomEvent).detail;
      let changed = false;
      for (const [id, block] of resolvedBlocks.current) {
        if (block.noteId === n.id) { resolvedBlocks.current.delete(id); changed = true; }
      }
      for (const [name, target] of resolved.current)
        if (target.id === n.id) {
          resolved.current.set(name, { ...target, title: n.title });
          changed = true;
        }
      if (
        changed ||
        Array.from(
          text.toString().matchAll(/\[\[([^\]]+)\]\]/g),
          (m) => parseWiki(m[1]).name,
        ).includes(n.title)
      )
        refresh();
    };
    const rememberSource = () => {
      if (view.current?.scrollDOM.clientHeight)
        position.current.source = view.current.scrollDOM.scrollTop;
    };
    const wikiCompletion = (context: CompletionContext) => {
      const match = context.matchBefore(/\[\[[^\]\n]*$/);
      if (!match) return null;
      const needle = match.text.slice(2).trim().toLocaleLowerCase();
      const candidates = noteIndex.current
        .filter((n) => !n.trashed && (!needle || n.title.toLocaleLowerCase().includes(needle)))
        .slice(0, 15);
      if (!candidates.length) return null;
      return {
        from: match.from + 2,
        options: candidates.map((n) => ({
          label: n.title,
          detail: n.excerpt?.slice(0, 42) || "",
          apply: n.title + "]]",
        })),
      };
    };
    window.addEventListener("kanso:note", metadata);
    session.ready.then(() => {
      if (!active || !host.current) return;
      history = new Y.UndoManager(text);
      setUndoManager(history);
      view.current = new EditorView({
        doc: text.toString(),
        extensions: [
          Prec.high(EditorView.domEventHandlers({ drop: dropAttachments })),
          basicSetup,
          kansoCodeHighlight,
          markdown({ base: markdownLanguage }),
          autocompletion({ override: [wikiCompletion] }),
          EditorView.lineWrapping,
          liveConfig.of(liveExtensions()),
          placeholder("開始寫筆記…"),
          Prec.high(keymap.of([
            ...yUndoManagerKeymap,
            { key: "Mod-b", run: editor => { history!.stopCapturing(); inlineFormat(editor, "**", "粗體文字"); history!.stopCapturing(); return true; } },
            { key: "Mod-i", run: editor => { history!.stopCapturing(); inlineFormat(editor, "*", "斜體文字"); history!.stopCapturing(); return true; } },
          ])),
          EditorState.transactionFilter.of(transaction => {
            if (transaction.isUserEvent("input.replace")) history!.stopCapturing();
            return transaction;
          }),
          yCollab(text, session.provider.awareness, { undoManager: history }),
          markdownTaskLinks(note.id, session.doc),
          EditorView.updateListener.of(update => {
            if (update.transactions.some(transaction => transaction.isUserEvent("input.replace"))) history!.stopCapturing();
          }),
          EditorView.theme({
            "&": {
              height: "100%",
              backgroundColor: "var(--surface)",
              color: "var(--text)",
            },
            ".cm-scroller": {
              fontFamily: "var(--font-mono)",
              fontSize: "14px",
            },
            ".cm-gutters": {
              backgroundColor: "var(--sidebar)",
              color: "var(--muted)",
              border: "none",
            },
            ".cm-content": { padding: "18px 0", caretColor: "var(--accent)" },
            ".cm-line": { padding: "0 12px" },
            "&.cm-focused": { outline: "none" },
            ".cm-activeLine, .cm-activeLineGutter": {
              background: "var(--selected)",
            },
          }),
        ],
        parent: host.current,
      });
      const editor = view.current;
      if (position.current.selection) {
        try {
          const { anchor, head } = editor.state.facet(ySyncFacet).fromYRange(position.current.selection);
          editor.dispatch({ selection: { anchor, head } });
        } catch {
          // A replacement revision can have different Yjs item IDs.
          delete position.current.selection;
        }
      }
      setEditorView(editor);
      if (!text.length) {
        setMode("edit");
        if (!document.activeElement?.closest("input, textarea, [contenteditable=true], [role=dialog]")) editor.focus();
      }
      editor.requestMeasure({
        read: () => position.current.source,
        write: (top) => {
          editor.scrollDOM.scrollTop = top;
        },
      });
      editor.scrollDOM.addEventListener("scroll", rememberSource, {
        passive: true,
      });
      refresh();
      text.observe(refresh);
    });
    return () => {
      active = false;
      window.removeEventListener("kanso:note", metadata);
      renderAgain.current = null;
      request?.abort();
      clearTimeout(timer);
      if (view.current) {
        text.unobserve(refresh);
        view.current.scrollDOM.removeEventListener("scroll", rememberSource);
        view.current.destroy();
        view.current = null;
      }
      history?.destroy();
      setEditorView(null);
      setUndoManager(null);
    };
  }, [session]);
  useEffect(() => {
    if (view.current) renderAgain.current?.();
  }, [previewVisible, jump, theme]);
  const textMenu = useContextMenu<{ from: number; to: number }>();
  const textPaste = useTextPaste();
  const [menuError, setMenuError] = useState("");
  function openTextMenu(point: { x: number; y: number; trigger?: HTMLElement }, placeCursor = false) {
    const editor = view.current; if (!editor) return;
    if (placeCursor) {
      const pos = editor.posAtCoords(point);
      const selected = editor.state.selection.main;
      if (pos != null && (pos < selected.from || pos > selected.to || selected.empty))
        editor.dispatch({ selection: { anchor: pos } });
    }
    const { from, to } = editor.state.selection.main;
    setMenuError("");
    textMenu.open({ from, to }, { ...point, trigger: point.trigger || editor.contentDOM });
  }
  function editAction(action: (editor: EditorView) => void | Promise<void>) {
    const editor = view.current; if (!editor) return;
    editor.focus();
    try { Promise.resolve(action(editor)).catch(reason => setMenuError(reason.message || "操作失敗，請再試一次")); }
    catch (reason) { setMenuError((reason as Error).message); }
  }
  const hasSelection = Boolean(textMenu.target && view.current && !view.current.state.selection.main.empty);
  const textItems: ContextMenuItem[] = [
    { id: "copy", label: "複製", icon: <Copy size={16}/>, disabled: !hasSelection, onSelect: () => editAction(editor => { const { from, to } = editor.state.selection.main; return copyText(editor.state.sliceDoc(from, to)); }) },
    { id: "cut", label: "剪下", icon: <Scissors size={16}/>, disabled: !hasSelection, onSelect: () => editAction(async editor => {
      const { from, to } = editor.state.selection.main; await copyText(editor.state.sliceDoc(from, to));
      editor.dispatch({ changes: { from, to, insert: "" }, selection: { anchor: from }, userEvent: "delete.cut" }); editor.focus();
    }) },
    { id: "paste", label: "貼上", icon: <Clipboard size={16}/>, onSelect: () => textPaste.request(text => editAction(editor => {
      const { from, to } = editor.state.selection.main;
      editor.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length }, userEvent: "input.paste" }); editor.focus();
    }), files => editAction(editor => attachments.queue.attach(files, editor))) },
    { id: "format", separator: true },
    { id: "bold", label: "粗體", icon: <Bold size={16}/>, onSelect: () => editAction(editor => { inlineFormat(editor, "**", "文字"); }) },
    { id: "italic", label: "斜體", icon: <Italic size={16}/>, onSelect: () => editAction(editor => { inlineFormat(editor, "*", "文字"); }) },
    { id: "paragraph", label: "段落樣式", icon: <List size={16}/>, children: [["", "內文"], ["## ", "標題"], ["- ", "項目清單"], ["1. ", "編號清單"], ["- [ ] ", "待辦清單"], ["> ", "引用"]].map(([prefix, label], i) => ({ id: String(i), label, onSelect: () => editAction(editor => lineFormat(editor, prefix)) })) },
    { id: "duplicate", label: "複製段落", icon: <Copy size={16}/>, onSelect: () => editAction(editor => {
      const selected = editor.state.selection.main, first = editor.state.doc.lineAt(selected.from), last = editor.state.doc.lineAt(selected.empty ? selected.to : selected.to - 1);
      const text = editor.state.sliceDoc(first.from, last.to), insert = "\n" + text;
      editor.dispatch({ changes: { from: last.to, insert }, selection: { anchor: last.to + 1, head: last.to + insert.length }, userEvent: "input" });
    }) },
    { id: "history", separator: true },
    { id: "undo", label: "復原", icon: <Undo2 size={16}/>, disabled: !undoManager?.undoStack.length, onSelect: () => editAction(() => { undoManager?.undo(); }) },
    { id: "redo", label: "重做", icon: <Redo2 size={16}/>, disabled: !undoManager?.redoStack.length, onSelect: () => editAction(() => { undoManager?.redo(); }) },
    { id: "select-all", label: "全選", onSelect: () => editAction(editor => editor.dispatch({ selection: { anchor: 0, head: editor.state.doc.length } })) },
    { id: "delete", label: "刪除所選文字", danger: true, icon: <Trash2 size={16}/>, disabled: !hasSelection, onSelect: () => editAction(editor => { const { from, to } = editor.state.selection.main; editor.dispatch({ changes: { from, to, insert: "" }, selection: { anchor: from }, userEvent: "delete" }); }) },
  ];
  const courseModeButton = <button className="course-reader-edit" aria-label={mode === "preview" ? "編輯" : "完成編輯"} title={mode === "preview" ? "編輯" : "完成編輯"} onClick={() => chooseMode(mode === "preview" ? "edit" : "preview")}>
    {mode === "preview" ? <Pencil size={16}/> : <Check size={16}/>}
    <span>{mode === "preview" ? "編輯" : "完成編輯"}</span>
  </button>;
  return (
    <section className={"markdown-editor mode-" + mode + (phoneCourse ? " course-mobile-reader" : "")}>
      {textPaste.dialog}
      {phoneCourse && mode === "preview" && toolbarHost ? createPortal(courseModeButton, toolbarHost) : <div className={"feature-toolbar" + (phoneCourse ? " course-mobile-toolbar" : "")}>
        {phoneCourse ? courseModeButton : <div className="segmented" aria-label="Markdown 模式">
          <button aria-pressed={mode === "edit"} onClick={() => chooseMode("edit")}>編輯</button>
          <button
            aria-pressed={mode === "preview"}
            onClick={() => chooseMode("preview")}
          >
            預覽
          </button>
        </div>}
        {mode !== "preview" && <>
          <button type="button" className="editor-context-trigger markdown-attach" aria-label="插入附件" title="插入附件" disabled={!editorView}
            onMouseDown={event => event.preventDefault()} onClick={() => fileInput.current?.click()}><Paperclip size={18}/></button>
          <input type="file" hidden multiple ref={fileInput} onChange={event => {
            const files = event.currentTarget.files;
            if (files?.length && view.current) {
              view.current.focus();
              attachments.queue.attach(files, view.current);
            }
            event.currentTarget.value = "";
          }}/>
        </>}
        {mode !== "preview" && <button {...textMenu.bind({ from: 0, to: 0 })} onPointerDown={event => { const selection = view.current?.state.selection.main; if (selection) textMenu.bind({ from: selection.from, to: selection.to }).onPointerDown?.(event); }} type="button" className="editor-context-trigger" aria-label="文字操作" title="文字操作" aria-haspopup="menu" onMouseDown={event => event.preventDefault()} onClick={event => { const box = event.currentTarget.getBoundingClientRect(); openTextMenu({ x: box.left, y: box.bottom, trigger: event.currentTarget }); }}><MoreHorizontal size={18}/></button>}
        {(!phoneCourse || mode !== "preview") && <details className="markdown-mode-menu">
          <summary aria-label="更多編輯模式" title="原始碼與分割檢視"><CodeXml size={18}/>{mode === "source" ? <span>原始碼</span> : mode === "split" ? <span>分割</span> : null}</summary>
          <div className="popover-menu">
            <button aria-pressed={mode === "source"} onClick={event => { chooseMode("source"); event.currentTarget.closest("details")?.removeAttribute("open"); }}>原始碼</button>
            <button aria-pressed={mode === "split"} onClick={event => { chooseMode("split"); event.currentTarget.closest("details")?.removeAttribute("open"); }}>分割</button>
          </div>
        </details>}
      </div>}
      {mode === "edit" && <MarkdownToolbar editor={editorView} history={undoManager} />}
      {attachments.pending > 0 && <div className="markdown-upload-status" role="status">附件上傳中…</div>}
      {attachments.failed.map((batch, index) => <div className="markdown-upload-status" role="alert" key={index}>
        <span>{batch.files.map(file => "「" + file.name + "」").join("、")}上傳失敗</span>
        <button type="button" disabled={!editorView} onClick={() => { if (editorView) attachments.queue.upload(batch, editorView); }}>重試</button>
        <button type="button" onClick={() => attachments.queue.dismiss(batch)}>取消</button>
      </div>)}
      {mode !== "source" && previewError && <div className="inline-error" role="alert">
        {previewError} <button onClick={() => renderAgain.current?.()}>重試</button>
      </div>}
      <div className="markdown-body">
        <div ref={host} className="markdown-source" onPasteCapture={event => {
          if (!view.current || !event.clipboardData.files.length) return;
          event.preventDefault(); event.stopPropagation();
          attachments.queue.attach(event.clipboardData.files, view.current);
        }} onDragOver={event => {
          if (event.dataTransfer.types.includes("Files")) event.preventDefault();
        }} onDrop={event => {
          if (!event.defaultPrevented && view.current && dropAttachments(event.nativeEvent, view.current)) event.preventDefault();
        }} onContextMenu={event => {
          event.preventDefault(); event.stopPropagation(); openTextMenu({ x: event.clientX, y: event.clientY }, true);
        }} onKeyDown={event => {
          if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
          event.preventDefault(); event.stopPropagation();
          const box = view.current?.coordsAtPos(view.current.state.selection.main.head);
          if (box) openTextMenu({ x: box.left, y: box.bottom });
        }}/>
        {textMenu.target && <ContextMenu target={textMenu.target} label="文字操作" items={textItems} onClose={textMenu.close}/>}
        {menuError && <div className="inline-error" role="alert">{menuError}</div>}
        <MarkdownPreview
          frame={frame}
          html={html}
          theme={theme}
          readingSize={readingSize}
          sourceLength={editorView?.state.doc.length}
          position={position}
          visible={previewVisible}
          onOpenNote={onOpenNote}
          onRendered={previewRendered}
        />{" "}
      </div>
    </section>
  );
}
