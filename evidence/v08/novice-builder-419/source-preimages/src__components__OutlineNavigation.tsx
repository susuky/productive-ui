import { t as uiText, useLocale } from "../lib/i18n";
import { useEffect, useState } from "react";
import type { EditorView } from "codemirror";
import {
  revealOutlineHeading,
  type OutlineHeading,
} from "../lib/documentOutline";
import "./OutlineNavigation.css";

function lastBefore(
  headings: OutlineHeading[],
  passed: (h: OutlineHeading) => boolean,
) {
  let low = 0,
    high = headings.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (passed(headings[mid])) low = mid + 1;
    else high = mid;
  }
  return headings[Math.max(0, low - 1)]?.id || "";
}

export default function OutlineNavigation({
  headings,
  onNavigate,
}: {
  headings: OutlineHeading[];
  onNavigate?: () => void;
}) {
  useLocale();
  const [current, setCurrent] = useState("");
  const [query, setQuery] = useState("");
  const visible = headings.filter(heading => heading.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  function navigate(heading: OutlineHeading) {
    setCurrent(heading.id);
    onNavigate?.();
    // Let a narrow overlay close before focusing and revealing the actual block.
    requestAnimationFrame(() => revealOutlineHeading(heading.id));
  }
  useEffect(() => {
    const workspace = document.querySelector<HTMLElement>(".note-workspace");
    if (!workspace || !headings.length) {
      setCurrent("");
      return;
    }
    const source = workspace.querySelector<HTMLElement>(
      ".markdown-editor .cm-scroller",
    );
    const markdown = workspace.querySelector<HTMLElement>(".markdown-editor");
    const frame =
      workspace.querySelector<HTMLIFrameElement>(".markdown-preview");
    let preview = frame?.contentDocument;
    let code: EditorView | null = null;
    let raf = 0,
      live = true;
    type Surface = "document" | "source" | "caret" | "preview" | "block-caret";
    const measure = (surface: Surface) => {
      const scroller = surface === "source" ? source : surface === "preview" ? preview?.scrollingElement : surface === "document" ? workspace : null;
      // A short final section cannot scroll all the way to the viewport's top.
      if (scroller && scroller.clientHeight > 0 && scroller.scrollHeight > scroller.clientHeight + 2
        && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
        setCurrent(headings[headings.length - 1].id);
        return;
      }
      let id: string;
      if (surface === "source" || surface === "caret") {
        if (!code || !source) return;
        const bounds = source.getBoundingClientRect();
        const pos =
          surface === "caret"
            ? code.state.selection.main.head
            : code.posAtCoords(
                { x: bounds.left + 40, y: bounds.top + 20 },
                false,
              );
        id = lastBefore(
          headings,
          (h) => Number(h.id.slice("kanso-md-pos-".length)) <= pos,
        );
      } else if (surface === "preview") {
        if (!preview) return;
        id = lastBefore(
          headings,
          (h) =>
            (preview!.getElementById(h.id)?.getBoundingClientRect().top ??
              Infinity) <= 30,
        );
      } else if (surface === "block-caret") {
        const node = document.getSelection()?.anchorNode;
        if (!node || !workspace.querySelector(".bn-editor")?.contains(node))
          return;
        id = lastBefore(headings, (h) => {
          const element = workspace.querySelector(
            '.bn-editor [data-id="' + CSS.escape(h.id) + '"]',
          );
          return (
            !!element &&
            (element.contains(node) ||
              !!(
                element.compareDocumentPosition(node) &
                Node.DOCUMENT_POSITION_FOLLOWING
              ))
          );
        });
      } else {
        const top = workspace.getBoundingClientRect().top + 42;
        id = lastBefore(
          headings,
          (h) =>
            (workspace
              .querySelector('.bn-editor [data-id="' + CSS.escape(h.id) + '"]')
              ?.getBoundingClientRect().top ?? Infinity) <= top,
        );
      }
      setCurrent(id);
    };
    const queue = (surface: Surface) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => measure(surface));
    };
    const pageScroll = () => queue("document");
    const blockCaret = () => queue("block-caret");
    const sourceScroll = () => queue("source");
    const sourceCaret = () => queue("caret");
    const previewScroll = () => queue("preview");
    const visible = () =>
      queue(
        markdown ? (frame?.clientWidth ? "preview" : "source") : "document",
      );
    const observePreview = () => {
      preview?.removeEventListener("scroll", previewScroll);
      preview = frame?.contentDocument;
      preview?.addEventListener("scroll", previewScroll, { passive: true });
      visible();
    };
    if (source) {
      import("codemirror").then(({ EditorView }) => {
        if (!live) return;
        code = EditorView.findFromDOM(source);
        if (!frame?.clientWidth) sourceScroll();
      });
      source.addEventListener("scroll", sourceScroll, { passive: true });
      source.addEventListener("keyup", sourceCaret);
      source.addEventListener("pointerup", sourceCaret);
    } else {
      workspace.addEventListener("scroll", pageScroll, { passive: true });
      document.addEventListener("selectionchange", blockCaret);
    }
    observePreview();
    frame?.addEventListener("load", observePreview);
    const resized = new ResizeObserver(visible);
    resized.observe(workspace);
    if (frame) resized.observe(frame);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      resized.disconnect();
      workspace.removeEventListener("scroll", pageScroll);
      document.removeEventListener("selectionchange", blockCaret);
      source?.removeEventListener("scroll", sourceScroll);
      source?.removeEventListener("keyup", sourceCaret);
      source?.removeEventListener("pointerup", sourceCaret);
      preview?.removeEventListener("scroll", previewScroll);
      frame?.removeEventListener("load", observePreview);
    };
  }, [headings]);

  if (!headings.length)
    return <p className="empty-message">{uiText("加入標題後會出現在這裡。")}</p>;
  return (
    <>
      {headings.length >= 12 && <input className="outline-search" type="search" aria-label={uiText("尋找章節")}
        placeholder={uiText("尋找章節")} value={query} onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (event.key === "Enter" && visible.length === 1) { event.preventDefault(); navigate(visible[0]); }
          if (event.key === "ArrowDown") { event.preventDefault(); event.currentTarget.nextElementSibling?.querySelector<HTMLButtonElement>("button")?.focus(); }
        }}/>}
      <nav aria-label={uiText("文件章節")} className="ks-outline-list">
      {visible.map((heading) => (
        <button
          type="button"
          className="outline-link"
          title={heading.title}
          key={heading.id}
          aria-current={current === heading.id ? "location" : undefined}
          style={{ paddingInlineStart: 12 + (heading.level - 1) * 12 }}
          onClick={() => navigate(heading)}
        >
          <span className="outline-label">{heading.title}</span>
        </button>
      ))}
      {!visible.length && <p className="empty-message" role="status">{uiText("沒有符合的章節")}</p>}
      </nav>
    </>
  );
}
