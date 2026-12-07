import { t as uiText } from "./i18n.ts";
import { Braces, FileCode, FileText, PenTool, Table2 } from "lucide-react";
import type { Note, NoteKind } from "./types";
import { attachmentExcerptText } from "../../shared/attachment-labels.mjs";
import { blockText } from "./documentOutline";

export const kindLabels: Record<NoteKind, string> = {
  get document() { return uiText("筆記"); },
  markdown: "Markdown",
  get html() { return uiText("互動筆記"); },
  get canvas() { return uiText("白板"); },
  get database() { return uiText("表格"); },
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

// Overview summaries are presentation only; search matches keep their full context.
export function overviewExcerpt(note: Note, match?: string) {
  if (match) return listExcerpt(note, match);
  const blocks = note.kind === "document" && Array.isArray(note.content?.blocks)
    ? note.content.blocks : null;
  function readableBlocks(items: any[]): string[] {
    return items.flatMap(block => [
      block.props?.url ? String(block.props.caption || "") : blockText(block.content),
      ...readableBlocks(Array.isArray(block.children) ? block.children : []),
    ]);
  }
  // A cold catalog can contain only an excerpt. Omit its attachment address/name
  // pair; a loaded native block supplies its caption without changing the record.
  const parts = blocks ? readableBlocks(blocks).map(value => value.trim()).filter(Boolean) : [];
  const title = (note.title || "").trim();
  if (parts[0] && title && (title.startsWith(parts[0]) || parts[0].startsWith(title))) parts.shift();
  const raw = blocks ? parts.join(" ") : (note.excerpt || "");
  let source = raw;
  if (!blocks && title && source.startsWith(title)) {
    const afterTitle = source.slice(title.length);
    // Captured titles can end inside the opening paragraph. Skip its remaining
    // word/clause, then show the next authored text instead of repeating it.
    // Complete headings keep the list helper's existing page-navigation handling.
    if (!afterTitle.trim()) source = "";
    else if (!/^\s/.test(afterTitle)) source = afterTitle.replace(/^\S*(?:\s+|$)/u, "");
  } else if (!blocks) {
    const heading = title.split(/[｜|]/u)[0].trim();
    if (heading && source.startsWith(heading) && /^\s/.test(source.slice(heading.length))) source = source.slice(heading.length);
  }
  source = source.replace(/(?:https?:\/\/[^\s/]+)?\/attachments\/[\da-f-]+\/(\S+)(?:\s+\1(?=\s|$))?/gi, " ")
    .replace(/(?:https?:\/\/[^\s/]+)?\/attachments\/\S*/gi, " ").trim();
  if (source === title) source = "";
  let excerpt = listExcerpt({ ...note, excerpt: source });
  if (!excerpt) {
    const files: string[] = [];
    function attachmentNames(items: any[]) {
      for (const block of items) {
        if (block.props?.url && block.props?.name) files.push(String(block.props.name));
        attachmentNames(Array.isArray(block.children) ? block.children : []);
      }
    }
    if (blocks) attachmentNames(blocks);
    else for (const match of raw.matchAll(/\/attachments\/[\da-f-]{36}\/([^\s?#]+)/gi)) files.push(attachmentExcerptText(match[0]));
    excerpt = [...new Set(files)].slice(0, 2).join(" · ");
  }
  const characters = Array.from(excerpt);
  return characters.length > 96 ? characters.slice(0, 95).join("").trimEnd() + "…" : excerpt;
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
