import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { t as uiText, useLocale } from "../lib/i18n";
import { isComposingKey } from "../lib/keyboard";
import "./NoteFind.css";

function textMatches(root: HTMLElement, query: string): Range[] {
  const term = query.toLocaleLowerCase();
  if (!term) return [];
  const matches: Range[] = [];
  for (const block of root.querySelectorAll<HTMLElement>(".bn-inline-content")) {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const nodes: { node: Text; start: number; end: number }[] = [];
    let text = "", current: Node | null;
    while ((current = walker.nextNode())) {
      const value = current.textContent || "";
      nodes.push({ node: current as Text, start: text.length, end: text.length + value.length });
      text += value;
    }
    const normalized = text.toLocaleLowerCase();
    for (let offset = normalized.indexOf(term); offset >= 0; offset = normalized.indexOf(term, offset + term.length)) {
      const first = nodes.find(part => part.end > offset);
      const last = nodes.find(part => part.end >= offset + term.length);
      if (!first || !last) continue;
      const range = document.createRange();
      range.setStart(first.node, offset - first.start);
      range.setEnd(last.node, offset + term.length - last.start);
      matches.push(range);
    }
  }
  return matches;
}
function paint(matches: Range[], active: number) {
  if (!("highlights" in CSS) || !("Highlight" in window)) return;
  CSS.highlights.set("kanso-find", new Highlight(...matches));
  CSS.highlights.set("kanso-find-current", new Highlight(...(matches[active] ? [matches[active]] : [])));
}
function clearPaint() {
  if (!("highlights" in CSS)) return;
  CSS.highlights.delete("kanso-find");
  CSS.highlights.delete("kanso-find-current");
}
function reveal(range: Range) {
  const surface = range.startContainer.parentElement?.closest<HTMLElement>(".note-workspace");
  if (!surface) return;
  const box = range.getBoundingClientRect();
  const top = surface.getBoundingClientRect().top;
  surface.scrollTop += box.top - top - Math.min(150, surface.clientHeight / 3);
}

export default function NoteFind({ noteId }: { noteId: string }) {
  useLocale();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [count, setCount] = useState(0);
  const [active, setActive] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const matches = useRef<Range[]>([]);
  const current = useRef(0);
  const term = useRef(query);
  term.current = query;

  function close(returnFocus = true) {
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }
  function begin() {
    document.querySelectorAll(".content-toolbar details[open]").forEach(menu => menu.removeAttribute("open"));
    setOpen(true);
    requestAnimationFrame(() => { field.current?.focus(); field.current?.select(); });
  }
  function navigate(step: number) {
    const length = matches.current.length;
    if (!length) return;
    current.current = (current.current + step + length) % length;
    setActive(current.current);
    paint(matches.current, current.current);
    reveal(matches.current[current.current]);
  }

  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "f" || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.isComposing) return;
      if ((event.target as HTMLElement)?.closest("dialog[open]")) return;
      event.preventDefault();
      begin();
    };
    window.addEventListener("keydown", keyboard, true);
    return () => window.removeEventListener("keydown", keyboard, true);
  }, [noteId]);

  useEffect(() => {
    if (!open) { clearPaint(); return; }
    const root = document.querySelector<HTMLElement>(".note-primary .note-workspace .bn-editor, .note-workspace .bn-editor");
    if (!root) return;
    let frame = 0;
    const update = (move: boolean) => {
      matches.current = textMatches(root, term.current);
      current.current = move ? 0 : Math.min(current.current, Math.max(0, matches.current.length - 1));
      setCount(matches.current.length);
      setActive(current.current);
      paint(matches.current, current.current);
      if (move && matches.current[0]) reveal(matches.current[0]);
    };
    update(true);
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => update(false));
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    return () => { observer.disconnect(); cancelAnimationFrame(frame); clearPaint(); };
  }, [open, query, noteId]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !host.current?.contains(event.target)) close(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.isComposing) { event.preventDefault(); close(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  return <div className="note-find" ref={host}>
    <button ref={trigger} className="icon-button note-find-trigger" type="button"
      aria-label={uiText("搜尋本文")} title={uiText("搜尋本文") + " (Ctrl+F)"}
      aria-expanded={open} aria-controls={open ? id : undefined}
      onClick={() => open ? close() : begin()}><Search size={17}/></button>
    {open && <div className="note-find-panel" id={id} role="search" aria-label={uiText("搜尋本文")}>
      <Search size={16} aria-hidden="true"/>
      <input ref={field} type="search" aria-label={uiText("搜尋本文")} placeholder={uiText("搜尋本文")} value={query}
        onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (isComposingKey(event.nativeEvent)) return;
          if (event.key === "Enter") { event.preventDefault(); navigate(event.shiftKey ? -1 : 1); }
        }}/>
      <span className="note-find-count" aria-live="polite" aria-atomic="true">{query ? (count ? active + 1 : 0) + " / " + count : ""}</span>
      <button className="icon-button" type="button" disabled={count < 2} aria-label={uiText("上一個結果")} onClick={() => navigate(-1)}><ChevronUp size={17}/></button>
      <button className="icon-button" type="button" disabled={count < 2} aria-label={uiText("下一個結果")} onClick={() => navigate(1)}><ChevronDown size={17}/></button>
      <button className="icon-button" type="button" aria-label={uiText("關閉搜尋")} onClick={() => close()}><X size={17}/></button>
    </div>}
  </div>;
}
