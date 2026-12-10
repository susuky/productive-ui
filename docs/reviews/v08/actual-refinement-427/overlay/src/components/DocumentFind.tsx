import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { t as uiText, useLocale } from "../lib/i18n";
import { isComposingKey } from "../lib/keyboard";
import { documentReadingTop, scrollDocumentBlockIntoView } from "../lib/documentOutline";
import "./DocumentFind.css";

type Match = { range: Range; block: HTMLElement };

function documentMatches(editor: HTMLElement, query: string): Match[] {
  if (!query) return [];
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches: Match[] = [];
  for (const inline of editor.querySelectorAll<HTMLElement>(".bn-inline-content")) {
    const nodes: Text[] = [];
    const walker = document.createTreeWalker(inline, NodeFilter.SHOW_TEXT);
    let part: Node | null;
    while ((part = walker.nextNode())) nodes.push(part as Text);
    const text = nodes.map(node => node.data).join("");
    for (const found of text.matchAll(new RegExp(escaped, "giu"))) {
      const start = found.index!, end = start + found[0].length;
      const range = document.createRange();
      let offset = 0, started = false;
      for (const node of nodes) {
        const next = offset + node.length;
        if (!started && start < next) { range.setStart(node, start - offset); started = true; }
        if (started && end <= next) { range.setEnd(node, end - offset); break; }
        offset = next;
      }
      const block = inline.closest<HTMLElement>(".bn-block-outer");
      if (started && block) matches.push({ range, block });
    }
  }
  return matches;
}

export default function DocumentFind({ noteId }: { noteId: string }) {
  useLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState(0);
  const [count, setCount] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const matches = useRef<Match[]>([]);
  const current = useRef(0);
  const returnRange = useRef<Range | null>(null);
  const returnElement = useRef<HTMLElement | null>(null);
  const stopReveal = useRef<(() => void) | undefined>(undefined);
  const paintFrame = useRef(0);
  const surface = () => document.querySelector<HTMLElement>('.note-workspace[aria-labelledby="note-tab-' + CSS.escape(noteId) + '"]');
  const editor = () => surface()?.querySelector<HTMLElement>(".bn-editor");

  function rememberSelection() {
    const selection = window.getSelection(), host = editor();
    if (selection?.rangeCount && host?.contains(selection.anchorNode)) {
      returnRange.current = selection.getRangeAt(0).cloneRange();
      returnElement.current = host;
    }
  }

  function close(restoreFocus = true) {
    stopReveal.current?.();
    cancelAnimationFrame(paintFrame.current);
    setOpen(false);
    if (!restoreFocus) return;
    const range = returnRange.current, host = editor();
    if (range?.startContainer.isConnected && host?.contains(range.startContainer)) {
      host.focus({ preventScroll: true });
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    } else {
      (returnElement.current?.isConnected ? returnElement.current : trigger.current)?.focus({ preventScroll: true });
    }
  }

  function show() {
    rememberSelection();
    if (!returnElement.current) returnElement.current = document.activeElement as HTMLElement;
    document.querySelectorAll(".content-toolbar details[open]").forEach(menu => menu.removeAttribute("open"));
    setOpen(true);
    requestAnimationFrame(() => { input.current?.focus({ preventScroll: true }); input.current?.select(); });
  }

  function paint() {
    if (!CSS.highlights) return;
    CSS.highlights.set("kanso-note-find", new Highlight(...matches.current.map(match => match.range)));
    const active = matches.current[current.current];
    const highlight = new Highlight(...(active ? [active.range] : []));
    highlight.priority = 1;
    CSS.highlights.set("kanso-note-find-current", highlight);
  }

  function reveal(index: number) {
    const total = matches.current.length;
    if (!total) return;
    current.current = (index + total) % total;
    setPosition(current.current);
    paint();
    const active = matches.current[current.current], scroller = surface();
    returnRange.current = active.range.cloneRange();
    returnRange.current.collapse(false);
    returnElement.current = editor() || null;
    scroller?.dispatchEvent(new Event("kanso:find-in-note"));
    stopReveal.current?.();
    stopReveal.current = scrollDocumentBlockIntoView(active.block);
    cancelAnimationFrame(paintFrame.current);
    paintFrame.current = requestAnimationFrame(() => {
      stopReveal.current?.();
      if (!scroller || !active.range.startContainer.isConnected) return;
      const box = active.range.getBoundingClientRect();
      const panel = popover.current?.getBoundingClientRect();
      const top = Math.max(documentReadingTop(scroller), panel?.bottom || 0) + 22;
      scroller.scrollTop += box.top - top;
    });
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (isComposingKey(event) || !event.key) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f" && !event.altKey
        && !document.querySelector("dialog[open]") && editor() && CSS.highlights) {
        event.preventDefault();
        show();
      }
    }
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [noteId]);

  useLayoutEffect(() => {
    const panel = popover.current;
    if (!panel) return;
    if (!open) {
      if (panel.matches(":popover-open")) panel.hidePopover();
      CSS.highlights?.delete("kanso-note-find");
      CSS.highlights?.delete("kanso-note-find-current");
      return;
    }
    panel.showPopover();
    function place() {
      if (!panel) return;
      const toolbar = trigger.current?.closest(".content-toolbar")?.getBoundingClientRect();
      panel.style.top = (toolbar?.bottom || 48) + 8 + "px";
    }
    place();
    input.current?.focus({ preventScroll: true });
    const size = new ResizeObserver(place);
    const toolbar = trigger.current?.closest(".content-toolbar");
    if (toolbar) size.observe(toolbar);
    window.addEventListener("resize", place);
    document.addEventListener("selectionchange", rememberSelection);
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !isComposingKey(event) && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }
    document.addEventListener("keydown", escape, true);
    function outside(event: PointerEvent) {
      const target = event.target as HTMLElement;
      if (target.closest(".content-toolbar") && !panel?.contains(target) && target !== trigger.current && !trigger.current?.contains(target)) close(false);
    }
    document.addEventListener("pointerdown", outside, true);
    return () => {
      size.disconnect();
      window.removeEventListener("resize", place);
      document.removeEventListener("selectionchange", rememberSelection);
      document.removeEventListener("keydown", escape, true);
      document.removeEventListener("pointerdown", outside, true);
      if (panel.matches(":popover-open")) panel.hidePopover();
      CSS.highlights?.delete("kanso-note-find");
      CSS.highlights?.delete("kanso-note-find-current");
      stopReveal.current?.();
      cancelAnimationFrame(paintFrame.current);
    };
  }, [open, noteId]);

  useLayoutEffect(() => {
    if (!open) return;
    const host = editor();
    if (!host) return;
    let frame = 0;
    function collect() {
      matches.current = documentMatches(host!, query);
      current.current = Math.min(current.current, Math.max(0, matches.current.length - 1));
      setCount(matches.current.length);
      setPosition(current.current);
      paint();
    }
    current.current = 0;
    collect();
    if (matches.current.length) reveal(0);
    const updates = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(collect);
    });
    updates.observe(host, { childList: true, subtree: true, characterData: true });
    return () => { updates.disconnect(); cancelAnimationFrame(frame); };
  }, [open, query, noteId]);

  const status = !query ? "" : count ? `${position + 1} / ${count}` : uiText("無結果");
  return (
    <>
      <button ref={trigger} type="button" className="icon-button document-find-trigger"
        aria-label={uiText("在筆記內尋找")} title={uiText("在筆記內尋找") + " (Ctrl+F)"}
        aria-expanded={open} aria-controls={"document-find-" + noteId} onClick={() => open ? close() : show()}>
        <Search size={17}/>
      </button>
      <div ref={popover} id={"document-find-" + noteId} popover="manual" role="search"
        className="document-find-popover" aria-label={uiText("在筆記內尋找")}
        onKeyDown={event => {
          if (isComposingKey(event.nativeEvent)) return;
          if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
          if (event.key === "Enter" && event.target === input.current) { event.preventDefault(); reveal(current.current + (event.shiftKey ? -1 : 1)); }
        }}>
        <input ref={input} type="search" aria-label={uiText("在這篇筆記中尋找")}
          placeholder={uiText("在這篇筆記中尋找")} value={query}
          onChange={event => setQuery(event.currentTarget.value)} autoComplete="off" spellCheck={false}/>
        <div className="document-find-controls">
          <output role="status" aria-live="polite" aria-label={count ? uiText("第 {0} 處，共 {1} 處", [position + 1, count]) : status}>{status}</output>
          <button className="icon-button" type="button" aria-label={uiText("上一處")} title={uiText("上一處") + " (Shift+Enter)"} disabled={!count} onClick={() => reveal(current.current - 1)}><ChevronUp size={18}/></button>
          <button className="icon-button" type="button" aria-label={uiText("下一處")} title={uiText("下一處") + " (Enter)"} disabled={!count} onClick={() => reveal(current.current + 1)}><ChevronDown size={18}/></button>
          <button className="icon-button" type="button" aria-label={uiText("關閉尋找")} title={uiText("關閉尋找") + " (Esc)"} onClick={() => close()}><X size={18}/></button>
        </div>
      </div>
    </>
  );
}
