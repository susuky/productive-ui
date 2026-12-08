import { withTableDefaults } from "./html-source.mjs";
import { createImportUploads } from "./import-uploads.mjs";
import { htmlOfflineBundle } from "./html-offline-download.mjs";
import { renderOfflineHtml } from "./html-offline-resources.mjs";
import { refreshRenderedRuntime } from "./html-rendered-runtime.mjs";
import { createBlockCopy } from "./block-copy.mjs";
import { standaloneDatabaseCsv } from './database-csv.mjs';
import { createNotionImportReview, importExpected, sameImport, remapImportContent } from "./notion-import-review.mjs";
import { exportPersonalTasks } from "./personal-tasks-backup.mjs";
import { splitCaptureText, captureTextBlocks } from "../shared/capture-text.mjs";
import { requestOrigin } from "./request-origins.mjs";
import { Router, urlencoded } from "express";
import multer from "multer";
import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  openSync,
  readSync,
  closeSync,
  statSync,
  mkdirSync,
  unlinkSync,
  existsSync,
} from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { lookup } from "node:dns/promises";
import { setImmediate as yieldToEventLoop } from "node:timers/promises";
import { isIP } from "node:net";
import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { importEnex } from "./evernote-import.mjs";
import { vaultLinks, vaultMarkdown, vaultMetadata } from "./obsidian-vault.mjs";
import { attachmentTextStatus, extractStoredAttachment } from "./attachment-text.mjs";
import mammoth from "mammoth";
import mime from "mime-types";
import { marked } from "marked";
import { markdownLanguage } from "@codemirror/lang-markdown";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import { parseFragment } from "parse5";
import { blockId, exportTitle, linkExportedNotionBlocks, nativeNotionArticle, nativeNotionPage, notionAttachmentId, notionFolders, notionHtml, notionId, notionPart } from "./notion-import.mjs";
import { csvRows } from "./notion-formula-results.mjs";
import { notionKey, notionTitle, notionAssetReference, notionMedia, readNotionCatalog, restoreNotionDatabase } from "./notion-database.mjs";
import { notionContentHtml, notionMarkup } from "./notion-content.mjs";
import { getDocument } from "@blocknote/server-util/dom";
import * as Y from "yjs";
import { exportAgentData } from "./agent-backup.mjs";
import { diskArchive, sendDiskArchive, readDiskBackup, maxBackupBytes } from "./backup-archive.mjs";
import { exportCourseBackup } from "./course-backup.mjs";
import { restoreWorkspaceBackup } from "./workspace-backup.mjs";
import { databasePortable, portableDatabaseMetadata, readPortableDatabase } from "./portable-database.mjs";
const portableSettingKeys = [
  "theme",
  "displayName",
  "fontSize",
  "editorWidth",
  "density",
  "sidebarWidth",
  "noteListWidth",
  "language",
  "noteTemplates",
  "dailyTemplateId",
  "dailyNotebook",
  "savedWorkspaces",
  "savedSearches",
  "workspaceTreeOrder",
  "workspaceTreeShortcuts",
  "noteListOrder",
  "archivedNotebookIds",
];

const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const list = (value) => (!value ? [] : Array.isArray(value) ? value : [value]);
const textFile = /\.(html?|css|[cm]?[jt]sx?|json|svg|md|txt|csv|xml|ya?ml)$/i;
const filename = (name) => String(name || "筆記").replace(/[\\/:*?"<>|]/g, "_");

function cleanAssetPath(value) {
  if (typeof value !== "string" || !value || value.includes("\0")) return "";
  const normalized = value.replaceAll("\\", "/");
  if (
    normalized.startsWith("/") ||
    /^[a-zA-Z]:/.test(normalized) ||
    normalized.split("/").some((p) => p === "..")
  )
    return "";
  return normalized.replace(/^\.\//, "").split("/").filter(Boolean).join("/");
}

function isPrivateIp(address) {
  let ip = String(address || "").trim().toLowerCase();
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);
  const version = isIP(ip);
  if (version === 4) {
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  if (version === 6) {
    return (
      ip === "::" ||
      ip === "::1" ||
      ip.startsWith("fc") ||
      ip.startsWith("fd") ||
      ip.startsWith("fe8") ||
      ip.startsWith("fe9") ||
      ip.startsWith("fea") ||
      ip.startsWith("feb") ||
      ip.startsWith("ff")
    );
  }
  return true;
}

export async function assertSafeCaptureUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw Object.assign(new Error("網址格式不正確"), { status: 400 });
  }
  if (!["http:", "https:"].includes(parsed.protocol))
    throw Object.assign(new Error("請輸入 http 或 https 網址"), { status: 400 });
  if (process.env.KANSO_ALLOW_PRIVATE_CAPTURE === "1") return parsed;
  const host = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal"))
    throw Object.assign(new Error("基於安全限制，無法擷取本機或內網網址"), { status: 400 });
  if (isIP(host)) {
    if (isPrivateIp(host))
      throw Object.assign(new Error("基於安全限制，無法擷取本機或內網位址"), { status: 400 });
    return parsed;
  }
  let records;
  try {
    records = await lookup(host, { all: true });
  } catch {
    throw Object.assign(new Error("無法解析目標網址"), { status: 400 });
  }
  if (!records.length || records.some((item) => isPrivateIp(item.address)))
    throw Object.assign(new Error("基於安全限制，無法擷取本機或內網位址"), { status: 400 });
  return parsed;
}

function sanitizeNoteHtml(rawHtml) {
  const { document } = parseHTML("<!doctype html><html><body>" + String(rawHtml || "") + "</body></html>");
  for (const node of document.querySelectorAll(
    "script, iframe, object, embed, applet, base, form, meta[http-equiv='refresh']",
  )) {
    node.remove();
  }
  for (const el of document.querySelectorAll("*")) {
    for (const attr of Array.from(el.attributes || [])) {
      const name = attr.name.toLowerCase();
      const val = String(attr.value || "").trim();
      if (name.startsWith("on") || name === "srcdoc") {
        el.removeAttribute(attr.name);
        continue;
      }
      if (["href", "src", "action", "formaction", "xlink:href"].includes(name)) {
        const lower = val.replace(/[\u0000-\u001f\s]+/g, "").toLowerCase();
        if (
          lower.startsWith("javascript:") ||
          lower.startsWith("vbscript:") ||
          (lower.startsWith("data:") && !/^data:image\/(png|jpe?g|gif|webp|avif);base64,/i.test(lower))
        ) {
          el.removeAttribute(attr.name);
        }
      }
    }
  }
  return document.body?.innerHTML || "";
}

function safeUnzip(buffer, maxEntries = 25000, maxBytes = 1024 * 1024 * 1024) {
  let count = 0, total = 0;
  return unzipSync(buffer, {
    filter: ({ name, originalSize }) => {
      if (name.endsWith("/") || name.startsWith("__MACOSX/")) return false;
      count += 1;
      total += Number(originalSize) || 0;
      if (count > maxEntries || total > maxBytes)
        throw new Error("ZIP 檔案數量或解壓縮容量超過安全上限");
      return true;
    },
  });
}

function rewriteMarkdownUrls(source, resolveUrl, resolveEmbed, resolveWiki) {
  const edits = [], frontMatterEnd = resolveWiki ? vaultMetadata(source).end : 0;
  function htmlUrls(fragment, offset) {
    const visit = (node) => {
      if (["pre", "code", "script", "style"].includes(node.tagName)) return;
      for (const attr of node.attrs || []) {
        if (!["href", "src", "poster"].includes(attr.name) && !(node.tagName === "object" && attr.name === "data")) continue;
        const value = resolveUrl(attr.value);
        const loc = node.sourceCodeLocation?.attrs?.[attr.name];
        if (loc && value && value !== attr.value)
          edits.push({ from: offset + loc.startOffset, to: offset + loc.endOffset, value: attr.name + '="' + esc(value) + '"' });
      }
      for (const child of node.childNodes || []) visit(child);
    };
    visit(parseFragment(fragment, { sourceCodeLocationInfo: true }));
  }
  markdownLanguage.parser.parse(source).iterate({
    enter(node) {
      if (resolveWiki && (node.to <= frontMatterEnd || ["FencedCode", "CodeBlock", "InlineCode"].includes(node.name))) return false;
      if (resolveWiki && (node.name === "Link" || node.name === "Image")) {
        const from = node.name === "Image" ? node.from : node.from - 1;
        const to = node.name === "Image" ? node.to : node.to + 1;
        const match = /^!?\[\[([^\]\n]+)\]\]$/.exec(source.slice(from, to));
        if (match && source[from - 1] !== "\\") {
          const [reference, ...display] = match[1].split("|"), target = resolveWiki(reference);
          if (target) {
            const label = display.join("|").trim() || target.title;
            edits.push({ from, to, value: "[" + label.replace(/[[\]\\]/g, "\\$&") + "](" + (resolveUrl(target.url) || target.url) + ")" });
          }
          return false;
        }
      }
      if (node.name === "HTMLBlock" || node.name === "HTMLTag") {
        htmlUrls(source.slice(node.from, node.to), node.from);
        return false;
      }
      if (node.name === "Image" && resolveEmbed) {
        const embed = /^!\[\[([^\]\n]+)\]\]$/.exec(source.slice(node.from, node.to));
        if (embed) {
          const url = resolveEmbed(embed[1].split("|")[0]);
          if (url) edits.push({ from: node.from, to: node.to, value: "![](" + url + ")" });
          return false;
        }
      }
      if (node.name !== "URL" || !["Link", "Image", "LinkReference"].includes(node.node.parent?.name)) return;
      const raw = source.slice(node.from, node.to);
      const address = raw.startsWith("<") && raw.endsWith(">") ? raw.slice(1, -1) : raw;
      const value = resolveUrl(address);
      if (value && value !== address) edits.push({ from: node.from, to: node.to, value });
    },
  });
  if (!edits.length) return source;
  const pieces = [];
  let start = 0;
  for (const edit of edits) {
    pieces.push(source.slice(start, edit.from), edit.value);
    start = edit.to;
  }
  pieces.push(source.slice(start));
  return pieces.join("");
}

function formatInlineSpan(span) {
  if (!span) return "";
  if (span.type === "inlineMath") return "$$" + (span.props?.formula || "") + "$$";
  if (span.type === "noteMention") return "[" + (span.props?.label || "頁面") + "](/?note=" + encodeURIComponent(span.props?.noteId || "") + (span.props?.blockId ? "&block=" + encodeURIComponent(span.props.blockId) : "") + ")";
  if (span.type === "dateMention") return (span.props?.reminder ? "🔔 " : "") + (span.props?.value || "");
  if (span.type === "userMention") return "@" + (span.props?.name || "");
  if (span.type === "link") {
    const label = list(span.content).map(formatInlineSpan).join("");
    return "[" + label + "](" + (span.href || "") + ")";
  }
  let text = span.text || "";
  if (!text) return "";
  const styles = span.styles || {};
  if (styles.code) return "`" + text.replaceAll("`", "\\`") + "`";
  if (styles.bold) text = "**" + text + "**";
  if (styles.italic) text = "*" + text + "*";
  if (styles.strike) text = "~~" + text + "~~";
  return text;
}

// Explicit IDs keep cross-page links precise when headings have the same text.
function portableBlockAnchor(id) {
  return "kanso-block-" + id;
}

function containsBlock(blocks, id) {
  return (blocks || []).some((block) => block.id === id || containsBlock(block.children, id));
}

function blockMarkdown(blocks, indent = "") {
  return (blocks || [])
    .map((block) => {
      const anchor = block.id ? '<a id="' + esc(portableBlockAnchor(block.id)) + '"></a>' : "";
      if (block.type === "columns" || block.type === "column") {
        return (anchor ? indent + anchor + "\n\n" : "") + (block.children?.length ? blockMarkdown(block.children, indent) : "");
      }
      const inline = Array.isArray(block.content)
        ? block.content.map(formatInlineSpan).join("")
        : typeof block.content === "string"
          ? block.content
          : "";
      let line = anchor + inline;
      if (block.type === "heading")
        line = "#".repeat(block.props?.level || 2) + " " + anchor + inline;
      if (block.type === "bulletListItem") line = "- " + anchor + inline;
      if (block.type === "numberedListItem") line = "1. " + anchor + inline;
      if (block.type === "checkListItem")
        line = "- [" + (block.props?.checked ? "x" : " ") + "] " + anchor + inline;
      if (block.type === "toggleListItem") {
        const body = block.children?.length
          ? "\n\n" + blockMarkdown(block.children, indent)
          : "";
        return (
          indent +
          '<details' + (block.id ? ' id="' + esc(portableBlockAnchor(block.id)) + '"' : "") + '><summary>' +
          esc(inline) +
          "</summary>" +
          body +
          "\n</details>"
        );
      }
      if (block.type === "quote" || block.type === "callout")
        line = "> " + anchor + inline;
      if (block.type === "codeBlock") {
        const rawCode = Array.isArray(block.content)
          ? block.content.map((v) => v.text || "").join("")
          : inline;
        line = (anchor ? anchor + "\n\n" + indent : "") + "~~~" + (block.props?.language || "") + "\n" + rawCode + "\n~~~";
      }
      if (block.type === "image")
        line =
          anchor + "![" +
          (block.props?.caption || block.props?.name || "") +
          "](" +
          block.props?.url +
          ")";
      if (
        block.type === "file" ||
        block.type === "video" ||
        block.type === "audio"
      )
        line =
          anchor + "[" +
          (block.props?.name || block.type) +
          "](" +
          block.props?.url +
          ")";
      if (block.type === "math") line = (anchor ? anchor + "\n\n" + indent : "") + "$$\n" + block.props.formula + "\n$$";
      if (block.type === "mermaid")
        line = (anchor ? anchor + "\n\n" + indent : "") + "~~~mermaid\n" + block.props.code + "\n~~~";
      if (block.type === "pageLink") line = anchor + "[" + (block.props.label || "頁面") + "](/?note=" + encodeURIComponent(block.props.noteId || "") + ")";
      if (block.type === "externalEmbed") line = anchor + "[" + (block.props.caption || block.props.url || "嵌入內容") + "](" + (block.props.url || "") + ")";
      if (block.type === "templateButton") line = anchor + "**" + (block.props.label || "新增") + "**";
      if (block.type === "bookmark")
        line =
          anchor + "[" +
          (block.props.label || block.props.url) +
          "](" +
          block.props.url +
          ")";
      if (block.type === "blockReference")
        line = anchor + (block.props.noteId
          ? "[引用區塊](/?note=" + encodeURIComponent(block.props.noteId) + "&block=" + encodeURIComponent(block.props.blockId || "") + ")"
          : "((" + block.props.blockId + "))");
      if (block.type === "htmlEmbed" || block.type === "databaseView")
        line = anchor + "[[" + block.props.noteId + "]]";
      if (block.type === "table") {
        const rows = block.content?.rows || [];
        line = (anchor ? anchor + "\n\n" + indent : "") + rows
          .map(
            (row, i) =>
              "| " +
              row.cells
                .map((cell) =>
                  Array.isArray(cell)
                    ? cell.map((v) => v.text || "").join("")
                    : list(cell.content)
                        .map((v) => v.text || "")
                        .join(""),
                )
                .join(" | ") +
              " |" +
              (i === 0
                ? "\n| " + row.cells.map(() => "---").join(" | ") + " |"
                : ""),
          )
          .join("\n");
      }
      return (
        indent +
        line +
        (block.children?.length
          ? "\n" + blockMarkdown(block.children, indent + "  ")
          : "")
      );
    })
    .join("\n\n");
}
function attachmentMime(name, declared, storedPath) {
  const type = String(declared || "").split(";", 1)[0].trim().toLowerCase();
  if (type && type !== "application/octet-stream" && type !== "image/jpg" && type !== "image/unknown") return declared;
  const byName = mime.lookup(name);
  if (byName && type !== "image/jpg") return byName;
  // A Notion export can use a timestamp or "image" as the entire filename.
  const header = Buffer.alloc(8), descriptor = openSync(storedPath, "r");
  try {
    readSync(descriptor, header, 0, header.length, 0);
  } finally {
    closeSync(descriptor);
  }
  if (header.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return "image/jpeg";
  return type === "image/jpg" ? "image/jpeg" : byName || "application/octet-stream";
}

export function createTransferRouter(ctx) {
  const captureRequests = new Map();
  const router = Router(),
    temp = path.join(ctx.dataDir, "uploads");
  mkdirSync(temp, { recursive: true });
  const notionReview = createNotionImportReview(ctx);
  const maxUploadBytes = Number(process.env.KANSO_MAX_UPLOAD_BYTES) || 256 * 1024 * 1024;
  const upload = multer({
    dest: temp,
    preservePath: true,
    defParamCharset: "utf8",
    limits: { fileSize: maxUploadBytes, files: 500 },
  });
  const backupUpload = multer({
    dest: temp, preservePath: true, defParamCharset: "utf8",
    limits: { fileSize: maxBackupBytes(), files: 500, fieldSize: maxUploadBytes },
  });
  const importUploads = createImportUploads(temp, { maxFileSize: maxBackupBytes() });
  ctx.closeImportUploads = importUploads.close;
  router.use("/import/uploads", importUploads.router);
  function saveAttachment(file, noteId, originalId) {
    const diskId = randomUUID(),
      id = originalId || diskId,
      name = path.basename(file.originalname || file.name || "attachment"),
      stored = diskId + path.extname(name);
    const destination = path.join(ctx.dataDir, "attachments", stored);
    if (file.buffer) writeFileSync(destination, file.buffer);
    else copyFileSync(file.path, destination);
    const attachment = {
      id,
      note_id: noteId || null,
      name,
      mime: attachmentMime(name, file.mimetype, destination),
      size: file.buffer ? file.buffer.length : statSync(destination).size,
      path: stored,
      created_at: new Date().toISOString(),
    };
    try {
      ctx.db
        .prepare(
          "INSERT INTO attachments(id,note_id,name,mime,size,path,created_at) VALUES (@id,@note_id,@name,@mime,@size,@path,@created_at)",
        )
        .run(attachment);
    } catch (error) {
      unlinkSync(destination);
      throw error;
    }
    return {
      ...attachment,
      url: "/attachments/" + id + "/" + encodeURIComponent(name),
    };
  }
  ctx.saveAttachment = saveAttachment;
  const addAlias = ctx.db.prepare("INSERT OR IGNORE INTO note_aliases(title,note_id) VALUES (?,?)");
  function addVaultAliases(id, names) {
    for (const name of names || []) addAlias.run(name, id);
  }
  function applyVaultMetadata(note, metadata) {
    addVaultAliases(note.id, metadata.aliases);
    if (metadata.created_at || metadata.updated_at) {
      ctx.db.prepare("UPDATE notes SET created_at=COALESCE(?,created_at),updated_at=COALESCE(?,?,updated_at) WHERE id=?")
        .run(metadata.created_at || null, metadata.updated_at || null, metadata.created_at || null, note.id);
      Object.assign(note, ctx.getNote(note.id));
    }
    return note;
  }
  async function htmlBlocks(html) {
    const ed = ctx.blockEditor();
    // All server HTML conversions share the same DOM instance.
    ed.document ||= getDocument();
    return await ed.tryParseHTMLToBlocks(html);
  }
  function copyStandaloneNote(note, notebookId) {
    const copyId = ctx.id(), copies = new Map([[note.id, copyId]]);
    const copiedBlocks = createBlockCopy([note], { allocate: ctx.id, noteIds: copies });
    const content = remapImportContent(copiedBlocks.rewrite(note.id, note.content), copies, rewriteMarkdownUrls);
    return ctx.createNote({ ...note, id: copyId, content, parentPageId: null, parent_page_id: null, notebook_id: notebookId || "inbox" });
  }
  function importBackup(entries, manifest, diskFiles = {}, origin) {
    return restoreWorkspaceBackup(ctx, entries, manifest, diskFiles, saveAttachment, portableSettingKeys, origin);
  }
  async function importNotionContent(value, notebookId, decisions) {
    const entries = Object.create(null), catalog = readNotionCatalog(ctx.dataDir, entries);
    const records = new Map(), writtenPaths = new Map();
    for (const item of value.pages) {
      const id = notionKey(item.id || item.url);
      if (id && (typeof item.content === "string" || typeof item.htmlBody === "string")) {
        const metadata = catalog.pages.get(id);
        if (item.title) catalog.titles.set(id, item.title);
        records.set(id, { ...metadata, ...item, content: typeof item.content === "string" ? item.content : "", id, kind: "page" });
      }
    }
    for (const db of new Set(catalog.databases.values())) {
      const id = notionKey(db.id);
      if (!id) continue;
      const page = records.get(id) || {};
      records.set(id, { ...page, ...db, id, kind: "database", parentPageId: page.parentPageId || db.parentPageId || catalog.parents?.[id] });
    }
    for (const record of records.values()) {
      if (typeof record.content !== "string" || !/<(?:page|database)\b/i.test(record.content)) continue;
      for (const child of record.content.matchAll(/<(?:page|database)\b[^>]*?\burl="([^"]+)"/gi)) {
        const target = records.get(notionKey(child[1]));
        if (target && target.id !== record.id && !target.parentPageId && !target.databaseId) target.parentPageId = record.id;
      }
    }
    const root = (id, parents = new Set()) => {
      if (writtenPaths.has(id)) return writtenPaths.get(id);
      const record = records.get(id);
      if (!record || parents.has(id)) return "";
      const parentId = notionKey(record.parentPageId || record.databaseId || record.dataSourceUrl);
      parents.add(id);
      const parent = root(parentId, parents);
      parents.delete(id);
      const stem = (parent ? parent + "/" : "") + filename(record.title || "未命名") + " " + id;
      writtenPaths.set(id, stem);
      return stem;
    };
    const byPath = new Map();
    for (const rec of records.values()) {
      const file = root(rec.id) + (rec.kind === "database" ? ".csv" : ".md");
      byPath.set(file, rec);
      entries[file] = strToU8(rec.kind === "database" ? "" : rec.content?.trim() ? rec.content : rec.htmlBody || rec.content || "");
    }
    return importEntries(entries, notebookId, value.workspace || "Notion", { byPath, catalog }, decisions);
  }
  async function importZip(buffers, notebookId, archiveTitle, decisions, origin) {
    const entries = Object.create(null);
    function unpack(buffer) {
      let extracted;
      try { extracted = safeUnzip(buffer); }
      catch (err) { throw new Error(err?.message?.includes("安全上限") ? err.message : "ZIP 無法解壓縮"); }
      const members = Object.keys(extracted).filter((name) => !name.endsWith("/") && !name.startsWith("__MACOSX/"));
      const prefix = members[0]?.split("/")[0] + "/";
      const wrapped = /^Export(?:Block)?-[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\/$/i.test(prefix) && members.every((name) => name.startsWith(prefix));
      for (const [raw, bytes] of Object.entries(extracted)) {
        if (raw.endsWith("/") || raw.startsWith("__MACOSX/") || /(^|\/)\.[^/]/.test(raw)) continue;
        const name = path.posix.normalize((wrapped ? raw.slice(prefix.length) : raw).replaceAll("\\", "/"));
        if (path.posix.isAbsolute(name) || name === ".." || name.startsWith("../")) throw new Error("ZIP 檔案路徑超出匯入資料夾：" + raw);
        if (notionPart.test(path.posix.basename(name))) unpack(bytes);
        else if (!Object.hasOwn(entries, name)) entries[name] = bytes;
      }
    }
    for (const buffer of Array.isArray(buffers) ? buffers : [buffers]) unpack(buffer);
    return importEntries(entries, notebookId, archiveTitle, undefined, decisions, origin);
  }
  async function importEntries(entries, notebookId, archiveTitle, official, decisions, origin) {
    const names = Object.keys(entries);
    const backup = entries["workspace.json"];
    if (backup) {
      let manifest;
      try { manifest = JSON.parse(strFromU8(backup)); } catch {}
      if (manifest?.format === "kanso-workspace" || (Array.isArray(manifest?.notes) && Array.isArray(manifest.notebooks)))
        return importBackup(entries, manifest, {}, origin);
    }
    const html = names.filter((name) => /\.html?$/i.test(name)),
      markdown = names.filter((name) => /\.(md|markdown)$/i.test(name));
    const isNotion = names.some((name) => /\.(md|markdown|csv|html?)$/i.test(name) && notionId(name)) ||
      html.some((name) => /<article\b[^>]*\bclass=["'][^"']*\bpage\b/i.test(strFromU8(entries[name])) && /class=["']page-title["']/i.test(strFromU8(entries[name])));
    const catalog = official?.catalog || (isNotion ? readNotionCatalog(ctx.dataDir, entries) : null);
    if (!html.length && entries["note.json"] && markdown.length) {
      // Earlier single-note ZIPs contain a Markdown rendition and the original note.
      let note;
      try { note = JSON.parse(strFromU8(entries["note.json"])); } catch {}
      if (note?.kind && note.content && entries[filename(note.title) + ".md"])
        return [copyStandaloneNote(note, notebookId)];
    }
    if (!html.length && !markdown.length && !names.some((name) => /\.csv$/i.test(name)))
      throw new Error("ZIP 裡沒有筆記或 HTML 專案");
    if (
      !isNotion && html.length &&
      (!markdown.length || names.some((name) => /\.(js|css|json)$/i.test(name)))
    ) {
      const entry =
          html.find((name) => /(^|\/)index\.html?$/i.test(name)) || html[0],
        files = {};
      for (const name of names)
        if (textFile.test(name)) files[name] = strFromU8(entries[name]);
      const note = ctx.createNote({
        title: parseHTML(files[entry]).document.querySelector("title")?.textContent.trim() ||
          (/^index\.html?$/i.test(path.basename(entry)) ? archiveTitle : path.parse(entry).name),
        kind: "html",
        notebook_id: notebookId,
        content: { files, entry },
      });
      ctx.db.exec(
        "CREATE TABLE IF NOT EXISTS html_assets(note_id TEXT NOT NULL,path TEXT NOT NULL,mime TEXT NOT NULL,data BLOB NOT NULL,PRIMARY KEY(note_id,path))",
      );
      for (const name of names)
        if (!textFile.test(name))
          ctx.db
            .prepare(
              "INSERT OR REPLACE INTO html_assets(note_id,path,mime,data) VALUES (?,?,?,?)",
            )
            .run(
              note.id,
              name,
              mime.lookup(name) || "application/octet-stream",
              Buffer.from(entries[name]),
            );
      return [note];
    }
    const knownBySource = new Map();
    // A vault entry is identified by its archive, destination and relative path.
    // Existing pre-provenance imports can be matched by their original folder path.
    const vaultDestination = notebookId || "inbox";
    const isVault = !isNotion && markdown.length > 0;
    const knownVault = new Map(), vaultFolders = new Map([[".", vaultDestination]]), vaultAssets = new Map();
    const renamedVaultFolders = new Map();
    const vaultNoteIds = [];
    const archiveSource = name => ({ provider: "obsidian", path: name, archive: archiveTitle, destination: vaultDestination });
    const vaultKey = name => JSON.stringify(["obsidian", archiveTitle, name]);
    if (isVault) {
      const books = new Map(ctx.listNotebooks().map(book => [book.id, book]));
      function folderChain(id) {
        const chain = [];
        while (id && id !== vaultDestination && id !== "inbox" && !chain.some(book => book.id === id)) {
          const book = books.get(id);
          if (!book) return null;
          chain.unshift(book);
          id = book.parent_id;
        }
        return (vaultDestination === "inbox" ? !id || id === "inbox" : id === vaultDestination) ? chain : null;
      }
      const rows = ctx.db.prepare(`SELECT n.id,n.kind,n.notebook_id,json_extract(n.content,'$.source') AS source,
        json_extract(v.source,'$.content.source') AS imported_source
        FROM notes n LEFT JOIN notion_import_versions v ON v.note_id=n.id
        WHERE n.trashed=0 AND (json_extract(n.content,'$.source.provider')='obsidian'
          OR json_extract(v.source,'$.content.source.provider')='obsidian') ORDER BY n.created_at,n.id`).all();
      for (const row of rows) {
        const recorded = JSON.parse(row.imported_source || "null");
        const source = recorded?.archive === archiveTitle && recorded.destination === vaultDestination
          ? recorded : JSON.parse(row.source || "null");
        if (typeof source?.path !== "string") continue;
        const chain = folderChain(row.notebook_id);
        const directory = path.posix.dirname(source.path);
        const expected = directory === "." ? "" : directory;
        const sameFolder = chain && chain.map(book => book.name).join("/") === expected;
        const canonical = source.archive === archiveTitle && source.destination === vaultDestination;
        const legacy = !source.archive && sameFolder;
        if (!canonical && !legacy) continue;
        // Prefer the recorded archive over an older import with no archive identity.
        if (!knownVault.has(source.path) || (canonical && !knownVault.get(source.path).canonical))
          knownVault.set(source.path, { ...row, canonical });
        vaultNoteIds.push(row.id);
        for (const [name, id] of Object.entries(source.attachments || {})) if (!vaultAssets.has(name)) vaultAssets.set(name, id);
        // Source paths still identify the folder after its display name changes.
        const sourceFolders = expected.split("/").filter(Boolean);
        if (canonical && chain?.length === sourceFolders.length) {
          let folder = "";
          chain.forEach((book, index) => {
            folder = folder ? folder + "/" + sourceFolders[index] : sourceFolders[index];
            if (!renamedVaultFolders.has(folder)) renamedVaultFolders.set(folder, book.id);
          });
        }
        if (sameFolder) {
          let folder = "";
          for (const book of chain) {
            folder = folder ? folder + "/" + book.name : book.name;
            if (!vaultFolders.has(folder)) vaultFolders.set(folder, book.id);
          }
        }
      }
      for (const [folder, id] of [...renamedVaultFolders].sort(([a], [b]) => a.split("/").length - b.split("/").length)) {
        if (vaultFolders.has(folder)) continue;
        const parent = vaultFolders.get(path.posix.dirname(folder));
        const matches = [...books.values()].filter(book => book.name === path.posix.basename(folder) &&
          (book.parent_id || "inbox") === parent);
        // A moved note must not redirect later imports out of its original folder.
        vaultFolders.set(folder, matches.length === 1 ? matches[0].id : id);
      }
    }
    if (isNotion) {
      for (const row of ctx.db.prepare("SELECT id,kind,source_url FROM notes WHERE trashed=0 AND source_url LIKE 'https://www.notion.so/%' ORDER BY trashed DESC").iterate())
        knownBySource.set(notionKey(row.source_url), row);
    }
    const pages = new Map(), byNotionId = new Map(), folderPages = new Map(), aliases = new Map();
    const assets = new Map(), assetNames = new Map(), assetsByNativeId = new Map();
    const archiveFolders = new Set(names.map((name) => path.posix.dirname(name)));
    const nativeCsv = new Map();
    if (isNotion) for (const name of names) {
      const id = notionId(name);
      if (id && /\.csv$/i.test(name) && !notionAttachmentId(name) && (!nativeCsv.has(id) || /_all\.csv$/i.test(name))) nativeCsv.set(id, name);
    }
    const htmlPage = (name) => notionId(name) || /<article\b[^>]*\bclass=["'][^"']*\bpage\b/i.test(strFromU8(entries[name]));
    const recordsByPath = official?.byPath || new Map();
    if (!official && catalog?.templateOnly.size && names.some((n) => catalog.databases.has(notionId(n)))) {
      for (const id of catalog.templateOnly) {
        const record = catalog.databases.get(id);
        const name = filename(record.title) + " " + id + ".csv";
        if (!entries[name]) { entries[name] = strToU8(""); names.push(name); }
        recordsByPath.set(name, { ...record, kind: "database" });
      }
    }
    const portableDatabases = new Map(markdown.map(name => [name, portableDatabaseMetadata(strFromU8(entries[name]))]).filter(([, metadata]) => metadata));
    const portableCsv = new Map([...portableDatabases.keys()].map(name => [name.replace(/\.(md|markdown)$/i, ".csv"), name]));
    const candidates = names.filter((name) => /\.(md|markdown|html?|csv)$/i.test(name));
    for (const name of candidates) {
      if (portableCsv.has(name)) continue;
      if (isNotion && notionAttachmentId(name)) continue;
      if (isNotion && /\.html?$/i.test(name) && !htmlPage(name)) continue;
      if (isNotion && /_all\.csv$/i.test(name) && entries[name.replace(/_all(\.csv)$/i, "$1")]) continue;
      const nativeId = isNotion ? notionId(name) || (/\.html?$/i.test(name) && notionKey(parseHTML(strFromU8(entries[name])).document.querySelector("article.page")?.id)) : undefined;
      if (nativeId && byNotionId.has(nativeId)) {
        aliases.set(name, byNotionId.get(nativeId));
        continue;
      }
      const sourceNoteId = nativeId && blockId(nativeId);
      const vaultEntry = isVault && /\.(md|markdown)$/i.test(name) && !portableDatabases.has(name);
      const existing = nativeId ? knownBySource.get(nativeId) : vaultEntry ? knownVault.get(name) : undefined;
      const id = existing?.id || (sourceNoteId && !ctx.db.prepare("SELECT 1 FROM notes WHERE id=?").get(sourceNoteId) ? sourceNoteId : randomUUID());
      const record = recordsByPath.get(name);
      const nativeBody = record?.kind === "page" && !record.content?.trim() && typeof record.htmlBody === "string" && record.htmlBody.trim();
      const rich = record?.kind === "page" && (nativeBody || !record.content?.trim() || notionMarkup.test(record.content));
      const portable = portableDatabases.get(name);
      const kind = portable || /\.csv$/i.test(name) || nativeCsv.has(nativeId) || catalog?.databases.get(nativeId) ? "database" : rich || /\.html?$/i.test(name) ? "document" : "markdown";
      const allRows = name.replace(/(\.csv)$/i, "_all$1");
      let source = strFromU8(kind === "database" && isNotion && entries[allRows] ? entries[allRows] : entries[name]);
      const nativeHtml = isNotion && !record && /\.html?$/i.test(name);
      if (nativeHtml) source = nativeNotionArticle(source);
      const native = nativeHtml ? nativeNotionPage(source) : undefined;
      const csvName = nativeCsv.get(nativeId);
      const csvSource = csvName && strFromU8(entries[csvName]);
      let title = exportTitle(name);
      if (nativeId && kind === "markdown") {
        const heading = /^\uFEFF?\s*#\s+([^\r\n]+)/.exec(source)?.[1].trim();
        const safeTitle = (value) => value.replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, " ").trim();
        if (heading && safeTitle(heading).startsWith(safeTitle(title))) title = heading;
      }
      if (portable?.title) title = portable.title;
      if (native?.title) title = native.title;
      title = native?.title || notionTitle(record?.title || catalog?.pages.get(nativeId)?.title || catalog?.databases.get(nativeId)?.title, catalog?.titles) || title;
      if (title === "Untitled" && catalog?.bodies.get(nativeId)?.title === "New page") title = "New page";
      const plan = { id, kind, title, name, source, nativeId, native, csvSource, record, nativeBody, existing, portable, ...(vaultEntry && { importSourceId: vaultKey(name) }),
        archiveExported: !official && (native || nativeCsv.has(nativeId)), templateOnly: catalog?.templateOnly.has(nativeId) };
      pages.set(name, plan);
      if (portable) aliases.set(name.replace(/\.(md|markdown)$/i, ".csv"), plan);
      if (nativeId) byNotionId.set(nativeId, plan);
      if (nativeId) {
        const [long, ...short] = notionFolders(csvName || name, nativeId);
        plan.folder = [long, ...short].find((dir) => archiveFolders.has(dir)) || short[1];
        if (!folderPages.has(plan.folder)) folderPages.set(plan.folder, plan);
      }
      folderPages.set(name.slice(0, -path.posix.extname(name).length), plan);
      if (nativeHtml) entries[name] = new Uint8Array();
    }
    for (const parent of [...pages.values()]) {
      for (const collection of parent.native?.collections || []) {
        let plan = byNotionId.get(collection.id);
        if (!plan) {
          const existing = knownBySource.get(collection.id), id = existing?.id || blockId(collection.id);
          const meta = catalog?.databases.get(collection.id);
          const title = notionTitle(meta?.title || collection.title, catalog?.titles) || "Untitled";
          const name = path.posix.join(parent.folder, filename(title) + " " + collection.id + ".csv");
          plan = { name, id, kind: "database", title, existing, nativeId: collection.id, source: "", record: { ...meta, kind: "database" } };
          pages.set(name, plan);
          byNotionId.set(collection.id, plan);
        }
        plan.archiveExported = true;
        plan.nativeCollection ||= collection;
        plan.parentPlan ||= parent;
      }
    }
    if (!pages.size) throw new Error("ZIP 裡沒有筆記或 HTML 專案");
    if (isNotion) {
      for (const [name, page] of pages) {
        if (page.kind !== "database") continue;
        const all = name.replace(/(\.csv)$/i, "_all$1");
        if (entries[all] && !pages.has(all)) aliases.set(all, page);
      }
    }
    for (const name of names) {
      if (catalog?.ignored.has(name)) continue;
      if (pages.has(name) && !aliases.has(name.replace(/(\.csv)$/i, "_all$1"))) continue;
      // The selected CSV view remains available alongside the database's full set of rows.
      if (aliases.has(name) || (isNotion && /(^|\/)index\.html?$/i.test(name) && !htmlPage(name))) continue;
      const filename = path.posix.basename(name), id = randomUUID();
      let owner = pages.get(name);
      for (let dir = path.posix.dirname(name); !owner && dir !== "."; dir = path.posix.dirname(dir)) owner = folderPages.get(dir);
      const nativeFileId = isNotion && notionAttachmentId(name);
      const candidates = nativeFileId ? ctx.db.prepare("SELECT id,path FROM attachments WHERE id=? OR (note_id IS ? AND name=?) ORDER BY created_at DESC").all(nativeFileId, owner?.id || null, filename)
        : isVault && vaultNoteIds.length ? ctx.db.prepare("SELECT id,path FROM attachments WHERE name=? AND (id=? OR note_id IN (SELECT value FROM json_each(?)) OR note_id IS NULL) ORDER BY CASE WHEN id=? THEN 0 ELSE 1 END,created_at DESC").all(filename, vaultAssets.get(name) || "", JSON.stringify(vaultNoteIds), vaultAssets.get(name) || "")
        : owner?.existing ? ctx.db.prepare("SELECT id,path FROM attachments WHERE note_id=? AND name=? ORDER BY created_at DESC").all(owner.id, filename) : [];
      const prior = candidates.find(item => {
        const file = path.join(ctx.dataDir, "attachments", item.path);
        return existsSync(file) && readFileSync(file).equals(Buffer.from(entries[name]));
      });
      const attachmentId = prior?.id || (nativeFileId && !candidates.some(item => item.id === nativeFileId) ? nativeFileId : id);
      const asset = { id: attachmentId, existing: !!prior, changed: candidates.length > 0 && !prior, filename, url: "/attachments/" + attachmentId + "/" + encodeURIComponent(filename), owner: owner?.id };
      assets.set(name, asset);
      if (nativeFileId) assetsByNativeId.set(nativeFileId, asset);
      assetNames.set(filename, assetNames.has(filename) ? null : asset);
    }
    const stagedAssets = new Map();
    function stagedAsset(item, owner) {
      if (stagedAssets.has(item.file)) return stagedAssets.get(item.file);
      let reference = [item.reference, item.originalUrl, item.path].filter(Boolean).join(" ");
      try { reference = decodeURIComponent(reference); } catch {}
      for (const match of reference.matchAll(/[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}/gi)) {
        const native = assetsByNativeId.get(match[0].toLowerCase());
        if (native) { native.owner ||= owner; return native; }
      }
      const nativeId = blockId(path.parse(item.path).name) || "notion-asset-" + path.basename(item.path);
      const filename = path.basename(item.name || item.path);
      const candidates = ctx.db.prepare("SELECT id,name,path FROM attachments WHERE id=? OR (note_id IS ? AND name=?) ORDER BY created_at DESC").all(nativeId, owner || null, filename);
      const prior = candidates.find(row => {
        const file = path.join(ctx.dataDir, "attachments", row.path);
        return existsSync(file) && readFileSync(file).equals(readFileSync(item.file));
      });
      const id = prior?.id || (candidates.some(row => row.id === nativeId) ? randomUUID() : nativeId);
      const asset = { id, filename, owner, existing: Boolean(prior), changed: candidates.length > 0 && !prior, file: item.file, mime: item.mimeType,
        url: "/attachments/" + id + "/" + encodeURIComponent(filename) };
      stagedAssets.set(item.file, asset);
      return asset;
    }
    for (const item of official ? new Set(catalog?.assetFiles?.values()) : []) {
      const owner = item.pageIds?.map((id) => byNotionId.get(notionKey(id))).find(Boolean);
      if (owner) stagedAsset(item, owner.id);
    }
    function targetUrl(address, page) {
      if (!address) return;
      if (assetsByNativeId.size && /^(?:notion-file-|https?:\/\/[^/]*(?:amazonaws\.com|notion-static\.com)|file:\/\/)/i.test(address)) {
        let reference = address;
        try { reference = decodeURIComponent(reference); } catch {}
        for (const match of reference.matchAll(/[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}/gi)) {
          const native = assetsByNativeId.get(match[0].toLowerCase());
          if (native) { native.owner ||= page.id; return native.url; }
        }
      }
      const item = catalog?.assetFiles?.get(notionAssetReference(address));
      if (item) return stagedAsset(item, page?.id).url;
      if (isNotion && address.startsWith("/icons/")) return new URL(address, "https://www.notion.so").href;
      const networkPath = address.replace(/^https?:\/\/(?:app\.notion\.com|www\.notion\.so)(?=\/\/)/i, "");
      if (/^\/\/[\w.-]+\//.test(networkPath)) return "https:" + networkPath;
      let decoded, remoteId, fragment = "";
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(address)) {
        if (!isNotion || !/^https?:\/\//i.test(address)) return;
        const url = URL.parse(address);
        if (!url || !/(^|\.)notion\.(?:so|site|com)$/i.test(url.hostname)) return;
        remoteId = blockId(url.searchParams.get("p") || url.pathname.match(/([a-f\d]{32}|[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12})\/?$/i)?.[1] || "").replaceAll("-", "");
        if (!remoteId) return;
        fragment = url.hash;
      } else if (address.startsWith("/")) {
        if (!isNotion) return;
        const url = URL.parse(address, "https://app.notion.com");
        const id = url?.pathname.match(/^\/(?:p\/)?([a-f\d]{32}|[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12})\/?$/i)?.[1];
        if (!id) return;
        remoteId = notionKey(id);
        if (!getPage(remoteId)) return url.href;
        fragment = url.hash;
      } else {
        const hash = address.indexOf("#");
        fragment = hash < 0 ? "" : address.slice(hash);
        try {
          decoded = decodeURIComponent(address.split(/[?#]/, 1)[0]).replace(/\\([()])/g, "$1");
        } catch { return; }
      }
      const relative = decoded && path.posix.normalize(path.posix.join(path.posix.dirname(page.name), decoded));
      const target = remoteId ? getPage(remoteId) : relative ? pages.get(relative) || aliases.get(relative) ||
        (isNotion && /\.(?:html?|md|markdown|csv)$/i.test(decoded) && getPage(notionId(decoded))) : page;
      if (target && (relative || remoteId || (isNotion && fragment))) {
        const block = isNotion && target.kind === "document" && blockId(fragment.slice(1));
        return "/?note=" + encodeURIComponent(target.id) + (block ? "&block=" + block : fragment);
      }
      const asset = assets.get(relative);
      if (asset) {
        asset.owner ||= page.id;
        return asset.url + fragment;
      }
    }
    const archiveDatabases = new Map();
    const childrenOf = new Map();
    const getPage = (id) => byNotionId.get(id) || knownBySource.get(id);
    const noteId = (id) => getPage(id)?.id || (id && blockId(id));
    const sourceGroups = new Map();
    for (const plan of pages.values()) {
      let meta = catalog?.databases.get(plan.nativeId);
      const selected = meta?.dataSources?.find((source) => notionKey(source.url) === plan.nativeId);
      if (selected) {
        const views = meta.views?.filter((view) => !view.dataSourceUrl || notionKey(view.dataSourceUrl) === plan.nativeId);
        meta = { ...meta, id: plan.nativeId, title: selected.name || plan.title, dataSources: [selected], views };
        plan.title = selected.name || plan.title;
      }
      plan.definition = meta;
      const sourceId = notionKey(meta?.dataSources?.[0]?.url);
      if (!sourceId) continue;
      if (!sourceGroups.has(sourceId)) sourceGroups.set(sourceId, []);
      sourceGroups.get(sourceId).push(plan);
    }
    for (const [sourceId, plans] of sourceGroups) {
      const original = plans.find((plan) => plan.nativeId === sourceId && nativeCsv.has(plan.nativeId))
        || plans.find((plan) => nativeCsv.has(plan.nativeId) && (!plan.nativeCollection?.target || plan.nativeCollection.target === plan.nativeId))
        || plans.find((plan) => plan.title === catalog.databases.get(plan.nativeId).dataSources[0].name) || plans[0];
      archiveDatabases.set(sourceId, original);
      for (const plan of plans) {
        archiveDatabases.set(plan.nativeId, original);
        if (plan !== original) plan.databaseSourceId = original.id;
      }
    }
    for (const plan of pages.values()) {
      const target = plan.nativeCollection && byNotionId.get(plan.nativeCollection.target);
      if (target?.kind === "database" && target !== plan) plan.databaseSourceId = target.databaseSourceId || target.id;
    }
    for (const plan of pages.values()) {
      const parent = plan.parentPlan || folderPages.get(path.posix.dirname(plan.name));
      const meta = catalog?.pages.get(plan.nativeId);
      const databaseId = notionKey(meta?.databaseId || meta?.dataSourceUrl);
      const dbPlan = archiveDatabases.get(notionKey(meta?.dataSourceUrl)) || byNotionId.get(databaseId) || archiveDatabases.get(databaseId)
        || archiveDatabases.get(catalog?.templateParents.get(plan.nativeId)) || (parent?.kind === "database" && parent);
      if (dbPlan) plan.parentDatabase = dbPlan;
      if (!dbPlan) continue;
      if (!childrenOf.has(dbPlan.id)) childrenOf.set(dbPlan.id, { byId: new Map(), byTitle: new Map() });
      const children = childrenOf.get(dbPlan.id);
      if (plan.nativeId) children.byId.set(plan.nativeId, plan);
      children.byTitle.set(plan.title, children.byTitle.has(plan.title) ? null : plan);
    }
    const databaseId = (id) => {
      if (!id) return;
      const actual = archiveDatabases.get(id) || getPage(id);
      if (actual?.kind === "database") return actual.id;
      const definition = catalog?.databases.get(id);
      return definition && noteId(notionKey(definition.id));
    };
    const inlineRows = new Map();
    if (isNotion) {
      for (const page of pages.values()) {
        if (!page.native?.collections.length || !page.source.includes("cell-title")) continue;
        const doc = parseHTML(page.source).document;
        for (const table of doc.querySelectorAll(".collection-content[id]")) {
          const owner = getPage(notionKey(table.id));
          if (!owner) continue;
          const links = [];
          for (const cell of table.querySelectorAll("td.cell-title a[href]")) {
            const local = targetUrl(cell.getAttribute("href"), page);
            const childId = local && new URL(local, "http://kanso.local").searchParams.get("note");
            if (childId) links.push({ title: cell.textContent.trim(), id: notionKey(childId) });
          }
          if (links.length) inlineRows.set(owner.id, links);
        }
      }
    }
    function findAsset(address, page) {
      if (!page || !address) return;
      if (address.startsWith("/attachments/")) return address;
      const relative = targetUrl(address, page);
      if (relative?.startsWith("/attachments/")) return relative;
      let filename;
      try { filename = decodeURIComponent(String(address).split(/[?#]/, 1)[0]).split("/").pop(); }
      catch { return; }
      const pageFolder = page.name.slice(0, -path.posix.extname(page.name).length);
      const asset = assets.get(pageFolder + "/" + filename) || assetNames.get(filename);
      if (asset) { asset.owner ||= page.id; return asset.url; }
    }
    const rewriteVault = isNotion ? null : vaultLinks(pages, assets);
    for (const page of pages.values()) {
      const resolve = (address) => targetUrl(address, page);
      if (page.kind === "markdown") {
        const resolveEmbed = (name) => {
          const asset = assetNames.get(name);
          if (!asset) return;
          asset.owner ||= page.id;
          return asset.url;
        };
        page.content = { markdown: rewriteMarkdownUrls(rewriteVault ? rewriteVault(page) : page.source, resolve, (name) => resolve(name) || resolveEmbed(name)), ...(!isNotion ? { source: archiveSource(page.name) } : {}) };
      } else if (page.kind === "database" && page.portable) {
        const csv = entries[page.name.replace(/\.(md|markdown)$/i, ".csv")];
        page.content = readPortableDatabase(page.source, csv && strFromU8(csv), resolve).content;
      } else if (page.kind === "database") {
        const children = childrenOf.get(page.id) || { byId: new Map(), byTitle: new Map() };
        let base;
        if (page.csvSource !== undefined) base = csvContent(page.csvSource, (title) => children.byTitle.get(title)?.id, true, false);
        else if (/\.html?$/i.test(page.name)) {
          const doc = parseHTML(page.source).document;
          const table = doc.querySelector(".collection-content table, table.collection-content, table");
          const lines = Array.from(table?.rows || table?.querySelectorAll("tr") || [], (tr) =>
            Array.from(tr.querySelectorAll("th,td"), (td) => '"' + td.textContent.replaceAll('"', '""') + '"').join(","));
          base = csvContent(lines.join("\n"), undefined, false, false);
          const sourceRows = Array.from(table?.querySelectorAll("tr") || []).slice(1);
          base.rows.forEach((row, i) => {
            const href = sourceRows[i]?.querySelector("a[href]")?.getAttribute("href");
            if (href) row.sourceRowId = notionKey(href);
          });
        } else base = page.record && !page.source ? { properties: [], rows: [] } : csvContent(page.source, (title) => children.byTitle.get(title)?.id, false, false);
        if (inlineRows.has(page.id)) {
          const rowLinks = new Map();
          for (const item of inlineRows.get(page.id)) {
            if (!rowLinks.has(item.title)) rowLinks.set(item.title, []);
            rowLinks.get(item.title).push(item.id);
          }
          for (const row of base.rows) row.sourceRowId ||= rowLinks.get(row.title)?.shift();
        }
        let definition = page.definition;
        let listedRows = catalog?.rows.get(notionKey(definition?.dataSources?.[0]?.url || definition?.id)) || [];
        if (!official && page.nativeId && (page.csvSource !== undefined || page.nativeCollection)) {
          const available = [...children.byId.values()].filter((child) => child.kind !== "database" && !catalog.templateIds.has(child.nativeId));
          const known = new Set(listedRows.map((row) => notionKey(row.id)));
          listedRows = [...listedRows, ...available.filter((child) => !known.has(child.nativeId)).map((child) => ({
            id: child.nativeId, title: child.title, properties: Object.fromEntries((child.native?.fields || []).map((field) => [field.name, field.value])),
          }))];
          if (!definition && (available.some((child) => child.native) || page.nativeCollection)) {
            const schema = Object.fromEntries(base.properties.map((p) => [p.name, { name: p.name, type: p.id === "title" ? "title" : "text" }]));
            for (const child of available) for (const field of child.native?.fields || []) {
              const property = schema[field.name] ||= { name: field.name };
              if (property.type === "title") continue;
              property.type = field.type;
              if (!field.choices.length) continue;
              property.options ||= [];
              for (const choice of field.choices) if (!property.options.some((option) => option.name === choice.name)) property.options.push(choice);
            }
            definition = { id: page.nativeId, dataSources: [{ schema }], views: [{ name: page.title, type: "table", sorts: page.nativeCollection?.sorts || [] }] };
          }
        }
        page.content = definition ? restoreNotionDatabase(definition, page.databaseSourceId ? { ...base, rows: [] } : base, page.databaseSourceId ? [] : listedRows, children, {
          noteId, databaseId, catalog, nativeExport: !official && nativeCsv.has(page.nativeId), page: getPage, rowByTitle: (databaseId, title) => childrenOf.get(databaseId)?.byTitle.get(title)?.id,
          asset: (address, owner) => findAsset(address, owner || page),
        }) : inferCsvTypes(base);
      } else if (!page.source.trim()) {
        page.content = { blocks: [] };
      } else {
        const options = { databaseId: (id) => getPage(id)?.id,
          typedRow: Boolean(page.parentDatabase) };
        let html = page.source;
        if (page.nativeBody) html = notionHtml("<html><body><article>" + page.source + "</article></body></html>", resolve, options).html;
        else if (page.record) html = notionContentHtml(page.source, resolve,
          (id, source) => getPage(id)?.id || archiveDatabases.get(source)?.id, (url) => catalog?.synced?.get(url)).html;
        else if (isNotion) {
          const captured = catalog.bodies.get(page.nativeId);
          const syncedBlocks = [...(captured?.content || "").matchAll(/<synced-block(-reference)?\b[^>]*?\burl="([^"]+)"/gi)]
            .map((match) => {
              const [, reference, url] = match;
              const rest = captured.content.slice(match.index + match[0].length);
              const end = rest.search(/<\/synced-block(?:-reference)?>/i);
              const body = end >= 0 ? rest.slice(rest.indexOf(">") + 1, end) : "";
              return { url, original: reference && catalog.synced.get(url), hasContent: Boolean(body.replace(/<[^>]*>/g, "").trim()) };
            });
          const converted = notionHtml(page.source, resolve, { ...options, syncedBlocks });
          html = converted.unmatchedSynced
            ? notionContentHtml(captured.content, resolve, (id, source) => getPage(id)?.id || databaseId(source), (url) => catalog.synced.get(url)).html
            : converted.html;
        }
        page.content = { blocks: await htmlBlocks(html) };
      }
      if (page.databaseSourceId) {
        delete page.content.templates;
        delete page.content.defaultPageTemplate;
        if (page.content.source?.dataSources)
          page.content.source.dataSources = page.content.source.dataSources.map(({ url, name }) => ({ url, name }));
      }
      for (const template of page.content.templates || []) {
        const raw = catalog.templates.get(template.id);
        if (!raw || typeof raw.content !== "string") continue;
        const converted = notionContentHtml(raw.content, resolve, (id, source) => noteId(id) || databaseId(source), (url) => catalog?.synced?.get(url));
        template.kind = "document";
        template.content = { blocks: raw.content.trim() ? await htmlBlocks(converted.html) : [] };
        template.embedded = converted.embedded.filter((item) => item.inline);
        for (const [name, value] of Object.entries(raw.dynamicProperties || {})) {
          const field = page.content.properties?.find((p) => p.name === name || p.id === name);
          if (field && value?.type === "relative_date") template.properties[field.id] = { type: "relative", value: value.value };
        }
        const icon = raw.icon?.emoji;
        if (icon) template.icon = icon;
      }
      if (page.nativeId) {
        const meta = page.record || catalog?.bodies?.get(page.nativeId) || catalog?.pages?.get(page.nativeId);
        if (meta) {
          page.icon = notionMedia(meta.icon, resolve);
          // The native placement has the default database icon when Notion omits an old upload.
          if (page.nativeCollection && /^https?:\/\/[^/]*amazonaws\.com\/secure\.notion-static\.com\//i.test(page.icon)) {
            page.content.source = { ...page.content.source, originalIcon: page.icon };
            page.icon = "";
          }
          const cover = notionMedia(meta.cover, resolve);
          if (cover) page.content.cover = cover;
          if (meta.fullWidth !== undefined) page.content.fullWidth = meta.fullWidth;
          if (meta.updatedAt) page.content.sourceUpdatedAt = meta.updatedAt;
          if (meta.createdAt) page.content.sourceCreatedAt = meta.createdAt;
        }
        if (page.native?.icon) page.icon = resolve(page.native.icon) || page.native.icon;
        if (page.native?.cover) page.content.cover = resolve(page.native.cover) || page.native.cover;
        for (const match of page.source.matchAll(/(?:href|src|data|poster)="[^"]*?attachments\/([a-f\d-]{36})\//gi)) {
          const asset = assetsByNativeId.get(match[1].toLowerCase());
          if (asset) asset.owner ||= page.id;
        }
        const parent = page.parentPlan || page.parentDatabase || folderPages.get(path.posix.dirname(page.name));
        page.content.source = { ...page.content.source, provider: "notion", id: page.nativeId, path: page.name,
          ...(parent?.nativeId && { parentId: parent.nativeId }),
          ...(!parent && catalog.rootOrder.has(page.nativeId) && { position: catalog.rootOrder.get(page.nativeId) }) };
      }
      page.sourceBlockIds = [...String(page.source || "").matchAll(/\b(?:id|data-id)=["']([a-f\d]{8}(?:-?[a-f\d]{4}){3}-?[a-f\d]{12})["']/gi)].map(match => blockId(match[1]));
      delete page.source;
    }
    const plansById = new Map([...pages.values()].map((page) => [page.id, page]));
    for (const page of pages.values()) {
      for (const property of page.content.properties || []) {
        if (property.reciprocalPropertyUrl) {
          const target = plansById.get(property.targetDatabaseId);
          const peer = target?.content.properties?.find((p) => p.sourcePropertyUrl === property.reciprocalPropertyUrl);
          if (peer) property.reciprocalPropertyId = peer.id;
        }
        for (const action of property.automation?.actions || []) {
          const target = plansById.get(action.databaseId);
          if (!target || !action.properties) continue;
          const properties = target.content.properties || [];
          action.properties = Object.fromEntries(Object.entries(action.properties).map(([name, value]) => [
            properties.find((p) => p.id === name || p.name === name)?.id || name, value,
          ]));
        }
      }
    }
    for (const group of sourceGroups.values()) {
      const canonical = group.find((p) => !p.databaseSourceId);
      if (!canonical) continue;
      const gallery = group.some((p) => p.content.views?.some((view) => view.type === "gallery" && view.cover?.type === "page_content"));
      if (gallery) {
        for (const row of canonical.content.rows) {
          const child = plansById.get(row.noteId);
          if (!child) continue;
          let body;
          if (child.kind === "markdown") body = marked.parse(child.content.markdown, { async: false });
          if (child.kind === "document") body = await ctx.blockEditor().blocksToHTMLLossy(child.content.blocks);
          if (!body) continue;
          const doc = parseHTML("<html><body>" + body + "</body></html>").document;
          if (doc.querySelector("h1")?.textContent.trim() === child.title) doc.querySelector("h1").remove();
          const first = doc.querySelector("p,li,blockquote,pre,h2,h3");
          if (first?.textContent.trim()) row.preview = first.textContent.trim().slice(0, 240);
          const image = doc.querySelector("img[src]")?.getAttribute("src");
          if (image) row.previewImage = image;
        }
      }
      for (const plan of group) {
        if (!plan.databaseSourceId) continue;
        const { properties, rows, ...view } = plan.content;
        plan.content = { ...view, databaseSourceId: plan.databaseSourceId };
      }
    }
    for (const plan of pages.values()) {
      if (plan.databaseSourceId && !plan.content.databaseSourceId) {
        const { properties, rows, ...view } = plan.content;
        plan.content = { ...view, databaseSourceId: plan.databaseSourceId };
      }
      for (const row of plan.content.rows || []) {
        const cover = plansById.get(row.noteId)?.content.cover;
        if (!row.cover && cover) row.cover = cover;
      }
      for (const template of plan.content.templates || []) {
        const children = [];
        for (const item of template.embedded || []) {
          const child = plansById.get(item.id);
          if (!child || child === plan) continue;
          const snapshot = { id: child.id, title: child.title, kind: child.kind, content: child.content, sourceId: item.sourceId };
          if (child.templateOnly) {
            const rowNotes = [];
            for (const row of child.content.rows || []) {
              const raw = catalog.templateRows.get(notionKey(row.id));
              if (typeof raw?.content !== "string") continue;
              const id = noteId(notionKey(raw.id));
              const resolve = (address) => targetUrl(address, child);
              const rich = !raw.content.trim() || notionMarkup.test(raw.content);
              const content = rich ? { blocks: raw.content.trim() ? await htmlBlocks(notionContentHtml(raw.content, resolve, (id, source) => noteId(id) || databaseId(source), (url) => catalog.synced.get(url)).html) : [] }
                : { markdown: rewriteMarkdownUrls(raw.content, resolve) };
              row.noteId = id;
              rowNotes.push({ id, title: notionTitle(raw.title, catalog.titles) || row.title, kind: rich ? "document" : "markdown", content });
            }
            if (rowNotes.length) snapshot.children = rowNotes;
          }
          children.push(snapshot);
        }
        if (children.length) template.children = children;
        delete template.embedded;
      }
    }
    if (isNotion) linkExportedNotionBlocks(pages);
    const allAssets = [...assets.values(), ...stagedAssets.values()];
    for (const plan of pages.values()) {
      const body = JSON.stringify([plan.content, plan.icon]);
      plan.changedAssets = allAssets.filter(asset => asset.changed && body.includes(asset.id)).map(asset => asset.filename);
      if (plan.importSourceId) {
        const referenced = [...assets].filter(([, asset]) => body.includes(asset.id));
        if (referenced.length) plan.content.source.attachments = Object.fromEntries(referenced.map(([name, asset]) => [name, asset.id]));
      }
    }
    const review = isNotion || isVault ? await notionReview.prepare([...pages.values()], decisions) : null;
    const pendingReview = () => Object.assign([], { review: { name: archiveTitle, provider: isNotion ? "notion" : "obsidian", entries: review.entries, counts: review.counts, ...(review.stale && { stale: true }) } });
    if (review?.pending) return pendingReview();
    const states = new Map((review?.states || []).map(state => [state.plan.id, state]));
    const updating = (review?.states || []).filter(state => state.action === "update");
    if (updating.some(state => state.current.kind !== state.plan.kind))
      throw new Error("來源的筆記格式已變更，請保留本地或另存來源版本。");
    // Load every shared document before checking the complete selection. A
    // second device's edits made while the preview was open must be reviewed.
    const live = await Promise.all(updating.map(async state => [state, await ctx.getDoc(state.plan.id)]));
    for (const [state, doc] of live) {
      const current = ctx.getNote(state.plan.id);
      if (!sameImport(importExpected({ ...current, content: ctx.projectDocument(state.plan.id, doc, current) }), state.expected)) {
        const fresh = await notionReview.prepare([...pages.values()], decisions);
        Object.assign(review, fresh, { stale: true });
        return pendingReview();
      }
    }
    const folders = isVault ? vaultFolders : new Map([[".", notebookId || "inbox"]]);
    function ensureFolder(folder) {
      if (folders.has(folder)) return folders.get(folder);
      const parent = ensureFolder(path.posix.dirname(folder));
      const group = folderPages.get(folder);
      const title = group?.title || path.posix.basename(folder).replace(/ [a-f\d-]{32,36}$/i, "");
      const parentId = parent === "inbox" ? null : parent;
      const sourceFolderId = group?.nativeId && "notion-folder-" + group.nativeId;
      let book = sourceFolderId ? ctx.db.prepare("SELECT id FROM notebooks WHERE id=?").get(sourceFolderId) : null;
      if (isNotion && !sourceFolderId) book = ctx.db.prepare("SELECT id FROM notebooks WHERE name=? AND parent_id IS ? ORDER BY position LIMIT 1").get(title, parentId);
      if (!book) book = ctx.createNotebook({ id: sourceFolderId || undefined, name: title, parent_id: parentId });
      folders.set(folder, book.id);
      return book.id;
    }
    const copyIds = new Map((review?.states || []).filter(state => state.action === "copy").map(state => [state.plan.id, randomUUID()]));
    const copiedBlocks = createBlockCopy([...pages.values()].filter(plan => copyIds.has(plan.id)), { allocate: ctx.id, noteIds: copyIds });
    const incomingContent = plan => remapImportContent(copyIds.size ? copiedBlocks.rewrite(plan.id, plan.content) : plan.content, copyIds, rewriteMarkdownUrls);
    const written = [];
    let committed = false;
    try {
      const notes = ctx.db.transaction(() => {
        const notes = [], reused = [], copied = [];
        for (const plan of pages.values()) {
          if (plan.templateOnly && !plan.archiveExported) continue;
          const state = states.get(plan.id);
          if (state?.action === "update") continue;
          if (plan.existing && state?.action !== "copy") {
            reused.push(plan.id);
            // A deliberate keep acknowledges this source version while retaining
            // the last applied local version for the next conflict comparison.
            if (state) notionReview.record(plan, state.old ? null : state.current, state.old);
            continue;
          }
          const copy = plan.existing && state?.action === "copy";
          const incoming = incomingContent(plan);
          const content = copy && incoming.source ? { ...incoming, source: { ...incoming.source, provider: isNotion ? "notion-copy" : "obsidian-copy" } } : incoming;
          const note = ctx.createNote({
            id: copy ? copyIds.get(plan.id) : plan.id, kind: plan.kind, title: plan.title + (copy ? isNotion ? "（Notion 版本）" : "（來源副本）" : ""), icon: plan.icon, content,
            notebook_id: copy ? state.current.notebook_id : ensureFolder(path.posix.dirname(plan.name)),
            source_url: plan.nativeId && !copy ? "https://www.notion.so/" + plan.nativeId : plan.vault?.source_url || "",
            ...(plan.vault && { tags: plan.vault.tags }),
          });
          if (copy) copied.push(note.id);
          if (plan.vault) applyVaultMetadata(note, plan.vault);
          if (plan.nativeId || plan.importSourceId) notionReview.record(plan, copy ? state.old ? null : state.current : note, state.old);
          notes.push(note);
        }
        for (const [name, asset] of assets) {
          if (asset.existing) continue;
          let folder = path.posix.dirname(name);
          while (!asset.owner && folder !== ".") {
            asset.owner = folderPages.get(folder)?.id;
            folder = path.posix.dirname(folder);
          }
          const file = saveAttachment({ originalname: asset.filename, buffer: entries[name], mimetype: mime.lookup(name) }, asset.owner, asset.id);
          written.push(file.path);
        }
        for (const asset of stagedAssets.values()) {
          if (asset.existing) continue;
          const file = saveAttachment({ originalname: asset.filename, path: asset.file, mimetype: asset.mime }, asset.owner, asset.id);
          written.push(file.path);
        }
        for (const note of notes) ctx.refreshLinks(note.id);
        return Object.assign(notes, { reused, updated: [], copied, ...(review && { importSummary: review.counts }) });
      })();
      committed = true;
      // All source files are stored before a live document can reference them.
      for (const state of updating) {
        const replacement = { ...Object.fromEntries(Object.keys(state.current.content).map(key => [key, undefined])), ...incomingContent(state.plan) };
        const note = await ctx.updateNote(state.plan.id, { title: state.plan.title, icon: state.plan.icon || "", content: replacement, ...(state.plan.vault && { tags: state.plan.vault.tags, source_url: state.plan.vault.source_url || "" }) }, {
          beforeWrite(current) {
            if (!sameImport(importExpected(current), state.expected)) throw Object.assign(new Error("筆記在確認期間有新編輯，請重新匯入並比較。"), { status: 409 });
          },
        });
        if (state.plan.vault) addVaultAliases(note.id, state.plan.vault.aliases);
        notionReview.record(state.plan, note);
        notes.push(note);
        notes.updated.push(note.id);
      }
      return notes;
    } catch (error) {
      if (!committed) for (const file of written) unlinkSync(path.join(ctx.dataDir, "attachments", file));
      throw error;
    }
  }
  async function linkImportedNotes(files, assets = new Map()) {
    for (const [sourcePath, note] of files) {
      if (note.kind !== "markdown") continue;
      const old = note.content.markdown;
      const markdown = rewriteMarkdownUrls(old, (address) => {
        if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(address)) return;
        const separator = address.indexOf("#");
        const file = (separator < 0 ? address : address.slice(0, separator)).split("?")[0];
        let decoded;
        try { decoded = decodeURIComponent(file); } catch { return; }
        const relative = path.posix.normalize(path.posix.join(path.posix.dirname(sourcePath), decoded));
        const target = files.get(relative);
        const url = assets.get(relative) || (target && "/?note=" + encodeURIComponent(target.id));
        if (url) return url + (separator < 0 ? "" : address.slice(separator));
      });
      if (markdown !== old) {
        const doc = await ctx.getDoc(note.id);
        await ctx.writeContent(note.id, doc, { ...note.content, markdown });
        await ctx.persistDocument(note.id, doc, { initializing: true });
        Object.assign(note, ctx.getNote(note.id));
      }
    }
    for (const note of files.values()) ctx.refreshLinks(note.id);
  }
  function inferCsvTypes(content) {
    const isoDate = value => {
      if (!/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.test(value)) return false;
      const day = new Date(value.slice(0, 10) + "T00:00:00Z");
      return Number.isFinite(day.valueOf()) && day.toISOString().slice(0, 10) === value.slice(0, 10) && Number.isFinite(Date.parse(value));
    };
    const safeNumber = value => {
      if (!/^[+-]?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)) return false;
      const number = Number(value);
      if (!Number.isFinite(number) || Math.abs(number) > Number.MAX_SAFE_INTEGER || (number === 0 && /[1-9]/.test(value))) return false;
      return value.includes(".")
        ? value.replace(/0+$/, "").replace(/[+.-]/g, "").replace(/^0+/, "").length <= 15
        : Number.isSafeInteger(number);
    };
    const properties = content.properties.map((property, index) => {
      if (index === 0) return { ...property, type: "title" };
      const values = content.rows.map(row => String(row[property.id] ?? "").trim()).filter(Boolean);
      if (values.length && /^(?:status|state|狀態|進度)$/i.test(property.name.trim()) &&
        values.every(value => /^(?:to[ -]?do|not started|pending|open|planned|backlog|in progress|in review|on hold|done|completed?|cancelled?|待辦|未開始|待處理|進行中|處理中|審核中|暫停|已完成|完成|取消|已取消)$/i.test(value))) {
        const options = [...new Set(content.rows.map(row => String(row[property.id] ?? "")).filter(value => value.trim()))];
        return { ...property, type: "status", options };
      }
      const type = !values.length ? "text"
        : values.every(isoDate) ? "date"
        : values.every(value => /^(?:true|false)$/i.test(value)) || values.every(value => /^(?:yes|no)$/i.test(value)) ? "checkbox"
        : values.every(safeNumber) ? "number" : "text";
      return { ...property, type };
    });
    const rows = content.rows.map(row => {
      const result = { ...row };
      for (const property of properties) {
        const value = String(row[property.id] ?? "").trim();
        if (!value || property.type === "title" || property.type === "text" || property.type === "status") continue;
        result[property.id] = property.type === "number" ? Number(value) : property.type === "checkbox" ? /^(?:true|yes)$/i.test(value) : { start: value };
      }
      return result;
    });
    return { ...content, properties, rows };
  }
  function csvContent(text, noteForRow, keepEmptyRows = false, inferTypes = true) {
    const rows = csvRows(text, keepEmptyRows);
    const headers = rows.shift() || ["名稱"],
      properties = headers.map((name, i) => ({
        id: i === 0 ? "title" : "field-" + i,
        name,
        type: i === 0 ? "title" : "text",
      }));
    const content = {
      properties,
      rows: rows.map((values) => {
        const row = Object.fromEntries(properties.map((prop, i) => [prop.id, values[i] || ""]));
        const noteId = noteForRow?.(row.title);
        return { id: randomUUID(), ...row, ...(noteId && { noteId }) };
      }),
    };
    return inferTypes ? inferCsvTypes(content) : content;
  }
  async function importFile(file, notebookId, decisions, origin) {
    const name = file.originalname || file.name,
      extension = path.extname(name).toLowerCase(),
      title = path.parse(name).name;
    if (extension === ".zip" && file.path) {
      const backup = await readDiskBackup(file.path, temp);
      if (backup) {
        try {
          const manifest = JSON.parse(Buffer.from(backup.entries["workspace.json"]).toString("utf8"));
          if (manifest.format !== "kanso-workspace") throw new Error("工作區備份格式不正確");
          return importBackup(backup.entries, manifest, backup.files, origin);
        } finally { await backup.cleanup(); }
      }
    }
    if (file.path && statSync(file.path).size > maxUploadBytes) throw new Error("一般匯入檔案超過容量上限");
    const buffer = file.buffer || readFileSync(file.path);
    if (extension === ".zip") return importZip(buffer, notebookId, title, decisions, origin);
    if (extension === ".enex") return importEnex(ctx, buffer, notebookId, htmlBlocks);
    if (extension === ".docx") {
      const converted = await mammoth.convertToHtml(
        { buffer },
        {
          convertImage: mammoth.images.imgElement(async (image) => {
            const file = saveAttachment({
              buffer: Buffer.from(await image.read("base64"), "base64"),
              originalname:
                randomUUID() + "." + mime.extension(image.contentType),
              mimetype: image.contentType,
            });
            return { src: file.url };
          }),
        },
      );
      return [
        ctx.createNote({
          title,
          kind: "document",
          notebook_id: notebookId,
          content: { blocks: await htmlBlocks(converted.value) },
        }),
      ];
    }
    if ([".md", ".markdown", ".txt"].includes(extension)) {
      const markdown = buffer.toString("utf8");
      const portable = extension !== ".txt" && readPortableDatabase(markdown);
      if (portable) return [ctx.createNote({ title: portable.title || title, kind: "database", notebook_id: notebookId, content: portable.content })];
      const metadata = extension === ".txt" ? {} : vaultMetadata(markdown);
      const note = ctx.createNote({ title: metadata.title || title, kind: "markdown", notebook_id: notebookId, tags: metadata.tags, source_url: metadata.source_url || "", content: { markdown } });
      return [applyVaultMetadata(note, metadata)];
    }
    if (extension === ".html" || extension === ".htm")
      return [
        ctx.createNote({
          title,
          kind: "html",
          notebook_id: notebookId,
          content: {
            files: { "index.html": buffer.toString("utf8") },
            entry: "index.html",
          },
        }),
      ];
    if (extension === ".csv")
      return [ctx.createNote({ title, kind: "database", notebook_id: notebookId, content: csvContent(buffer.toString("utf8")) })];
    if (extension === ".json") {
      let value;
      try {
        value = JSON.parse(buffer.toString("utf8"));
      } catch {
        throw new Error("JSON 格式錯誤");
      }
      if (value?.workspace && Array.isArray(value.pages) && value.pages.some((p) => typeof p.content === "string"))
        return importNotionContent(value, notebookId, decisions);
      if (Array.isArray(value?.notes)) return importBackup({}, value, {}, origin);
      if (value?.kind && value.content)
        return [copyStandaloneNote(value, notebookId)];
      return [
        ctx.createNote({
          title,
          kind: "markdown",
          notebook_id: notebookId,
          content: {
            markdown: "~~~json\n" + JSON.stringify(value, null, 2) + "\n~~~",
          },
        }),
      ];
    }
    const fileInfo = saveAttachment(file);
    await readAttachmentText(fileInfo);
    const block = {
      type: fileInfo.mime.startsWith("image/") ? "image" : "file",
      props: { url: fileInfo.url, name: fileInfo.name, caption: "" },
    };
    const note = ctx.createNote({
      title,
      kind: "document",
      notebook_id: notebookId,
      content: { blocks: [block] },
    });
    ctx.db
      .prepare("UPDATE attachments SET note_id=? WHERE id=?")
      .run(note.id, fileInfo.id);
    const imported = [note];
    if (fileInfo.text_error) imported.warnings = [{ name: fileInfo.name, error: fileInfo.text_error, attachment_id: fileInfo.id }];
    return imported;
  }
  async function readAttachmentText(file) {
    try { await extractStoredAttachment(ctx, file); }
    catch (error) { console.warn("附件保留，文字擷取待重試", file.id, error.message.split("\n")[0]); }
  }
  router.post("/attachments", upload.single("file"), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "請選擇檔案" });
    try {
      const file = saveAttachment(req.file, req.body.note_id || req.query.note_id);
      await readAttachmentText(file);
      res.status(201).json(file);
    } finally {
      unlinkSync(req.file.path);
    }
  });
  router.get("/attachments", (_req, res) =>
    res.json(
      ctx.db
        .prepare(
          "SELECT id,note_id,name,mime,size,created_at,extracted_at FROM attachments ORDER BY created_at DESC",
        )
        .all()
        .map((file) => ({
          ...file,
          url: "/attachments/" + file.id + "/" + encodeURIComponent(file.name),
          text_status: attachmentTextStatus(file),
        })),
    ),
  );
  router.post("/attachments/:id/extract-text", async (req, res) => {
    const file = ctx.db.prepare("SELECT * FROM attachments WHERE id=?").get(req.params.id);
    if (!file) return res.status(404).json({ error: "附件不存在" });
    if (attachmentTextStatus(file) === "unsupported")
      return res.status(400).json({ error: "此附件類型不支援文字擷取", text_status: "unsupported" });
    const owners = ctx.db.prepare("SELECT id FROM notes WHERE id=? OR instr(content,?)")
      .all(file.note_id || "", "/attachments/" + file.id + "/").map((note) => note.id);
    try {
      await extractStoredAttachment(ctx, file, owners, { throwOnExtractionError: true });
      res.json({ id: file.id, text_status: file.text_status, extracted_at: file.extracted_at });
    } catch (error) {
      res.status(error.status || 500).json({ error: error.message, text_status: "pending", id: file.id });
    }
  });
  async function handleImport(req, res) {
    const files = req.files || [], notes = [], errors = [], warnings = [], reused = [], updated = [], copied = [], reviews = [];
    const importSummary = { new: 0, unchanged: 0, updated: 0, conflict: 0, attachments: 0 };
    let decisions;
    try { decisions = req.body.decisions ? JSON.parse(req.body.decisions) : {}; }
    catch {
      for (const file of files) if (existsSync(file.path)) unlinkSync(file.path);
      return res.status(400).json({ notes, errors, error: "匯入選擇格式不正確" });
    }
    const looseNotes = new Map(), looseAssets = new Map();
    if (!files.length) return res.status(400).json({ notes, errors, error: "請選擇檔案" });
    try {
      const parts = new Map();
      for (const file of files) {
        const name = path.posix.basename(file.originalname.replaceAll("\\", "/"));
        if (!notionPart.test(name)) continue;
        const group = name.toLowerCase().replace(/-part-\d+\.zip$/, "");
        if (!parts.has(group)) parts.set(group, []);
        parts.get(group).push(file);
      }
      for (const file of files) {
        try {
          const part = path.posix.basename(file.originalname.replaceAll("\\", "/"));
          const grouped = notionPart.test(part) && parts.get(part.toLowerCase().replace(/-part-\d+\.zip$/, ""));
          if (grouped && grouped[0] !== file) continue;
          const imported = grouped
            ? await importZip(grouped.map((entry) => readFileSync(entry.path)), req.body.notebook_id, path.parse(part).name, decisions, requestOrigin(req))
            : await importFile(file, req.body.notebook_id, decisions, requestOrigin(req));
          for (const note of imported) notes.push(note);
          for (const id of imported.reused || []) reused.push(id);
          for (const id of imported.updated || []) updated.push(id);
          for (const id of imported.copied || []) copied.push(id);
          if (imported.review) reviews.push({ ...imported.review, inputNames: (grouped || [file]).map(item => item.originalname) });
          if (imported.importSummary) for (const key of Object.keys(importSummary)) importSummary[key] += imported.importSummary[key] || 0;
          for (const warning of imported.warnings || []) warnings.push(warning);
          if (files.length > 1 && imported.length === 1 && !/\.(zip|enex)$/i.test(file.originalname)) {
            const name = file.originalname.replaceAll("\\", "/");
            const note = imported[0];
            looseNotes.set(name, note);
            if (note.kind === "document" && !/\.(docx|json)$/i.test(name)) {
              const url = note.content.blocks?.[0]?.props?.url;
              if (url) looseAssets.set(name, url);
            }
          }
        } catch (error) {
          const part = path.posix.basename(file.originalname.replaceAll("\\", "/"));
          const group = notionPart.test(part) && parts.get(part.toLowerCase().replace(/-part-\d+\.zip$/, ""));
          for (const failed of group || [file]) errors.push({ name: failed.originalname, error: error.message });
        }
      }
      if (looseNotes.size > 1) await linkImportedNotes(looseNotes, looseAssets);
      if (errors.length === files.length)
        return res.status(400).json({ notes, errors, error: errors.map((item) => item.name + "：" + item.error).join("、") });
      const result = req.query.metadata === "1" ? notes.map(({ content, ...summary }) => summary) : notes;
      res.status(errors.length ? 207 : reviews.length ? 200 : 201).json({ notes: result, errors, ...(warnings.length && { warnings }), ...(reused.length && { reused }), ...(updated.length && { updated }), ...(copied.length && { copied }), ...(reviews.length && { reviews }), importSummary });
    } finally {
      for (const file of files) if (existsSync(file.path)) unlinkSync(file.path);
    }
  }
  router.post("/import", backupUpload.any(), async (req, res, next) => {
    let stagedId;
    try {
      if (req.is("application/json") && req.body?.uploadId) {
        const files = await importUploads.claim(req.body.uploadId);
        stagedId = req.body.uploadId;
        req.files = files;
      }
      await handleImport(req, res);
    } catch (error) { next(error); }
    finally { if (stagedId) await importUploads.finish(stagedId); }
  });
  router.post(["/capture", "/capture/share"], upload.any(), async (req, res) => {
    const files = req.files || [];
    const { url = "", title, notebook_id } = req.body;
    const parentPageId = req.body.parentPageId || (notebook_id?.startsWith("page-folder-") ? notebook_id.slice(12)
      : notebook_id?.startsWith("notion-folder-") ? ctx.listNotebooks(true).find(book => book.id === notebook_id)?.page?.id : null) || null;
    let tags = req.body.tags || [];
    if (typeof tags === "string") { try { tags = JSON.parse(tags); } catch { tags = tags.split(/[,，]/); } }
    tags = Array.isArray(tags) ? [...new Set(tags.map(tag => String(tag).trim()).filter(Boolean))] : [];
    const content = String(req.body.content || req.body.text || "").replace(/\r\n?/g, "\n");
    let note, releaseCapture;
    const captureId = req.body.capture_id || undefined;
    try {
      if (captureId) {
        if (typeof captureId !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(captureId))
          return res.status(400).json({ error: "速記提交編號無效" });
        while (captureRequests.has(captureId)) await captureRequests.get(captureId);
        if (ctx.db.prepare("SELECT 1 FROM notes WHERE id=?").get(captureId)) {
          const saved = await ctx.getNoteForRead(captureId);
          if (req.path === "/capture/share") return res.redirect(303, "/?note=" + encodeURIComponent(saved.id));
          return res.json(saved);
        }
        captureRequests.set(captureId, new Promise(resolve => { releaseCapture = resolve; }));
      }
      if (!content.trim() && !url && !files.length)
        return res.status(400).json({ error: "請輸入內容或附加檔案" });
      if (files.length) {
        const captured = splitCaptureText(content, title);
        const text = [captured.body, content.includes(url) ? "" : url].filter(Boolean).join("\n\n");
        const editor = ctx.blockEditor();
        editor.document ||= getDocument();
        const blocks = text ? await editor.tryParseMarkdownToBlocks(text) : [];
        const attachments = [];
        for (const file of files) {
          const attachment = saveAttachment(file);
          await extractStoredAttachment(ctx, attachment);
          attachments.push(attachment);
          const type = attachment.mime.startsWith("image/") ? "image"
            : attachment.mime.startsWith("video/") ? "video"
            : attachment.mime.startsWith("audio/") ? "audio" : "file";
          blocks.push({ type, props: { url: attachment.url, name: attachment.name, caption: "" } });
        }
        note = ctx.createNote({ id: captureId,
          title: (title || content.trim()) ? captured.title : attachments[0].name,
          kind: "document", notebook_id, parentPageId, source_url: url,
          content: { blocks },
        });
        const attach = ctx.db.prepare("UPDATE attachments SET note_id=? WHERE id=?");
        for (const file of attachments) attach.run(note.id, file.id);
      } else if (req.body.mode === "bookmark") {
        note = ctx.createNote({ id: captureId, title: title || content || url, kind: "markdown", notebook_id, parentPageId, source_url: url,
          content: { markdown: [content, content.includes(url) ? "" : url].filter(Boolean).join("\n\n") } });
      } else if (typeof req.body.html === "string" && req.body.html.trim()) {
        const blocks = await htmlBlocks(req.body.html);
        if (url) blocks.push({ type: "paragraph", content: [{ type: "link", href: url, content: [{ type: "text", text: url, styles: {} }] }] });
        note = ctx.createNote({ id: captureId, title: title || "網頁剪貼", kind: "document", notebook_id, parentPageId, source_url: url, content: { blocks } });
      } else if (url && !content.trim()) {
        let current = await assertSafeCaptureUrl(url);
        let response;
        for (let hop = 0; hop < 5; hop++) {
          response = await fetch(current, {
            redirect: "manual",
            signal: AbortSignal.timeout(20000),
            headers: { "User-Agent": "Kanso-Clipper/1.0" },
          });
          if ([301, 302, 303, 307, 308].includes(response.status)) {
            const loc = response.headers.get("location");
            if (!loc) break;
            current = await assertSafeCaptureUrl(new URL(loc, current).toString());
            continue;
          }
          break;
        }
        if (!response || !response.ok) throw new Error("網頁回傳 " + (response?.status || "錯誤"));
        const rawBytes = new Uint8Array(await response.arrayBuffer());
        if (rawBytes.byteLength > 5 * 1024 * 1024)
          throw new Error("網頁內容過大，超過 5MB 擷取上限");
        const source = new TextDecoder("utf-8", { fatal: false }).decode(rawBytes);
        const { document } = parseHTML(source);
        const article = new Readability(document).parse();
        const blocks = await htmlBlocks(article?.content || source);
        blocks.push({
          type: "paragraph",
          content: [{ type: "link", href: current.toString(), content: [{ type: "text", text: current.toString(), styles: {} }] }],
        });
        note = ctx.createNote({ id: captureId,
          title: title || article?.title || current.hostname,
          kind: "document", notebook_id, parentPageId, source_url: current.toString(), content: { blocks },
        });
      } else if (url && content.trim() === url) {
        note = ctx.createNote({ id: captureId, title: title || content, kind: "markdown", notebook_id, parentPageId, source_url: url,
          content: { markdown: content } });
      } else {
        const captured = splitCaptureText(content, title);
        const text = [captured.body, content.includes(url) ? "" : url].filter(Boolean).join("\n\n");
        note = ctx.createNote({ id: captureId,
          title: captured.title, kind: "document", notebook_id, parentPageId, source_url: url,
          content: { blocks: captureTextBlocks(text) },
        });
      }
      if (tags.length) note = await ctx.updateNote(note.id, { tags });
      if (note.parentPageId) {
        await ctx.attachPageToParent(note);
        note = await ctx.getNoteForRead(note.id);
      }
      if (req.path === "/capture/share") res.redirect(303, "/?note=" + encodeURIComponent(note.id));
      else res.status(201).json(note);
    } finally {
      if (releaseCapture) { captureRequests.delete(captureId); releaseCapture(); }
      for (const file of files) if (existsSync(file.path)) unlinkSync(file.path);
    }
  });
  async function materializeDatabase(note) {
    if (note.kind !== "database") return note;
    if (!note.content?.databaseSourceId) return ctx.getNoteForRead(note.id);
    const original = await ctx.getNoteForRead(note.content.databaseSourceId);
    const { databaseSourceId, ...view } = note.content;
    return { ...note, content: { ...view, properties: original.content.properties, rows: original.content.rows } };
  }
  async function noteMarkdown(note) {
    note = await materializeDatabase(note);
    if (note.kind === "markdown") return note.content.markdown || "";
    if (note.kind === "document") return blockMarkdown(note.content.blocks);
    if (note.kind === "database") return databasePortable(note).markdown;
    if (note.kind === "canvas") {
      const text = (note.content.elements || []).filter(element => !element.isDeleted && element.type === "text");
      return "# " + note.title + "\n\n" + text.map(element => (element.customData?.noteCardPart === "title" ? "## " : "") + (element.originalText || element.text || "")).join("\n\n") + "\n";
    }
    if (note.kind === "html")
      return note.content.files?.[note.content.entry || "index.html"] || "";
    return "~~~json\n" + JSON.stringify(note.content, null, 2) + "\n~~~";
  }
  async function noteHtml(note, origin) {
    if (note.kind === "html") {
      const bundle = await htmlOfflineBundle(ctx, note.id, {
        files: new Map(Object.entries(note.content.files || {})),
        meta: new Map([["entry", note.content.entry || "index.html"]]),
      });
      const { srcDoc } = await renderOfflineHtml(bundle, bundle.entry, origin, {
        instrument: source => withTableDefaults(refreshRenderedRuntime(source)),
        async transformScript(source, path) {
          if (!/\.(?:[cm]?tsx?|jsx)(?:[?#]|$)/i.test(path)) return source;
          const { transform } = await import("esbuild");
          return (await transform(source, {
            loader: /\.tsx(?:[?#]|$)/i.test(path) ? "tsx" : /\.jsx(?:[?#]|$)/i.test(path) ? "jsx" : "ts",
            target: "es2022", format: "esm", sourcefile: path,
          })).code;
        },
      });
      return srcDoc;
    }
    const markdown = await noteMarkdown(note);
    const bodyHtml = sanitizeNoteHtml(marked.parse(markdown));
    return (
      '<!doctype html><html lang="zh-Hant"><head><meta charset="UTF-8"><base href="' +
      esc(origin) +
      '/"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      esc(note.title) +
      "</title><style>body{font:16px/1.8 -apple-system,BlinkMacSystemFont,'PingFang TC','Noto Sans TC',system-ui,sans-serif;max-width:800px;margin:40px auto;padding:24px;color:#1d1d1f}h1,h2,h3{line-height:1.3}img{max-width:100%}pre{white-space:pre-wrap;background:#f5f5f7;padding:16px;border-radius:10px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #d2d2d7;padding:8px}@media print{body{margin:0;max-width:none}a{color:inherit}}</style></head><body><h1>" +
      esc(note.title) +
      "</h1>" +
      bodyHtml +
      "</body></html>"
    );
  }
  async function exportNote(req, res) {
    const doc = await ctx.getDoc(req.params.id);
    await ctx.persistDocument(req.params.id, doc);
    const note = ctx.getNote(req.params.id),
      format = req.query.format || "markdown",
      origin = requestOrigin(req);
    if (format === "csv" && note.kind === "database")
      return res.attachment(filename(note.title) + ".csv").type("text/csv").send(await standaloneDatabaseCsv(ctx,await materializeDatabase(note),origin));
    if (format === "json")
      return res
        .attachment(filename(note.title) + ".json")
        .type("json")
        .send(JSON.stringify(await materializeDatabase(note), null, 2));
    if (format === "html")
      return res
        .attachment(filename(note.title) + ".html")
        .type("html")
        .send(await noteHtml(note, origin));
    if (format === "pdf") {
      const canvasImage = req.method === "POST" && note.kind === "canvas" ? req.body?.canvasImage : "";
      if (req.method === "POST" && (typeof canvasImage !== "string" || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(canvasImage)))
        return res.status(400).json({ error: "需要白板 PNG 圖片" });
      const { chromium } = await import("@playwright/test");
      const browser = await chromium.launch({
        headless: true,
        args: ["--no-sandbox"],
      });
      let tempSession = "";
      try {
        const internal = "http://127.0.0.1:" + ctx.port;
        const context = await browser.newContext(
          note.kind === "html" ? {} : { javaScriptEnabled: false },
        );
        if (note.kind !== "html" && process.env.KANSO_ACCESS_TOKEN) {
          tempSession = ctx.createSession(60000);
          await context.addCookies([
            {
              name: "kanso_session",
              value: tempSession,
              domain: "127.0.0.1",
              path: "/attachments",
              httpOnly: true,
              sameSite: "Strict",
            },
          ]);
        }
        const page = await context.newPage();
        if (note.kind === "html") {
          await page.route("**/*", (route) => {
            const url = route.request().url();
            if (url.startsWith(internal + "/api/") || url.startsWith(internal + "/mcp"))
              return route.abort();
            return route.continue();
          });
          const request = await fetch(
            internal +
              "/api/html/" +
              encodeURIComponent(note.id) +
              "/preview?parentOrigin=" +
              encodeURIComponent(internal),
            {
              headers: process.env.KANSO_ACCESS_TOKEN
                ? { Authorization: "Bearer " + process.env.KANSO_ACCESS_TOKEN }
                : {},
            },
          );
          if (!request.ok) throw new Error("HTML 預覽無法開啟");
          const preview = new URL((await request.json()).url);
          await page.goto(
            "http://127.0.0.1:" +
              ctx.previewPort +
              preview.pathname +
              preview.search,
            { waitUntil: "networkidle" },
          );
        } else {
          await page.route("**/*", (route) => {
            const url = route.request().url();
            if (
              url === internal + "/api/health" ||
              url.startsWith(internal + "/attachments/") ||
              url.startsWith("data:") ||
              url.startsWith("blob:") ||
              url === "about:blank"
            )
              return route.continue();
            return route.abort();
          });
          await page.goto(internal + "/api/health");
          const html = canvasImage
            ? '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><style>body{font:16px/1.4 system-ui,sans-serif;margin:0}h1{font-size:20px;margin:0 0 12px}img{display:block;max-width:100%;max-height:150mm;object-fit:contain;object-position:left top}</style><h1>' + esc(note.title) + '</h1><img alt="' + esc(note.title) + '" src="' + canvasImage + '"></html>'
            : await noteHtml(note, internal);
          await page.setContent(html, {
            waitUntil: "networkidle",
          });
        }
        const pdf = await page.pdf({
          format: "A4",
          landscape: Boolean(canvasImage),
          printBackground: true,
          margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" },
        });
        res
          .attachment(filename(note.title) + ".pdf")
          .type("pdf")
          .send(pdf);
      } finally {
        if (tempSession) ctx.revokeSession(tempSession);
        await browser.close();
      }
      return;
    }
    if (format === "zip") {
      const entries = {};
      if (note.kind === "html") {
        for (const [name, value] of Object.entries(note.content.files || {}))
          entries[name] = strToU8(/\.html?$/i.test(name) ? withTableDefaults(value) : value);
        if (
          ctx.db
            .prepare(
              "SELECT name FROM sqlite_master WHERE type='table' AND name='html_assets'",
            )
            .get()
        )
          for (const asset of ctx.db
            .prepare("SELECT * FROM html_assets WHERE note_id=?")
            .all(note.id))
            entries[asset.path] = new Uint8Array(asset.data);
      }
      res.attachment(filename(note.title) + ".zip").type("application/zip");
      if (note.kind === "html") return res.send(Buffer.from(zipSync(entries)));
      return sendDiskArchive(res, await backupArchive([note], "note", origin));
    }
    let markdown = await noteMarkdown(note);
    if (note.kind === "markdown" || note.kind === "document")
      markdown = vaultMarkdown(markdown, note, ctx.db.prepare("SELECT title FROM note_aliases WHERE note_id=?").pluck().all(note.id));
    return res
      .attachment(filename(note.title) + ".md")
      .type("text/markdown")
      .send(markdown);
  }
  router.get("/export/notes/:id", exportNote);
  router.post("/export/notes/:id", exportNote);
  async function backupArchive(notes, scope, origin, { signal, progress = () => {} } = {}) {
    const checkpoint = async () => { await yieldToEventLoop(); signal?.throwIfAborted(); };
    signal?.throwIfAborted();
    progress("notes");
    const wholeWorkspace = scope === "workspace";
    const noteIds = new Set(notes.map((note) => note.id));
    const detachedAliases = new Set();
    if (!wholeWorkspace) {
      notes = await Promise.all(notes.map((note) => {
        if (note.content?.databaseSourceId) {
          if (noteIds.has(note.content.databaseSourceId)) return note;
          detachedAliases.add(note.id);
        }
        return materializeDatabase(note);
      }));
    }
    const idList = JSON.stringify([...noteIds]);
    const inList = " IN (SELECT value FROM json_each(?))";
    const archive = diskArchive(temp), entries = archive.entries;
    try {
    function relatedRows(columns, table, key = "note_id") {
      const sql = "SELECT " + columns + " FROM " + table;
      return wholeWorkspace
        ? ctx.db.prepare(sql).iterate()
        : ctx.db.prepare(sql + " WHERE " + key + inList).iterate(idList);
    }

    let notebooks = ctx.listNotebooks();
    let workspaces = ctx.db.prepare("SELECT * FROM workspaces").all();
    if (!wholeWorkspace) {
      const byId = new Map(notebooks.map((book) => [book.id, book]));
      const ancestors = new Set();
      for (const note of notes) {
        let book = byId.get(note.notebook_id);
        while (book && !ancestors.has(book.id)) {
          ancestors.add(book.id);
          book = byId.get(book.parent_id);
        }
      }
      notebooks = notebooks.filter((book) => ancestors.has(book.id));
      const workspaceIds = new Set([...notes, ...notebooks].map((item) => item.workspace_id));
      workspaces = workspaces.filter((workspace) => workspaceIds.has(workspace.id));
    }

    await checkpoint();
    const versions = [];
    let preparedEntries = 0;
    for (const { state, ...version } of relatedRows("id,note_id,title,content,state,created_at,label", "versions")) {
      if (state) entries["versions/" + version.id + ".bin"] = new Uint8Array(state);
      versions.push(version);
      if (++preparedEntries % 256 === 0) await checkpoint();
    }
    await checkpoint();
    for (const row of relatedRows("note_id,state", "crdt_documents")) {
      if (!detachedAliases.has(row.note_id)) entries["documents/" + row.note_id + ".bin"] = new Uint8Array(row.state);
      if (++preparedEntries % 256 === 0) await checkpoint();
    }
    await checkpoint();

    const referenced = new Set();
    if (!wholeWorkspace) {
      // Vault imports and shared images can reference a file owned by another note.
      const collectAttachments = (source) => {
        for (const match of source.matchAll(/\/attachments\/([^/?#\s"'<>]+)\//g)) referenced.add(match[1]);
      };
      for (const note of notes) collectAttachments(JSON.stringify(note));
      for (const version of versions) collectAttachments(version.content);
    }
    const attachments = wholeWorkspace
      ? ctx.db.prepare("SELECT * FROM attachments").all()
      : ctx.db.prepare("SELECT * FROM attachments WHERE note_id" + inList + " OR id" + inList)
          .all(idList, JSON.stringify([...referenced]));
    for (const file of attachments)
      entries["attachments/" + file.path] = { path: path.join(ctx.dataDir, "attachments", file.path) };

    const htmlAssets = [];
    if (ctx.db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='html_assets'").get()) {
      for (const { data, ...asset } of relatedRows("note_id,path,mime,data", "html_assets")) {
        entries["html-assets/" + asset.note_id + "/" + asset.path] = new Uint8Array(data);
        htmlAssets.push(asset);
        if (++preparedEntries % 256 === 0) await checkpoint();
      }
    }

    await checkpoint();
    const exportedAliases = [...relatedRows("title,note_id", "note_aliases")];
    {
      const paths = new Map(), aliasNames = new Map();
      for (const alias of exportedAliases) {
        if (!aliasNames.has(alias.note_id)) aliasNames.set(alias.note_id, []);
        aliasNames.get(alias.note_id).push(alias.title);
      }
      const portableName = value => {
        const sanitized = filename(value).replace(/^[.\s]+|[.\s]+$/g, "");
        // Reserve room for the existing collision suffix and extension.
        let result = "", bytes = 0;
        for (const character of sanitized) {
          const size = Buffer.byteLength(character);
          if (bytes + size > 200) break;
          result += character; bytes += size;
        }
        return result.replace(/[.\s]+$/g, "") || "未命名";
      };
      const booksById = new Map(notebooks.map(book => [book.id, book]));
      const folderNames = new Map(), siblings = new Map();
      for (const book of notebooks) {
        const name = portableName(book.name), group = book.parent_id || "";
        if (!siblings.has(group)) siblings.set(group, new Set());
        const used = siblings.get(group);
        let unique = name;
        for (let copy = 2; used.has(unique.toLowerCase()); copy++) unique = name + " (" + copy + ")";
        used.add(unique.toLowerCase());
        folderNames.set(book.id, unique);
      }
      const folderPath = id => {
        const parts = [], seen = new Set();
        for (let book = booksById.get(id); book && !seen.has(book.id); book = booksById.get(book.parent_id)) {
          seen.add(book.id);
          parts.unshift(folderNames.get(book.id));
        }
        return parts.join("/");
      };
      await checkpoint();
      const usedNames = new Set(), usedPaths = new Set();
      for (const note of notes) {
        const prefix = portableName(note.title) + "-" + filename(note.id.slice(0, 8));
        let name = prefix;
        for (let copy = 2; usedNames.has(name.toLowerCase()); copy++) name = prefix + "-" + copy;
        usedNames.add(name.toLowerCase());
        let file = scope === "note" ? portableName(note.title) + ".md" : "notes/" + name + ".md";
        if (wholeWorkspace) {
          const root = note.trashed ? "trash" : "notes";
          const stem = path.posix.join(root, folderPath(note.notebook_id), portableName(note.title));
          file = stem + ".md";
          for (let copy = 2; usedPaths.has(file.toLowerCase()); copy++) file = stem + " (" + copy + ").md";
        }
        usedPaths.add(file.toLowerCase());
        paths.set(note.id, file);
        if (++preparedEntries % 256 === 0) await checkpoint();
        if (note.kind === "html") {
          for (const [file, value] of Object.entries(note.content.files || {}))
            entries["projects/" + name + "/" + file] = strToU8(/\.html?$/i.test(file) ? withTableDefaults(value) : value);
          for (const asset of htmlAssets.filter((item) => item.note_id === note.id))
            entries["projects/" + name + "/" + asset.path] = entries["html-assets/" + note.id + "/" + asset.path];
        }
      }
      await checkpoint();
      const attachmentPaths = new Map(attachments.map((file) => [file.id, "attachments/" + file.path]));
      const notesById = new Map(notes.map((note) => [note.id, note]));
      const wikiTarget = ctx.db.prepare("SELECT id,title FROM notes WHERE trashed=0 AND (id=? OR title=? OR id IN (SELECT note_id FROM note_aliases WHERE title=?)) ORDER BY created_at LIMIT 1");
      const workspaceOrigins = new Set([...(ctx.localNoteOrigins || []), origin]);
      for (const note of notes) {
        const file = paths.get(note.id);
        let markdown;
        if (note.kind === "database") {
          const references = Object.fromEntries([...paths].map(([id, target]) => [id,
            path.posix.relative(path.posix.dirname(file), target).split("/").map(encodeURIComponent).join("/")]));
          const portable = databasePortable(await materializeDatabase(note), references);
          markdown = portable.markdown;
          entries[file.slice(0, -3) + ".csv"] = strToU8(portable.csv);
        } else markdown = await noteMarkdown(note);
        if (markdown.includes("/attachments/") || markdown.includes("note=") || markdown.includes("[["))
          markdown = rewriteMarkdownUrls(markdown, (address) => {
            const url = URL.parse(address, origin);
            if (!url || !workspaceOrigins.has(url.origin)) return;
            if (!(url.pathname === "/" && url.searchParams.get("note")) && !url.pathname.startsWith("/attachments/")) return;
            const target = url.pathname === "/"
              ? paths.get(url.searchParams.get("note"))
              : attachmentPaths.get(url.pathname.split("/")[2]);
            if (!target) return;
            const relative = path.posix.relative(path.posix.dirname(file), target);
            let fragment = url.hash;
            if (url.pathname === "/") {
              const destination = notesById.get(url.searchParams.get("note"));
              let block = fragment.slice(1) || url.searchParams.get("block");
              if (fragment) { try { block = decodeURIComponent(block); } catch {} }
              if (block) {
                const anchor = destination?.kind === "document" && containsBlock(destination.content.blocks, block)
                  ? portableBlockAnchor(block) : block;
                fragment = "#" + encodeURIComponent(anchor);
              }
            }
            return relative.split("/").map(encodeURIComponent).join("/") + fragment;
          }, undefined, reference => {
            const [name, ...sections] = reference.split("#"), target = name.trim();
            const destination = target ? notesById.get(target) || wikiTarget.get(target, target, target) : note;
            if (!destination || !paths.has(destination.id)) return;
            const params = new URLSearchParams({ note: destination.id });
            if (sections.length) params.set("block", sections.join("#").trim());
            return { title: destination.title, url: "/?" + params };
          });
        if (note.kind === "markdown" || note.kind === "document")
          markdown = vaultMarkdown(markdown, note, aliasNames.get(note.id));
        entries[file] = strToU8(markdown);
        if (!wholeWorkspace) {
          const metadata = scope === "note" ? "note.json" : file.slice(0, -3) + ".json";
          entries[metadata] = strToU8(JSON.stringify(note, null, 2));
        }
        // Keep navigation and save requests responsive while a large backup is prepared.
        await checkpoint();
      }
    }

    const allSettings = wholeWorkspace ? ctx.settings() : {};
    const settings = Object.fromEntries(portableSettingKeys
      .filter((key) => Object.hasOwn(allSettings, key))
      .map((key) => [key, allSettings[key]]));
    if (wholeWorkspace) for (const { key, value } of ctx.db.prepare("SELECT key,value FROM settings WHERE key LIKE 'graphLayout:%'").iterate())
      settings[key] = JSON.parse(value);
    await checkpoint();
    progress("courses");
    const courses = await exportCourseBackup(ctx, entries, archive.directory, noteIds, wholeWorkspace, { signal });
    await checkpoint();
    const courseIds = new Set(courses.sources.map(row => row.id));
    const includesGraphKey = key => key.startsWith("note:") ? noteIds.has(key.slice(5))
      : key.startsWith("course:") && courseIds.has(key.slice(7));
    const graphDismissals = ctx.db.prepare("SELECT source,target,created_at FROM graph_suggestion_dismissals").all()
      .filter(row => includesGraphKey(row.source) && includesGraphKey(row.target));
    const manifest = {
      format: "kanso-workspace",
      sourceOrigins: [...new Set([...(ctx.localNoteOrigins || []), origin])].filter(Boolean),
      version: 3,
      exported_at: new Date().toISOString(),
      workspaces,
      notebooks,
      notes,
      links: [...relatedRows("*", "relations", "source")].filter((link) => noteIds.has(link.target)),
      aliases: exportedAliases,
      notionImports: [...relatedRows("note_id,source_id,source,local,block_ids", "notion_import_versions")],
      versions,
      settings,
      agent: wholeWorkspace ? exportAgentData(ctx, { includeCourses: false }) : {},
      courses,
      personalTasks: exportPersonalTasks(ctx, noteIds, wholeWorkspace),
      graphDismissals,
      attachments,
      htmlAssets,
    };
    const missingAssets = manifest.courses.missingAssets || [];
    if (missingAssets.length) entries["backup-notices.txt"] = strToU8("來源原本不存在的教材資產（404）\n這些路徑保留在原稿中；備份已包含可取得的原稿、編輯與資產。\n\n" + missingAssets.map(item => item.path + (item.from.length ? "\n  引用：" + item.from.join("、") : "")).join("\n\n") + "\n");
    entries["workspace.json"] = strToU8(JSON.stringify(manifest, null, 2));
    await checkpoint();
    progress("archive");
    return { ...await archive.finish({ signal }), missingAssets };
    } catch (error) { await archive.cleanup(); throw error; }
  }

  function backupEvent(req, value) {
    const requestId = req.body?.request_id || req.query.request_id;
    if (typeof requestId === "string" && requestId) ctx.broadcast("backup", { requestId, ...value });
  }
  const completedBackup = (req, archive, count) => backupEvent(req, {
    state: "completed", count, missingCount: archive.missingAssets?.length || 0,
    missingAssets: (archive.missingAssets || []).slice(0, 10).map(item => item.path),
  });
  router.post("/export/selected", urlencoded({ extended: false, limit: "40mb" }), async (req, res) => {
    try {
      const requested = typeof req.body?.ids === "string" ? JSON.parse(req.body.ids) : req.body?.ids;
      const ids = new Set(Array.isArray(requested) ? requested.filter((id) => typeof id === "string" && id) : []);
      if (!ids.size) throw Object.assign(new Error("請先選取筆記"), { status: 400 });
      const notes = [];
      for (const id of ids) {
        try { notes.push(await ctx.getNoteForRead(id)); }
        catch (error) { if (error.status !== 404) throw error; }
      }
      if (!notes.length) throw Object.assign(new Error("選取的筆記已不存在"), { status: 404 });
      res.set("X-Kanso-Exported-Count", String(notes.length)).attachment("kanso-selected-notes.zip").type("application/zip");
      const archive = await backupArchive(notes, "selected", requestOrigin(req));
      await sendDiskArchive(res, archive);
      completedBackup(req, archive, notes.length);
    } catch (error) { backupEvent(req, { state: "error", error: error.message }); throw error; }
  });
  // Preparation has its own short HTTP request. A download request only starts
  // after the ZIP exists, so the browser never waits on a multi-minute GET.
  const workspaceBackups = new Map();
  const backupStatus = job => ({
    requestId: job.id, state: job.state, stage: job.stage, count: job.count,
    missingCount: job.missingAssets?.length || 0,
    missingAssets: (job.missingAssets || []).slice(0, 10).map(item => item.path),
    ...(job.error ? { error: job.error } : {}),
    ...(job.archive ? { downloadUrl: "/api/export/workspace/" + encodeURIComponent(job.id) + "/download" } : {}),
  });
  const publishBackup = (job, state, error) => {
    job.state = state; job.error = error;
    if (job.notifyProgress || ["completed", "error", "cancelled"].includes(state)) ctx.broadcast("backup", backupStatus(job));
  };
  async function releaseBackup(job) {
    const archive = job.archive;
    job.archive = null;
    if (archive) await archive.cleanup();
  }
  function expireBackup(job) {
    clearTimeout(job.timer);
    // Abandoned prepared files and request-id records have a bounded lifetime.
    job.timer = setTimeout(() => {
      workspaceBackups.delete(job.id);
      void releaseBackup(job).catch(() => {});
    }, 60 * 60 * 1000);
    job.timer.unref();
  }
  function startWorkspaceBackup(id, origin, notifyProgress = true) {
    const existing = workspaceBackups.get(id);
    if (existing) { existing.notifyProgress ||= notifyProgress; return existing; }
    const job = { id, state: "preparing", stage: "notes", notifyProgress, controller: new AbortController() };
    workspaceBackups.set(id, job);
    job.promise = (async () => {
      try {
        // Let the accepted response reach the browser before preparing the snapshot.
        await yieldToEventLoop();
        job.controller.signal.throwIfAborted();
        await ctx.flushActive();
        await yieldToEventLoop();
        job.controller.signal.throwIfAborted();
        const notes = ctx.getNotesForBackup();
        job.count = notes.length;
        await yieldToEventLoop();
        job.controller.signal.throwIfAborted();
        job.archive = await backupArchive(notes, "workspace", origin, {
          signal: job.controller.signal,
          progress: stage => { job.stage = stage; publishBackup(job, "preparing"); },
        });
        job.controller.signal.throwIfAborted();
        job.missingAssets = job.archive.missingAssets;
        publishBackup(job, "ready");
      } catch (error) {
        await releaseBackup(job);
        if (!job.controller.signal.aborted) publishBackup(job, "error", error.message);
      } finally { expireBackup(job); }
    })();
    return job;
  }
  function findWorkspaceBackup(req, res) {
    const job = workspaceBackups.get(req.params.requestId);
    if (!job) res.status(404).json({ error: "這份備份已過期，請重新匯出。" });
    return job;
  }
  async function downloadWorkspaceBackup(job, res) {
    if (job.state === "downloading") return res.status(409).json({ error: "這份備份正在下載。" });
    if (!job.archive) return res.status(job.state === "preparing" ? 409 : 410).json({
      error: job.error || (job.state === "preparing" ? "備份仍在準備中。" : "這份備份已結束，請重新匯出。"),
    });
    clearTimeout(job.timer);
    publishBackup(job, "downloading");
    res.attachment("kanso-workspace.zip").type("application/zip");
    job.transfer = (async () => {
      try {
        await sendDiskArchive(res, job.archive, { cleanup: false, signal: job.controller.signal });
        publishBackup(job, "completed");
        await releaseBackup(job);
      } catch (error) {
        if (job.controller.signal.aborted) await releaseBackup(job);
        else publishBackup(job, "error", "下載已中斷，可重試下載已備妥的檔案。");
      } finally { expireBackup(job); }
    })();
    await job.transfer;
  }
  router.post("/export/workspace", (req, res) => {
    const id = req.body?.request_id;
    if (typeof id !== "string" || !id || id.length > 200) return res.status(400).json({ error: "缺少備份編號。" });
    const job = startWorkspaceBackup(id, requestOrigin(req));
    res.status(job.state === "preparing" ? 202 : 200).json(backupStatus(job));
  });
  router.get("/export/workspace/:requestId", (req, res) => {
    const job = findWorkspaceBackup(req, res);
    if (job) res.json(backupStatus(job));
  });
  router.get("/export/workspace/:requestId/download", async (req, res) => {
    const job = findWorkspaceBackup(req, res);
    if (job) await downloadWorkspaceBackup(job, res);
  });
  router.delete("/export/workspace/:requestId", async (req, res) => {
    const job = findWorkspaceBackup(req, res);
    if (!job) return;
    if (!["completed", "cancelled"].includes(job.state)) {
      job.controller.abort(new Error("已取消匯出"));
      publishBackup(job, "cancelled");
      if (!job.transfer && job.archive) await releaseBackup(job);
      expireBackup(job);
    }
    res.json(backupStatus(job));
  });
  ctx.closeBackupExports = async () => {
    for (const job of workspaceBackups.values()) job.controller.abort(new Error("工作區已關閉"));
    await Promise.allSettled([...workspaceBackups.values()].flatMap(job => [job.promise, job.transfer].filter(Boolean)));
    await Promise.allSettled([...workspaceBackups.values()].map(async job => { clearTimeout(job.timer); await releaseBackup(job); }));
    workspaceBackups.clear();
  };
  router.get("/export/workspace", async (req, res) => {
    const id = req.query.request_id;
    if (typeof id === "string" && id) {
      const job = startWorkspaceBackup(id, requestOrigin(req), false);
      await job.promise;
      if (job.state === "error" && !job.archive) return res.status(400).json({ error: job.error });
      return downloadWorkspaceBackup(job, res);
    }
    // Keep direct exports compatible with existing clients and restore tools.
    try {
      await ctx.flushActive();
      await yieldToEventLoop();
      const notes = ctx.getNotesForBackup();
      await yieldToEventLoop();
      res.attachment("kanso-workspace.zip").type("application/zip");
      const archive = await backupArchive(notes, "workspace", requestOrigin(req));
      await sendDiskArchive(res, archive);
      completedBackup(req, archive, notes.length);
    } catch (error) { backupEvent(req, { state: "error", error: error.message }); throw error; }
  });
  return router;
}
