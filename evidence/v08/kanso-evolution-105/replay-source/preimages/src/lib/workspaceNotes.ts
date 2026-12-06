import { Braces, FileCode, FileText, PenTool, Table2 } from "lucide-react";
import type { Note, NoteKind } from "./types";
import { attachmentExcerptText } from "../../shared/attachment-labels.mjs";

export const kindLabels: Record<NoteKind, string> = {
  document: "筆記",
  markdown: "Markdown",
  html: "互動筆記",
  canvas: "白板",
  database: "表格",
};

export const kindIcons = {
  document: FileText,
  markdown: FileCode,
  html: Braces,
  canvas: PenTool,
  database: Table2,
};

export type NoteTab = Pick<Note, "id" | "title" | "kind" | "notebook_id"> &
  Partial<
    Pick<Note, "excerpt" | "updated_at" | "trashed" | "favorite" | "tags" | "icon" | "notionRole">
  >;

export function tabSummary(note: NoteTab): NoteTab {
  const {
    id,
    kind,
    title,
    notebook_id,
    excerpt,
    updated_at,
    favorite,
    trashed,
    tags,
    icon,
    notionRole,
  } = note;
  return {
    id,
    kind,
    title,
    notebook_id,
    excerpt,
    updated_at,
    favorite,
    trashed,
    tags,
    icon,
    notionRole,
  };
}

export function listExcerpt(note: Note, match?: string) {
  const raw = match || note.excerpt || "";
  const excerpt = attachmentExcerptText(raw);
  if (match) return excerpt;
  const readable = note.kind === "markdown" ? excerpt
    .replace(/(?:^|\n)\s*\x60{3}[^\n]*\n?/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target: string, label?: string) => label || target)
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~/g, (_, bold: string, underline: string, strike: string) => bold || underline || strike)
    .replace(/\x60([^\x60]+)\x60/g, "$1")
    .replace(/(?:^|\s)[-*+]\s+\[[ xX]\]\s*/g, " ")
    .replace(/(?:^|\n)\s*#{1,6}\s+/g, " ")
    : excerpt;
  const text = readable
    .replace(/^\s*#{1,6}\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
  const preview = (value: string) => {
    if (note.kind !== "document" && note.kind !== "markdown") return value;
    // A list preview ends with a complete sentence, not a server-cut word.
    const sentence = value.match(/^.*?(?:[。！？][”’」』）")\]]*|[.!?][”’」』）")\]]*(?=\s|$))/u)?.[0];
    if (sentence) return sentence;
    const words = value.replace(/\s+\S*$/, "").trimEnd();
    return value ? (/\s/u.test(value) ? words || value : value) + "…" : "";
  };
  if (/^\s*(?:attachment:|\/attachments\/)/i.test(raw)) return text;
  if (!note.title || !text.startsWith(note.title)) return preview(text);
  const afterTitle = text.slice(note.title.length);
  if (!/^\s/.test(afterTitle)) return preview(text);
  const hasPageNavigation =
    /^\s*[·｜|]/.test(afterTitle) ||
    afterTitle.trimStart().startsWith(note.title);
  const nextTitle = hasPageNavigation ? afterTitle.indexOf(note.title) : -1;
  const start = nextTitle >= 0 ? nextTitle + note.title.length : 0;
  return preview(afterTitle.slice(start).trim() || text);
}

export function shortcutLabel(shortcut: string) {
  return /Mac|iPhone|iPad/i.test(navigator.platform)
    ? shortcut.replace("Ctrl+", "⌘").replace("Shift+", "⇧").replace("Alt+", "⌥")
    : shortcut;
}

const dateFormatter = new Intl.DateTimeFormat("zh-TW", {
  month: "numeric",
  day: "numeric",
});
const oldDateFormatter = new Intl.DateTimeFormat("zh-TW", {year:"numeric",month:"numeric",day:"numeric"});
const timeFormatter = new Intl.DateTimeFormat("zh-TW", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function noteDate(value: string) {
  const when = new Date(value);
  if (!Number.isFinite(when.getTime())) return "";
  const today = new Date();
  if (when.toDateString() === today.toDateString())
    return timeFormatter.format(when);
  today.setDate(today.getDate() - 1);
  return when.toDateString() === today.toDateString()
    ? "昨天"
    : (when.getFullYear()===new Date().getFullYear()?dateFormatter:oldDateFormatter).format(when);
}
