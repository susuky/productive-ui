import { createPortal } from "react-dom";
import { useEffect, useState, type RefObject } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Keep Excalidraw's native controls and horizontal gestures in their own strip. */
export default function CanvasToolScroll({ stage, enabled }: {
  stage: RefObject<HTMLDivElement | null>;
  enabled: boolean;
}) {
  const [strip, setStrip] = useState<HTMLElement | null>(null);
  const [edges, setEdges] = useState({ overflow: false, before: false, after: false });
  useEffect(() => {
    const root = stage.current;
    if (!root || !enabled) { setStrip(null); return; }
    let current: HTMLElement | null = null, frame = 0;
    const measure = () => {
      frame = 0;
      if (!current) return;
      const overflow = current.scrollWidth > current.clientWidth + 1;
      const next = { overflow, before: current.scrollLeft > 1,
        after: current.scrollLeft + current.clientWidth < current.scrollWidth - 1 };
      setEdges(old => old.overflow === next.overflow && old.before === next.before && old.after === next.after ? old : next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const sizes = new ResizeObserver(schedule);
    const discover = () => {
      const next = root.querySelector<HTMLElement>(".App-toolbar-container");
      if (next !== current) {
        current?.removeEventListener("scroll", schedule);
        current?.parentElement?.classList.remove("kanso-toolbar-scroll-host");
        sizes.disconnect();
        current = next;
        setStrip(next);
        if (current) {
          current.parentElement?.classList.add("kanso-toolbar-scroll-host");
          current.addEventListener("scroll", schedule, { passive: true });
          sizes.observe(current);
          if (current.firstElementChild) sizes.observe(current.firstElementChild);
        }
      }
      schedule();
    };
    const changes = new MutationObserver(discover);
    changes.observe(root, { childList: true, subtree: true });
    discover();
    return () => {
      changes.disconnect(); sizes.disconnect(); cancelAnimationFrame(frame);
      current?.removeEventListener("scroll", schedule);
      current?.parentElement?.classList.remove("kanso-toolbar-scroll-host");
    };
  }, [stage, enabled]);
  useEffect(() => {
    strip?.classList.toggle("kanso-toolbar-scrollable", edges.overflow);
    return () => strip?.classList.remove("kanso-toolbar-scrollable");
  }, [strip, edges.overflow]);
  if (!enabled || !strip?.parentElement) return null;
  const scroll = (direction: number) => strip.scrollBy({
    left: direction * Math.max(80, strip.clientWidth - 96),
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
  return createPortal(<>
    <button type="button" className="kanso-tool-scroll kanso-tool-scroll-before" hidden={!edges.overflow}
      aria-label="顯示前面的繪圖工具" title="顯示前面的繪圖工具" disabled={!edges.before}
      onMouseDown={event => event.preventDefault()} onClick={() => scroll(-1)}><ChevronLeft size={20} /></button>
    <button type="button" className="kanso-tool-scroll kanso-tool-scroll-after" hidden={!edges.overflow}
      aria-label="顯示後面的繪圖工具" title="顯示後面的繪圖工具" disabled={!edges.after}
      onMouseDown={event => event.preventDefault()} onClick={() => scroll(1)}><ChevronRight size={20} /></button>
  </>, strip.parentElement);
}
