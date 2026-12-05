import { ChevronRight, Download } from "lucide-react";
import type { Note } from "../lib/api";

export type CanvasExportFormat = "excalidraw" | "png" | "svg" | "pdf" | "html";

export default function NoteExportMenu({ note, onCanvasExport, busy = false, inline = false }: {
  note: Note;
  onCanvasExport?: (format: CanvasExportFormat) => void | Promise<void>;
  busy?: boolean;
  inline?: boolean;
}) {
  const formats = <div className="export-formats">
      {note.kind === "canvas" && ([
        ["excalidraw", "白板 .excalidraw"], ["png", "PNG 圖片"], ["svg", "SVG 圖片"], ["pdf", "PDF"], ["html", "HTML"],
      ] as const).map(([format, label]) => <button key={format} type="button" disabled={busy}
        onClick={event => {
          event.currentTarget.closest("details.export-submenu")?.removeAttribute("open");
          event.currentTarget.closest("details.document-menu,details.canvas-actions-menu")?.removeAttribute("open");
          if (onCanvasExport) void onCanvasExport(format);
          else window.dispatchEvent(new CustomEvent("kanso:canvas-export", { detail: { noteId: note.id, format } }));
        }}>{label}</button>)}
      {[...(note.kind === "canvas" ? [] : ["pdf"]), "markdown", ...(note.kind === "database" ? ["csv"] : []), ...(note.kind === "canvas" ? [] : ["html"]), "zip", "json"].map(format =>
        <a key={format} href={"/api/export/notes/" + note.id + "?format=" + format} download
          onClick={event => { event.currentTarget.closest("details.export-submenu")?.removeAttribute("open"); event.currentTarget.closest("details.document-menu,details.canvas-actions-menu")?.removeAttribute("open"); }}>
          {format === "zip" ? "ZIP（含附件）" : format === "json" ? "Kanso JSON" : format.toUpperCase()}
        </a>)}
    </div>;
  if (inline) return formats;
  return <details className="export-submenu">
    <summary><Download size={15}/><span>匯出</span><ChevronRight size={14}/></summary>
    {formats}
  </details>;
}
