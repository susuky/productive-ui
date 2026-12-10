import { t as uiText, useLocale } from "../lib/i18n";
import { Children, cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Type } from "lucide-react";

export default function FormattingMore({ children }: { children: ReactNode }) {
  useLocale();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const fit = () => {
      const toolbar = root.current?.parentElement;
      if (!toolbar || !panel.current) return;
      const viewport = window.visualViewport;
      const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
      // The narrow toolbar expands in the document flow. Keep the selected
      // text line below its new edge without replacing the editor selection.
      if (getComputedStyle(panel.current).position === "static") {
        panel.current.style.maxHeight = Math.max(88, Math.min(176, (bottom - toolbar.getBoundingClientRect().top) * .36)) + "px";
        const scroller = toolbar.closest<HTMLElement>(".note-workspace");
        const selection = window.getSelection();
        if (scroller && selection?.rangeCount && selection.anchorNode && scroller.contains(selection.anchorNode)) {
          const line = Array.from(selection.getRangeAt(0).getClientRects()).find(box => box.height > 0);
          if (line) {
            const top = toolbar.getBoundingClientRect().bottom + 12;
            const end = Math.min(bottom, scroller.getBoundingClientRect().bottom) - 16;
            if (line.top < top) scroller.scrollTop += line.top - top;
            else if (line.bottom > end) scroller.scrollTop += line.bottom - end;
          }
        }
        return;
      }
      const bounds = toolbar.getBoundingClientRect();
      const below = bottom - bounds.bottom - 8;
      const above = bounds.top - (viewport?.offsetTop || 0) - 8;
      const opensAbove = below < panel.current.scrollHeight && above > below;
      panel.current.dataset.placement = opensAbove ? "above" : "below";
      panel.current.style.maxHeight = Math.max(44, opensAbove ? above : below) + "px";
    };
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", fit, true);
    window.visualViewport?.addEventListener("resize", fit);
    window.visualViewport?.addEventListener("scroll", fit);
    return () => {
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", fit, true);
      window.visualViewport?.removeEventListener("resize", fit);
      window.visualViewport?.removeEventListener("scroll", fit);
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        if (root.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape, true);
    };
  }, [open]);
  return <div ref={root} className="formatting-more" data-open={open}>
    <button ref={trigger} type="button" className="formatting-more-trigger" title={uiText("更多格式")} aria-label={uiText("更多格式")}
      aria-expanded={open} aria-controls={panelId} onMouseDown={event => event.preventDefault()} onClick={() => setOpen(value => !value)}><Type size={20}/></button>
    <div ref={panel} id={panelId} className="formatting-extra" onClick={event => {
      const button = (event.target as HTMLElement).closest("button");
      if (button && button.getAttribute("aria-haspopup") !== "menu") setOpen(false);
    }}>{Children.map(children, child => {
      if (!isValidElement<ButtonHTMLAttributes<HTMLButtonElement> & { "data-format-label"?: string }>(child) || child.type !== "button") return child;
      const label = child.props["data-format-label"] || child.props["aria-label"];
      return label ? cloneElement(child, {}, <>{child.props.children}<span className="formatting-label" aria-hidden="true">{label}</span></>) : child;
    })}</div>
  </div>;
}
