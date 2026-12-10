export type OutlineHeading = { id: string; title: string; level: number };

type Block = {
  id?: string;
  type?: string;
  props?: { level?: number };
  content?: unknown;
  children?: Block[];
};

export function blockText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(blockText).join("");
  if (!value || typeof value !== "object") return "";
  if ("text" in value && typeof value.text === "string") return value.text;
  if ("props" in value && value.props && typeof value.props === "object") {
    const props = value.props as Record<string,unknown>;
    const label = props.label || props.formula || props.name || props.value;
    if (typeof label === "string") return label;
  }
  if ("content" in value && value.content != null)
    return blockText(value.content);
  if ("children" in value) return blockText(value.children);
  return "";
}

export function* documentBlocks(blocks: Block[]): Generator<Block> {
  for (const block of blocks) {
    yield block;
    if (block.children?.length) yield* documentBlocks(block.children);
  }
}

export function blockHeadings(blocks: Block[]): OutlineHeading[] {
  const headings: OutlineHeading[] = [];
  for (const block of documentBlocks(blocks)) {
    if (block.id && block.type === "heading") {
      const title = blockText(block.content).trim();
      if (title)
        headings.push({ id: block.id, title, level: block.props?.level || 1 });
    }
  }
  return headings;
}

export const markdownHeadingEvent = "kanso:markdown-heading";
export const documentHeadingEvent = "kanso:document-heading";

let stopDocumentReveal: (() => void) | undefined;

export function documentReadingTop(scroller: HTMLElement) {
  const top = scroller.getBoundingClientRect().top;
  const toolbar = scroller.querySelector<HTMLElement>(".block-formatting")?.getBoundingClientRect();
  return toolbar && toolbar.top <= top + 1 && toolbar.bottom > top ? toolbar.bottom : top;
}

export function scrollDocumentBlockIntoView(block: HTMLElement) {
  stopDocumentReveal?.();
  const scroller = block.closest<HTMLElement>(".note-workspace");
  if (!scroller) {
    block.scrollIntoView({ block: "start" });
    return () => {};
  }
  const disclosures: HTMLElement[] = [];
  for (let parent = block.parentElement; parent && parent !== scroller; parent = parent.parentElement) {
    if (parent.matches(".bn-toggle-wrapper")) disclosures.unshift(parent);
  }
  for (const disclosure of disclosures) {
    disclosure.querySelector<HTMLButtonElement>(':scope > .bn-toggle-button[aria-expanded="false"]')?.click();
  }
  // Long documents use estimated off-screen block heights. Keep the destination
  // anchored while the newly visible blocks acquire their actual sizes.
  let frame = 0;
  let stopped = false;
  const align = () => {
    frame = 0;
    if (!block.isConnected) { stop(); return; }
    if (!block.getClientRects().length) return;
    const offset = block.getBoundingClientRect().top - documentReadingTop(scroller) - 30;
    if (Math.abs(offset) > 0.75) scroller.scrollTop += offset;
  };
  const schedule = () => {
    if (!stopped && !frame) frame = requestAnimationFrame(align);
  };
  const size = new ResizeObserver(schedule);
  const editor = block.closest<HTMLElement>(".editor-region");
  if (editor) size.observe(editor);
  size.observe(block);
  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    size.disconnect();
    scroller?.removeEventListener("contentvisibilityautostatechange", schedule, true);
    document.removeEventListener("wheel", stop, true);
    document.removeEventListener("pointerdown", stop, true);
    document.removeEventListener("keydown", stop, true);
    if (stopDocumentReveal === stop) stopDocumentReveal = undefined;
  }
  stopDocumentReveal = stop;
  scroller.addEventListener("contentvisibilityautostatechange", schedule, true);
  document.addEventListener("wheel", stop, { passive: true, capture: true });
  document.addEventListener("pointerdown", stop, true);
  document.addEventListener("keydown", stop, true);
  align();
  schedule();
  return stop;
}

export function revealOutlineHeading(id: string) {
  if (id.startsWith("kanso-md-pos-")) {
    window.dispatchEvent(new CustomEvent(markdownHeadingEvent, { detail: id }));
    return;
  }
  window.dispatchEvent(new CustomEvent(documentHeadingEvent, { detail: id }));
  // BlockNote redraws the focused block after applying its selection.
  requestAnimationFrame(() => {
    const block = document.querySelector<HTMLElement>(
      '.bn-editor [data-id="' + CSS.escape(id) + '"]',
    );
    if (block) scrollDocumentBlockIntoView(block);
  });
}
