import { t as uiText, useLocale } from "../lib/i18n";
import { setLocalPreference } from "../lib/localPreference";
import { markNewDatabaseRecordEdited, watchNewDatabaseRecord } from "../lib/newDatabaseRecord";
import { isComposingKey } from "../lib/keyboard";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Note } from "../lib/api";
import { documentHeadingEvent, documentReadingTop, scrollDocumentBlockIntoView } from "../lib/documentOutline";
import { NoteAppearanceProvider, NoteCover } from "./NoteAppearance";
import { notePageFullWidth } from "../lib/noteAppearance";

import NoteTasks from "./NoteTasks";


export function NoteSurface({
  note,
  jump,
  children,
  onAppearanceChange,
  appearanceDisabled = false,
  taskControlsVisible = true,
  beforeTaskCapture,
  captureBeforeLeave,
  label,
}: {
  note: Note;
  jump: { id: string; block: string } | null;
  children: ReactNode;
  onAppearanceChange?: (patch: Partial<Note>) => void | Promise<unknown>;
  appearanceDisabled?: boolean;
  taskControlsVisible?: boolean;
  beforeTaskCapture?: () => Promise<void>;
  captureBeforeLeave?: { current: (() => void) | null };
  label?: string;
}) {
  useLocale();
  const surface = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => watchNewDatabaseRecord(note.id), [note.id]);
  // BlockNote creates its React node views just after the editor DOM. Keep the
  // opening surface together until the first visible embedded databases mount.
  const [pageOpening, setPageOpening] = useState(() => note.kind === "document" && !(note.expenseLedger || note.content?.expenseLedger));
  useLayoutEffect(() => {
    if (!pageOpening || !surface.current) return;
    const node = surface.current;
    let frame = 0, consecutive = 0;
    const check = () => {
      const editor = node.querySelector(".bn-editor");
      const viewport = node.getBoundingClientRect();
      const databaseBlocks = Array.from(node.querySelectorAll<HTMLElement>('[data-content-type="databaseView"]'));
      const pending = databaseBlocks.some(block => {
        const box = block.getBoundingClientRect();
        return box.top < viewport.bottom + 60 && box.bottom >= viewport.top && !block.querySelector(".database-editor .db-bar, [role=alert], .database-create-inline");
      });
      const hasContent = !!editor?.querySelector(".bn-block-outer");
      const awaitingNodeViews = hasContent && !!editor?.querySelector('[data-content-type="databaseView"]:empty');
      if (hasContent && !pending && !awaitingNodeViews && ++consecutive >= 2) setPageOpening(false);
      else {
        if (!editor || pending) consecutive = 0;
        frame = requestAnimationFrame(check);
      }
    };
    frame = requestAnimationFrame(check);
    // If a dependency fails or the network disappears, reveal its real error /
    // offline state rather than keep the entire page covered indefinitely.
    const timer = setTimeout(() => setPageOpening(false), 2500);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [pageOpening, note.id]);
  useLayoutEffect(() => {
    const node = surface.current;
    if (!node || note.kind !== "document") return;
    if (note.expenseLedger || note.content?.expenseLedger) { node.scrollTop = 0; return; }
    const key = "kanso-scroll-" + note.id;
    const block = jump?.id === note.id ? jump.block : undefined;
    let saved = Number(localStorage.getItem(key)) || 0;
    const anchorKey = key + "-block";
    type PageAnchor = { id: string; offset: number; textOffset?: number };
    let anchor: PageAnchor | null = JSON.parse(localStorage.getItem(anchorKey) || "null");
    let position = saved;
    let anchorFrame = 0, holdingAnchor = false;
    let persistFrame = 0;
    let restoring = true, capturedBeforeLeave = false;
    let stopJump: (() => void) | undefined;
    const mutations = new MutationObserver(restore);
    const sizes = new ResizeObserver(restore);
    const editor = node.querySelector(".editor-region");
    const heading = node.querySelector(".document-heading");
    const title = heading?.querySelector(".document-title");
    // Metadata focus can scroll a few pixels into the title. Reopen at the
    // complete heading; positions further into the document stay untouched.
    if (saved > 0 && title && saved < title.getBoundingClientRect().bottom - node.getBoundingClientRect().top + node.scrollTop) {
      saved = 0;
      position = 0;
      anchor = null;
    }
    function stop() {
      capturedBeforeLeave = false;
      restoring = false;
      mutations.disconnect();
      sizes.disconnect();
      cancelAnimationFrame(anchorFrame);
      node?.removeEventListener("contentvisibilityautostatechange", scheduleAnchor, true);
    }
    function scheduleAnchor() {
      if (!restoring || !holdingAnchor || anchorFrame) return;
      anchorFrame = requestAnimationFrame(() => { anchorFrame = 0; restore(); });
    }
    function restore() {
      if (!node || !restoring) return;
      if (block) {
        const target = node.querySelector<HTMLElement>(
          '[data-id="' + CSS.escape(block) + '"]',
        );
        if (!target) return;
        stopJump = scrollDocumentBlockIntoView(target);
      } else {
        if (saved > 0) {
          if (!node.querySelector(".bn-editor")) return;
          const disclosure = history.state?.recordDisclosure;
          if (disclosure?.noteId === note.id && disclosure.fields.length && !node.querySelector(".record-properties")) return;
          const origin = node.getBoundingClientRect().top - node.scrollTop;
          const pending = Array.from(node.querySelectorAll<HTMLElement>(
            ".database-embed-loading, .database-embed-editor .loading-surface",
          )).find((embed) => embed.getBoundingClientRect().top - origin <= saved);
          // Bring earlier lazy embeds into range before measuring the destination.
          if (pending) {
            const top = pending.getBoundingClientRect().top - origin;
            node.scrollTop = Math.min(saved, Math.max(0, top - node.clientHeight / 2));
            return;
          }
        }
        const target = anchor && editor
          ? editor.querySelector<HTMLElement>('.bn-block-outer[data-id="' + CSS.escape(anchor.id) + '"]') : null;
        if (target && anchor) {
          if (!holdingAnchor) {
            holdingAnchor = true;
            mutations.disconnect();
            node.addEventListener("contentvisibilityautostatechange", scheduleAnchor, true);
          }
          let top = target.getBoundingClientRect().top, lineHeight = 0;
          if (anchor.textOffset !== undefined) {
            const text = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
            let remaining = anchor.textOffset, part: Node | null;
            while ((part = text.nextNode())) {
              const length = part.textContent?.length || 0;
              if (remaining <= length) {
                const point = document.createRange();
                point.setStart(part, remaining); point.collapse(true);
                const box = point.getBoundingClientRect();
                if (box.height) { top = box.top; lineHeight = box.height; }
                break;
              }
              remaining -= length;
            }
          }
          // Keep the same text position visible when the available height is
          // shorter than the viewport in which it was captured.
          const readingTop = documentReadingTop(node);
          const availableHeight = node.getBoundingClientRect().bottom - readingTop;
          const inset = lineHeight ? Math.min(anchor.offset, availableHeight - lineHeight - 16) : anchor.offset;
          const offset = top - readingTop - inset;
          if (Math.abs(offset) > 0.75) node.scrollTop += offset;
          position = node.scrollTop;
          return;
        } else {
          node.scrollTop = saved;
          if (saved > node.scrollHeight - node.clientHeight + 1) return;
        }
      }
      position = node.scrollTop;
      stop();
    }
    function remember() {
      if (!node) return;
      if (restoring) { scheduleAnchor(); return; }
      position = node.scrollTop;
      // Persist while reading: closing the entire browser need not dispatch pagehide.
      if (!persistFrame) persistFrame = requestAnimationFrame(() => { persistFrame = 0; persist(); });
    }
    function persist() {
      const blocks = editor?.querySelector(".bn-editor > .bn-block-group")?.children;
      if (!capturedBeforeLeave && !restoring && node?.isConnected && blocks?.length) {
        position = node.scrollTop;
        anchor = null;
        const viewport = node.getBoundingClientRect(), readingTop = documentReadingTop(node), line = readingTop + 20;
        const selection = window.getSelection();
        const selected = selection?.anchorNode?.parentElement?.closest<HTMLElement>(".bn-block-outer");
        if (position && selected?.dataset.id && editor?.contains(selected) && !selected.querySelector(".database-embed")) {
          const point = document.createRange();
          point.setStart(selection!.anchorNode!, selection!.anchorOffset); point.collapse(true);
          const box = point.getBoundingClientRect();
          if (box.height && box.top >= readingTop && box.bottom <= viewport.bottom) {
            const prefix = point.cloneRange();
            prefix.selectNodeContents(selected);
            prefix.setEnd(selection!.anchorNode!, selection!.anchorOffset);
            // A text position survives wrapping when the source is opened on
            // another viewport; retaining the previous block's pixel offset does not.
            anchor = { id: selected.dataset.id, textOffset: prefix.toString().length, offset: box.top - readingTop };
          }
        }
        if (!anchor) {
          // Reading without an active caret follows the visible block.
          let low = 0, high = blocks.length;
          while (low < high) {
            const middle = (low + high) >>> 1;
            if (blocks[middle].getBoundingClientRect().bottom < line) low = middle + 1;
            else high = middle;
          }
          const block = blocks[low] as HTMLElement | undefined;
          if (position && block?.dataset.id && !block.querySelector(".database-embed")) {
            const blockTop = block.getBoundingClientRect().top;
            if (blockTop <= line) anchor = { id: block.dataset.id, offset: blockTop - readingTop };
          }
        }
      }
      setLocalPreference(key, String(position));
      if (anchor) setLocalPreference(anchorKey, JSON.stringify(anchor));
      else localStorage.removeItem(anchorKey);
    }
    function visibilityChanged() {
      if (document.visibilityState === "hidden") persist();
    }
    function capture() {
      // The app can reflow its columns before this surface unmounts. Save the
      // current block while its reading layout is still on screen.
      persist();
      stop();
      capturedBeforeLeave = true;
    }
    if (captureBeforeLeave) captureBeforeLeave.current = capture;
    if (editor) sizes.observe(editor);
    sizes.observe(node);
    const formatting = node.querySelector(".block-formatting");
    if (formatting) sizes.observe(formatting);
    if (heading) sizes.observe(heading);
    if (block || saved > 0) mutations.observe(node, { childList: true, subtree: true });
    restore();
    node.addEventListener("scroll", remember, { passive: true });
    node.addEventListener("wheel", stop, { passive: true });
    node.addEventListener("pointerdown", stop);
    node.addEventListener("keydown", stop);
    window.addEventListener("pagehide", persist);
    document.addEventListener("visibilitychange", visibilityChanged);
    window.addEventListener(documentHeadingEvent, stop);
    return () => {
      persist();
      stop();
      stopJump?.();
      cancelAnimationFrame(persistFrame);
      node.removeEventListener("scroll", remember);
      node.removeEventListener("wheel", stop);
      node.removeEventListener("pointerdown", stop);
      node.removeEventListener("keydown", stop);
      window.removeEventListener("pagehide", persist);
      document.removeEventListener("visibilitychange", visibilityChanged);
      window.removeEventListener(documentHeadingEvent, stop);
      if (captureBeforeLeave?.current === capture) captureBeforeLeave.current = null;
    };
  }, [note.id, note.kind, jump, captureBeforeLeave]);
  return (
    <NoteAppearanceProvider note={note} disabled={appearanceDisabled} onChange={onAppearanceChange ? patch => { markNewDatabaseRecordEdited(note.id); return onAppearanceChange(patch); } : undefined}>
    <div
      ref={surface}
      onInputCapture={event => {
        if ((event.target as HTMLElement).closest(".document-title,.editor-region"))
          markNewDatabaseRecordEdited(note.id);
      }}
      onDropCapture={() => markNewDatabaseRecordEdited(note.id)}
      className={"note-workspace kind-" + note.kind + ((note.expenseLedger || note.content?.expenseLedger) ? " is-expense-ledger" : "") + (notePageFullWidth(note) ? " source-wide" : "")}
      data-font-style={note.fontStyle??note.content?.fontStyle}
      data-page-full-width={note.pageFullWidth??note.content?.pageFullWidth}
      data-small-text={(note.smallText??note.content?.smallText)?"true":undefined}
      data-page-opening={pageOpening ? "true" : undefined}
      aria-busy={pageOpening || undefined}
      role={label ? "region" : "tabpanel"}
      aria-label={label}
      aria-labelledby={label ? undefined : "note-tab-" + note.id}
    >
      <NoteCover/>
      {children}
      {taskControlsVisible && !appearanceDisabled && !note.trashed && !(note.expenseLedger || note.content?.expenseLedger) && ["document","markdown"].includes(note.kind) && <NoteTasks note={note} host={surface} beforeCapture={beforeTaskCapture}/>}
    </div>
    </NoteAppearanceProvider>
  );
}

export function useDatabaseScroll(noteId: string, viewId: string, ready: boolean) {
  const host = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const section = host.current;
    if (!ready || !section || section.closest(".database-embed")) return;
    const scroller = section.querySelector<HTMLElement>(
      ".database-table-wrap, .db-mobile-records, .db-gallery-wrap, .db-list-wrap, .kanban-board, .db-schedule",
    );
    if (!scroller) return;
    const key = "kanso:db-scroll:" + noteId + ":" + viewId;
    let [left, top] = JSON.parse(sessionStorage.getItem(key) || "[0,0]") as [number, number];
    scroller.scrollTo(left, top);
    function remember() {
      left = scroller!.scrollLeft;
      top = scroller!.scrollTop;
    }
    function persist() {
      if (left || top) sessionStorage.setItem(key, JSON.stringify([left, top]));
      else sessionStorage.removeItem(key);
    }
    scroller.addEventListener("scroll", remember, { passive: true });
    window.addEventListener("pagehide", persist);
    return () => {
      persist();
      scroller.removeEventListener("scroll", remember);
      window.removeEventListener("pagehide", persist);
    };
  }, [noteId, viewId, ready]);
  return host;
}

export function DocumentTitle({
  value,
  onChange,
  onBlur,
  readOnly = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  readOnly?: boolean;
}) {
  useLocale();
  const field = useRef<HTMLTextAreaElement>(null);
  const nativeHost = useRef<HTMLSpanElement>(null);
  const initialValue = useRef(value);
  const composing = useRef(false);
  const publishedValue = useRef(value);
  const callbacks = useRef({ onChange, onBlur, clipped: false, expanded: false, focusBody: () => {} });
  const titleId = useId();
  const [expanded, setExpanded] = useState(false);
  const [clipped, setClipped] = useState(false);
  const label = uiText("筆記標題"), placeholder = uiText("未命名");
  useLayoutEffect(() => {
    const host = nativeHost.current;
    if (!host) return;
    // React restores textarea.defaultValue after input events, including for
    // uncontrolled fields. Let this native editing node retain its own history.
    const el = document.createElement("textarea");
    el.id = titleId;
    el.rows = 1;
    el.className = "document-title";
    el.value = initialValue.current;
    field.current = el;
    const publish = () => {
      if (composing.current) return;
      const next = el.value.replace(/[\r\n]+/g, " ");
      if (next === publishedValue.current) return;
      publishedValue.current = next;
      callbacks.current.onChange(next);
    };
    const compositionStart = () => { composing.current = true; };
    const compositionEnd = () => { composing.current = false; publish(); };
    const blur = () => { el.scrollTop = 0; pendingFocus.current?.disconnect(); callbacks.current.onBlur(); };
    const focus = () => { if (callbacks.current.clipped) setExpanded(true); };
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && callbacks.current.expanded) { event.preventDefault(); setExpanded(false); }
      if (event.key === "Enter" && !isComposingKey(event)) {
        event.preventDefault();
        callbacks.current.focusBody();
      }
    };
    el.addEventListener("input", publish);
    el.addEventListener("compositionstart", compositionStart);
    el.addEventListener("compositionend", compositionEnd);
    el.addEventListener("blur", blur);
    el.addEventListener("focus", focus);
    el.addEventListener("keydown", keydown);
    host.append(el);
    return () => {
      el.removeEventListener("input", publish);
      el.removeEventListener("compositionstart", compositionStart);
      el.removeEventListener("compositionend", compositionEnd);
      el.removeEventListener("blur", blur);
      el.removeEventListener("focus", focus);
      el.removeEventListener("keydown", keydown);
      el.remove();
      if (field.current === el) field.current = null;
    };
  }, [titleId]);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el || composing.current) return;
    if (el.value !== value) el.value = value;
    publishedValue.current = value;
  }, [value]);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.readOnly = readOnly;
    el.setAttribute("aria-label", label);
    el.placeholder = placeholder;
  }, [readOnly, label, placeholder]);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    const measure = () => {
      if (!expanded) {
        const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight) || 0;
        setClipped(el.scrollHeight - el.clientHeight > Math.max(1, lineHeight * 0.1));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, expanded]);
  const pendingFocus = useRef<MutationObserver | null>(null);
  useLayoutEffect(() => () => pendingFocus.current?.disconnect(), []);
  function focusBody() {
    const region = field.current?.closest(".note-workspace")?.querySelector(".editor-region");
    if (!region) return;
    const focus = () => {
      // The formatting toolbar mounts before the writing surface.
      const writing = region.querySelector(":scope > .document-editor-host, .block-context-surface, .markdown-editor:not(.mode-preview)");
      const target = writing
        ? writing.querySelector<HTMLElement>(".bn-editor[contenteditable=true], .cm-content[contenteditable=true]")
        : region.querySelector<HTMLElement>("[contenteditable=true], textarea, input:not([type=hidden]), button:not(:disabled)");
      target?.focus();
      return Boolean(target);
    };
    pendingFocus.current?.disconnect();
    if (!focus()) {
      pendingFocus.current = new MutationObserver(focus);
      pendingFocus.current.observe(region, { childList: true, subtree: true });
    }
  }
  useLayoutEffect(() => {
    const el = field.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    function fit() {
      if (!el) return;
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    }
    fit();
    const container = el.parentElement;
    if (!container) return;
    let width = container.clientWidth;
    const observer = new ResizeObserver(() => {
      if (container.clientWidth !== width) {
        width = container.clientWidth;
        fit();
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [value]);
  callbacks.current = { onChange, onBlur, clipped, expanded, focusBody };
  return (
    <div role="heading" aria-level={1} aria-label={value || uiText("未命名")} className={"document-title-field" + (clipped ? " is-clipped" : "") + (expanded ? " is-expanded" : "")} data-long-title={Array.from(value).length > 32 || undefined}>
    <span className="document-title-native" ref={nativeHost} style={{ display: "contents" }} />
    <button type="button" className="document-title-expand icon-button" hidden={!clipped && !expanded}
      aria-controls={titleId} aria-expanded={expanded} aria-label={expanded ? uiText("收合標題") : uiText("展開完整標題")}
      title={expanded ? uiText("收合標題") : uiText("展開完整標題")}
      onClick={() => setExpanded(value => !value)}>
      {expanded ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
    </button>
    </div>
  );
}
