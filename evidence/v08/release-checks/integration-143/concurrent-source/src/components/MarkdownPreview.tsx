import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import { internalNoteLink } from "../lib/internalNoteLinks";

const page = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}
:root{color-scheme:light;color:var(--text);background:var(--surface);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC","Noto Sans TC",sans-serif}
:root[data-theme="dark"]{color-scheme:dark}
body{margin:0}
main{max-width:72ch;margin-inline:auto;padding:clamp(16px,4vw,38px);font-size:var(--reading-size,17px);line-height:1.75;overflow-wrap:anywhere}
main>:first-child{margin-top:0}
h1,h2,h3,h4,h5,h6{line-height:1.35;font-weight:650;letter-spacing:-.022em;margin:1.1em 0 .35em;scroll-margin-top:20px}
h1{font-size:1.58em}h2{font-size:1.4em}h3{font-size:1.18em}
p,ul,ol,table,pre,blockquote{margin:0 0 1em}
img,video,svg{max-width:100%;height:auto}code{font: .88em/1.6 ui-monospace,SFMono-Regular,Consolas,monospace}
pre{background:var(--sidebar);padding:1em;overflow:auto;border-radius:8px;overflow-wrap:normal}
a{color:var(--accent);text-decoration:underline;text-underline-offset:.17em}
a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
blockquote{margin-left:0;border-left:3px solid var(--border);padding-left:1em;color:var(--muted)}
table{display:block;overflow-x:auto;max-width:100%;border-collapse:collapse}td,th{border:1px solid var(--border);padding:.4em .65em;text-align:start}
input[type=checkbox]{accent-color:var(--accent);margin-right:.45em}
hr{border:0;border-top:1px solid var(--border);margin:2em 0}
</style></head><body><main></main></body></html>`;

type Props = {
  frame: RefObject<HTMLIFrameElement>;
  html: string | null;
  theme: string;
  readingSize?: number;
  sourceLength?: number;
  position: RefObject<{ preview: number }>;
  visible: boolean;
  onOpenNote?: (id: string, block?: string) => void;
  onRendered?: (doc: Document) => void;
};

export default function MarkdownPreview({
  frame,
  html,
  theme,
  readingSize,
  sourceLength,
  position,
  visible,
  onOpenNote,
  onRendered,
}: Props) {
  const [documentInFrame, setDocumentInFrame] = useState<Document>();
  useLayoutEffect(() => {
    if (documentInFrame) documentInFrame.documentElement.dataset.kansoSourceLength = String(sourceLength || 0);
  }, [documentInFrame, sourceLength]);
  useLayoutEffect(() => {
    if (!documentInFrame) return;
    const root = documentInFrame.documentElement;
    const workspace = document.documentElement;
    const applyTheme = () => {
      const colors = getComputedStyle(workspace);
      for (const name of [
        "surface",
        "sidebar",
        "text",
        "muted",
        "accent",
        "border",
      ]) {
        root.style.setProperty(
          "--" + name,
          colors.getPropertyValue("--" + name),
        );
      }
      root.style.setProperty(
        "--reading-size",
        readingSize
          ? readingSize + "px"
          : colors.getPropertyValue("--reading-size"),
      );
      root.dataset.theme = workspace.dataset.theme || theme;
    };
    applyTheme();
    const observer = new MutationObserver(applyTheme);
    observer.observe(workspace, {
      attributes: true,
      attributeFilter: ["data-theme", "style"],
    });
    return () => observer.disconnect();
  }, [documentInFrame, theme, readingSize]);

  useLayoutEffect(() => {
    const article = documentInFrame?.querySelector("main");
    if (!article || html == null) return;
    article.innerHTML = html;
    for (const link of article.querySelectorAll<HTMLAnchorElement>("a[href]")) {
      const href = link.getAttribute("href") || "";
      if (href.trim().startsWith("#") || internalNoteLink(href, location.origin + "/")) continue;
      if (!URL.canParse(href, location.origin + "/")) continue;
      const url = new URL(href, location.origin + "/");
      if (url.protocol === "http:" || url.protocol === "https:") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    }
    const scroller = documentInFrame.scrollingElement;
    if (visible && scroller) scroller.scrollTop = position.current.preview;
    onRendered?.(documentInFrame);
    if (!visible || !scroller) return;
    const element = frame.current;
    // WebKit blocks scroll handlers in a scriptless iframe. Read its position
    // from the parent before replacing the preview, leaving the note, or reloading.
    const remember = () => {
      if (element?.clientHeight) position.current.preview = scroller.scrollTop;
    };
    window.addEventListener("pagehide", remember, true);
    return () => {
      remember();
      window.removeEventListener("pagehide", remember, true);
    };
  }, [documentInFrame, html, visible, frame, position, onRendered]);

  useEffect(() => {
    if (!documentInFrame) return;
    const click = (event: MouseEvent) => {
      const anchor = (event.target as Element)?.closest?.("a[href]");
      if (
        !anchor ||
        !onOpenNote ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const raw = anchor.getAttribute("href")!;
      if (
        raw.trim().startsWith("#") ||
        !URL.canParse(raw, location.origin + "/")
      )
        return;
      const target = internalNoteLink(raw, location.origin + "/");
      if (target) {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("kanso:link-preview", { detail: { leaving: true } }));
        onOpenNote(target.id, target.block);
      }
    };
    const hover = (event: Event) => {
      const anchor = (event.target as Element)?.closest?.("a[href]");
      if (!anchor || event.type === "pointerover" && (event as PointerEvent).pointerType === "touch") return;
      const target = internalNoteLink(anchor.getAttribute("href") || "", location.origin + "/");
      if (!target) return;
      const box = anchor.getBoundingClientRect(), outer = frame.current?.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("kanso:link-preview", { detail: { ...target, x: box.left + (outer?.left || 0), y: box.bottom + (outer?.top || 0) + 8 } }));
    };
    const leave = (event: Event) => {
      if ((event.target as Element)?.closest?.("a[href]")) window.dispatchEvent(new CustomEvent("kanso:link-preview", {detail:{leaving:true}}));
    };
    documentInFrame.addEventListener("pointerover", hover); documentInFrame.addEventListener("focusin", hover);
    documentInFrame.addEventListener("pointerout", leave); documentInFrame.addEventListener("focusout", leave);
    documentInFrame.addEventListener("click", click);
    return () => {
      documentInFrame.removeEventListener("pointerover", hover); documentInFrame.removeEventListener("focusin", hover);
      documentInFrame.removeEventListener("pointerout", leave); documentInFrame.removeEventListener("focusout", leave);
      documentInFrame.removeEventListener("click", click);
    };
  }, [documentInFrame, frame, onOpenNote]);

  // The parent keeps reading position and handles workspace links in this scriptless document.
  return (
    <iframe
      ref={frame}
      title="Markdown 預覽"
      className="markdown-preview"
      srcDoc={page}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads allow-top-navigation-by-user-activation"
      onLoad={(e) =>
        setDocumentInFrame(e.currentTarget.contentDocument || undefined)
      }
    />
  );
}
