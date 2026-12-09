import { searchExpenseEntries } from "./expense-search.mjs";
import { noteListKey, noteCreatedDateSql, noteUpdatedDateSql } from "./note-list-order.mjs";
import { createBlockCopy } from "./block-copy.mjs";
import { normalizeDocumentBlockIds } from "./block-identities.mjs";
import { legacyBlockId } from "../shared/block-identity.mjs";
import { attachmentExcerptText } from "../shared/attachment-labels.mjs";
import { markdownExcerpt, markdownReadingSource } from "../shared/markdown-frontmatter.mjs";
import { databasePagePreview } from "./database-page-preview.mjs";
import { normalizeAppearancePatch, appearanceContentPatch } from "./note-appearance.mjs";
import { addCompoundSearchFilters } from "./search-filters.mjs";
import { findUnlinkedMentions } from "./note-mentions.mjs";
import Database from "better-sqlite3";
import { parseHTML } from "linkedom";
import { Marked } from "marked";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import * as Y from "yjs";
import { createNoteNavigation, recordFieldText } from "./note-navigation.mjs";
import { createShortSearch, shortSearchToken } from "./short-search.mjs";
import { contentReferencesChanged } from "./course-graph.mjs";
import { localNoteUrl } from "./local-note-url.mjs";
import { editorStyleSpecs } from "./block-styles.mjs";
import { extraBlockDefinitions, extraInlineDefinitions, codeBlockExtraProps } from "../shared/editor-schema.mjs";
import { writeDocumentBlocks } from "./document-sync.mjs";
import { ServerBlockNoteEditor } from "@blocknote/server-util";
import { computeDatabaseRows, databaseDependencies, withSourceEditTimes } from "./database-calculations.mjs";
import { assignDatabaseUniqueIds } from "./database-unique-id.mjs";
import {
  BlockNoteSchema,
  defaultBlockSpecs,
  createBlockSpec,
  createInlineContentSpec,
  defaultInlineContentSpecs,
} from "@blocknote/core";

const noteSearchReference = (query) => {
  const uuid = /^[a-f\d]{32}$|^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
  if (uuid.test(query)) return { id: query };
  if (!/^(?:https?:\/\/|\/\?)/i.test(query)) return null;
  try {
    const url = new URL(query, "http://kanso.local");
    const note = url.pathname === "/" && url.searchParams.get("note");
    if (note && uuid.test(note)) return { id: note, block: url.searchParams.get("block") || undefined };
    if (/^(?:[\w-]+\.)?notion\.so$|^app\.notion\.com$|^(?:[\w-]+\.)?notion\.site$/i.test(url.hostname)) {
      const match = url.pathname.match(/([a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}|[a-f\d]{32})\/?$/i);
      if (match) return { id: match[1] };
    }
  } catch {}
  return null;
};
const now = () => new Date().toISOString();
const parse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};
const id = () => randomUUID();
const customDefinitions = {
  ...extraBlockDefinitions,
  columns: { content: "none", props: {} },
  column: { content: "none", props: { width: { default: 1 } } },
  callout: {
    content: "inline",
    props: { tone: { default: "info" }, icon: { default: "💡" } },
  },
  math: { content: "none", props: { formula: { default: "" } } },
  mermaid: { content: "none", props: { code: { default: "" } } },
  htmlEmbed: { content: "none", props: { noteId: { default: "" } } },
  blockReference: {
    content: "none",
    props: { noteId: { default: "" }, blockId: { default: "" }, editable: { default:false } },
  },
  databaseView: { content: "none", props: { noteId: { default: "" } } },
  bookmark: {
    content: "none",
    props: { url: { default: "" }, label: { default: "" } },
  },
};
let blockEditor;
function editor() {
  if (blockEditor) return blockEditor;
  const specs = { ...defaultBlockSpecs };
  const code = specs.codeBlock;
  specs.codeBlock = createBlockSpec({ ...code.config, propSchema: { ...code.config.propSchema, ...codeBlockExtraProps } }, code.implementation, code.extensions)();
  for (const [type, spec] of Object.entries(customDefinitions)) {
    const factory = createBlockSpec(
      { type, propSchema: spec.props, content: spec.content },
      { render: () => ({ dom: document.createElement("div") }) },
    );
    specs[type] = typeof factory === "function" ? factory() : factory;
  }
  const inlineSpecs = { ...defaultInlineContentSpecs };
  for (const [type,spec] of Object.entries(extraInlineDefinitions)) {
    inlineSpecs[type] = createInlineContentSpec({ type, propSchema:spec.props, content:spec.content },
      { render: () => ({dom:document.createElement("span")}) });
  }
  blockEditor = ServerBlockNoteEditor.create({
    schema: BlockNoteSchema.create({ blockSpecs: specs, inlineContentSpecs:inlineSpecs, styleSpecs: editorStyleSpecs }),
  });
  return blockEditor;
}
export function locateBlock(blocks, blockId) {
  for (const block of blocks || []) {
    if (block.id === blockId) return block;
    const child = locateBlock(block.children, blockId);
    if (child) return child;
  }
  return null;
}
export function blocksText(blocks) {
  const out = [];
  const visit = (value) => {
    if (typeof value === "string") out.push(value);
    else if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === "object") {
      if (value.text) out.push(value.text);
      if (value.content) visit(value.content);
      if (value.children) visit(value.children);
      if (value.rows) visit(value.rows);
      if (value.cells) visit(value.cells);
      if (value.props) {
        for (const key of ["formula", "code", "label", "url", "name", "value"])
          if (value.props[key]) out.push(value.props[key]);
      }
    }
  };
  visit(blocks);
  return out.join(" ");
}
function htmlText(value) {
  return String(value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const excerptMarkdown = new Marked({
  walkTokens(token) {
    if (token.type !== "text" || !token.text.includes("[[")) return;
    token.text = token.text.replace(/\[\[([^\]]+)\]\]/g, (_, link) => {
      const [destination, ...label] = link.split("|");
      return label.join("|").trim() || destination.split("#")[0].trim();
    });
  },
});

function markdownLineMatch(source, visibleText, matchIn, exactScore, lineOffset = 0) {
  let best;
  const lines = source.split(/\r\n?|\n/);
  for (let index = 0; index < lines.length; index++) {
    const raw = lines[index].trim();
    if (!matchIn(raw)) continue;
    // Match the words the reader sees, without mistaking link destinations for prose.
    const text = visibleText.includes(raw) ? raw : parseHTML(
      "<div>" + excerptMarkdown.parse(raw, { async: false }) + "</div>",
    ).document.documentElement.textContent.replace(/\s+/g, " ").trim();
    const match = matchIn(text);
    if (match && (!best || match.score > best.match.score) && visibleText.includes(text)) {
      best = { block: "line:" + (lineOffset + index + 1), text, match };
      if (match.score === exactScore) break;
    }
  }
  return best;
}

function renderedMatchExcerpt(note, content, excerptAround, matchIn, exactScore) {
  let pages, markdown;
  let markdownLineOffset = 0;
  if (note.kind === "markdown") {
    const raw = content.markdown || "";
    const reading = markdownReadingSource(raw);
    markdown = reading.source;
    markdownLineOffset = raw.slice(0, reading.offset).split(/\r\n?|\n/).length - 1;
    const body = excerptMarkdown.parse(markdown, { async: false });
    pages = ["<html><body>" + body + "</body></html>"];
  } else {
    const files = content.files || {};
    const entry = content.entry || "index.html";
    pages = [
      entry,
      ...Object.keys(files).filter((path) => path !== entry && /\.x?html?$/i.test(path)),
    ].map((path) => files[path]);
  }
  let preview = "";
  for (const html of pages) {
    if (!html || typeof html !== "string") continue;
    const { document } = parseHTML(html);
    const article = document.querySelector("main") || document.querySelector("article") ||
      document.querySelector("body") || document.documentElement;
    if (!article) continue;
    for (const node of article.querySelectorAll(
      'script, style, template, noscript, svg, nav, [hidden], [aria-hidden="true"]',
    )) node.remove();
    const heading = article.querySelector("h1");
    if (heading?.textContent.trim() === note.title) heading.remove();
    const text = (article.innerText || article.textContent || "").replace(/\s+/g, " ").trim();
    const match = excerptAround(text);
    if (match) {
      if (note.kind === "markdown") {
        const line = markdownLineMatch(markdown, text, matchIn, exactScore, markdownLineOffset);
        if (line) {
          note.match_block = line.block;
          return excerptAround(line.text, line.match);
        }
      }
      return match;
    }
    const lead = article.querySelector("p")?.innerText.replace(/\s+/g, " ").trim();
    preview ||= (lead || text).slice(0, 150);
  }
  return preview;
}
export function contentText(kind, content = {}) {
  if (kind === "document") return blocksText(content.blocks || []);
  if (kind === "markdown") return content.markdown || "";
  if (kind === "html")
    return Object.entries(content.files || {})
      .map(
        ([path, file]) => path + " " + (typeof file === "string" ? file : ""),
      )
      .join(" ");
  if (kind === "canvas")
    return (content.elements || [])
      .map((el) => el.text || el.link || "")
      .join(" ");
  if (kind === "database") {
    const properties = content.properties || [];
    const fields = new Map(properties.map((field) => [field.id, field]));
    return properties
      .map((field) => field.name)
      .concat(
        (content.rows || []).flatMap((row) =>
          Object.entries(row)
            .filter(([key]) => !["id", "noteId", "note_id", "legacyNoteId"].includes(key))
            .map(([key, value]) => recordFieldText(fields.get(key), value)),
        ),
      )
      .filter(Boolean)
      .join(" ");
  }
  return JSON.stringify(content);
}
export function contentPreview(kind, content = {}) {
  if (kind === "markdown") return markdownExcerpt(content.markdown || "");
  if (kind === "html")
    return htmlText(content.files?.[content.entry || "index.html"] || "").slice(
      0,
      180,
    );
  if (kind === "database")
    return (
      (content.rows || [])
        .map((row) => row.title || row.name || "")
        .filter(Boolean)
        .join(" · ")
        .slice(0, 180) || "0 筆資料"
    );
  if (kind === "canvas")
    return (content.elements || [])
      .filter((el) => el.type === "text" && !el.isDeleted)
      .map((el) => el.originalText || el.text)
      .filter(Boolean)
      .join(" · ")
      .replace(/\s+/g, " ")
      .slice(0, 180) || "白板";
  const preview = contentText(kind, content);
  return preview
    .replace(/\[\[([^\]]+)\]\]/g, (_, link) => {
      const [destination, ...label] = link.split("|");
      return label.join("|").trim() || destination.split("#")[0].trim();
    })
    .slice(0, 180);
}
function setText(text, value) {
  const previous = text.toString();
  if (previous === value) return;
  let a = 0;
  while (a < previous.length && a < value.length && previous[a] === value[a])
    a++;
  let b = previous.length,
    c = value.length;
  while (b > a && c > a && previous[b - 1] === value[c - 1]) {
    b--;
    c--;
  }
  if (b > a) text.delete(a, b - a);
  if (c > a) text.insert(a, value.slice(a, c));
}
export function createStore({ dataDir = "./data", broadcast = () => {} } = {}) {
  dataDir = resolve(dataDir);
  mkdirSync(dataDir, { recursive: true });
  mkdirSync(join(dataDir, "attachments"), { recursive: true });
  const db = new Database(join(dataDir, "kanso.sqlite"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  db.exec(
    "CREATE TABLE IF NOT EXISTS workspaces(id TEXT PRIMARY KEY,name TEXT NOT NULL);" +
      "CREATE TABLE IF NOT EXISTS notebooks(id TEXT PRIMARY KEY,workspace_id TEXT NOT NULL DEFAULT 'personal',name TEXT NOT NULL,parent_id TEXT,icon TEXT DEFAULT '',position REAL DEFAULT 0);" +
      "CREATE TABLE IF NOT EXISTS notes(id TEXT PRIMARY KEY,workspace_id TEXT NOT NULL DEFAULT 'personal',notebook_id TEXT NOT NULL DEFAULT 'inbox',title TEXT NOT NULL,kind TEXT NOT NULL DEFAULT 'document',content TEXT NOT NULL DEFAULT '{}',tags TEXT NOT NULL DEFAULT '[]',favorite INTEGER DEFAULT 0,trashed INTEGER DEFAULT 0,icon TEXT DEFAULT '',source_url TEXT DEFAULT '',position REAL DEFAULT 0,excerpt TEXT DEFAULT '',search_text TEXT DEFAULT '',created_at TEXT NOT NULL,updated_at TEXT NOT NULL);" +
      "CREATE INDEX IF NOT EXISTS notes_notebook ON notes(notebook_id,trashed,updated_at);" +
      "CREATE INDEX IF NOT EXISTS notes_updated ON notes(trashed,updated_at DESC);" +
      "CREATE INDEX IF NOT EXISTS notes_source_url ON notes(source_url);" +
      "CREATE INDEX IF NOT EXISTS notes_kind_trashed ON notes(kind,trashed);" +
      "CREATE INDEX IF NOT EXISTS notes_favorite_trashed ON notes(favorite,trashed);" +
      "CREATE TABLE IF NOT EXISTS relations(id TEXT PRIMARY KEY,source TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,target TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,type TEXT NOT NULL DEFAULT 'related',source_block TEXT DEFAULT '',target_block TEXT DEFAULT '',label TEXT DEFAULT '',origin TEXT DEFAULT 'manual',created_at TEXT NOT NULL,UNIQUE(source,target,type,source_block,target_block));" +
      "CREATE INDEX IF NOT EXISTS relations_target ON relations(target);" +
      "CREATE TABLE IF NOT EXISTS note_aliases(title TEXT NOT NULL,note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,PRIMARY KEY(title,note_id));" +
      "CREATE INDEX IF NOT EXISTS note_aliases_note ON note_aliases(note_id);" +
      "CREATE TABLE IF NOT EXISTS crdt_documents(note_id TEXT PRIMARY KEY REFERENCES notes(id) ON DELETE CASCADE,state BLOB NOT NULL);" +
      "CREATE TABLE IF NOT EXISTS crdt_updates(id INTEGER PRIMARY KEY AUTOINCREMENT,note_id TEXT NOT NULL,update_data BLOB NOT NULL);" +
      "CREATE INDEX IF NOT EXISTS crdt_updates_note ON crdt_updates(note_id);" +
      "CREATE TABLE IF NOT EXISTS versions(id TEXT PRIMARY KEY,note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,title TEXT NOT NULL,content TEXT NOT NULL,state BLOB,created_at TEXT NOT NULL,label TEXT DEFAULT '');" +
      "CREATE INDEX IF NOT EXISTS versions_note ON versions(note_id,created_at DESC);" +
      "CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);" +
      "CREATE TABLE IF NOT EXISTS attachments(id TEXT PRIMARY KEY,note_id TEXT,name TEXT NOT NULL,mime TEXT NOT NULL,size INTEGER NOT NULL,path TEXT NOT NULL,created_at TEXT NOT NULL);" +
      "CREATE INDEX IF NOT EXISTS attachments_note ON attachments(note_id);" +
      "CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,created_at INTEGER NOT NULL,last_seen INTEGER NOT NULL,expires_at INTEGER NOT NULL);",
  );
  if (!db.prepare("PRAGMA table_info(notes)").all().some(column => column.name === "parent_page_id"))
    db.exec("ALTER TABLE notes ADD COLUMN parent_page_id TEXT");
  db.exec("CREATE INDEX IF NOT EXISTS notes_parent_page ON notes(parent_page_id,trashed,position)");
  if (!db.prepare("PRAGMA table_info(notes)").all().some(column => column.name === "trashed_by_parent"))
    db.exec("ALTER TABLE notes ADD COLUMN trashed_by_parent TEXT");
  const attachmentColumns = db.prepare("PRAGMA table_info(attachments)").all().map((column) => column.name);
  for (const name of ["extracted_text", "extracted_at"])
    if (!attachmentColumns.includes(name)) db.exec("ALTER TABLE attachments ADD COLUMN " + name + " TEXT");
  const attachmentText = db.prepare("SELECT name,extracted_text FROM attachments WHERE id=?");
  db.exec(
    "CREATE VIRTUAL TABLE IF NOT EXISTS notes_fts USING fts5(note_id UNINDEXED,title,body,tags,tokenize='trigram');",
  );
  db.prepare("INSERT OR IGNORE INTO workspaces(id,name) VALUES (?,?)").run(
    "personal",
    "我的筆記",
  );
  db.prepare(
    "INSERT OR IGNORE INTO notebooks(id,name,position) VALUES (?,?,?)",
  ).run("inbox", "收件匣", 0);
  const navigation = createNoteNavigation(db, dataDir);
  const shortSearch = createShortSearch(db);
  let sync;
  const linkNoteExists = db.prepare("SELECT 1 FROM notes WHERE id=?");
  const activeLinkNote = db.prepare("SELECT 1 FROM notes WHERE id=? AND trashed=0");
  const anyLinkNote = db.prepare("SELECT 1 FROM notes WHERE id=?");
  // Bulk imports reuse these statements instead of retaining thousands of native SQL programs.
  const indexedNote = db.prepare("SELECT rowid AS rowid,* FROM notes WHERE id=?");
  const updateIndexedText = db.prepare("UPDATE notes SET search_text=?,excerpt=? WHERE id=?");
  const removeSearchRow = db.prepare("DELETE FROM notes_fts WHERE rowid=?");
  const insertSearchRow = db.prepare("INSERT INTO notes_fts(rowid,note_id,title,body,tags) VALUES (?,?,?,?,?)");
  const notebookExists = db.prepare("SELECT id FROM notebooks WHERE id=?");
  const insertNoteRow = db.prepare("INSERT INTO notes(id,workspace_id,notebook_id,parent_page_id,title,kind,content,tags,favorite,trashed,icon,source_url,position,excerpt,search_text,created_at,updated_at) VALUES (@id,@workspace_id,@notebook_id,@parent_page_id,@title,@kind,@content,@tags,@favorite,@trashed,@icon,@source_url,@position,@excerpt,@search_text,@created_at,@updated_at)");
  const insertNoteAlias = db.prepare("INSERT OR IGNORE INTO note_aliases(title,note_id) VALUES (?,?)");
  const referenceNote = db.prepare("SELECT id,title,kind,content FROM notes WHERE id=?");
  const possibleBlockOwners = db.prepare(
    "SELECT id,title,content FROM notes WHERE kind='document' AND trashed=0 AND id<>? AND instr(content,?)",
  );
  const wikiLinks = db.prepare("SELECT id FROM relations WHERE source=? AND origin='wiki'");
  const removeWikiLink = db.prepare("DELETE FROM relations WHERE id=? AND origin='wiki'");
  const referenceTarget = db.prepare("SELECT id FROM notes WHERE trashed=0 AND (id=? OR title=? OR id IN (SELECT note_id FROM note_aliases WHERE title=?)) ORDER BY created_at LIMIT 1");
  if (!db.prepare("PRAGMA table_info(relations)").all().some(column => column.name === "evidence"))
    db.exec("ALTER TABLE relations ADD COLUMN evidence TEXT NOT NULL DEFAULT ''");
  const insertRelation = db.prepare("INSERT OR IGNORE INTO relations(id,source,target,type,source_block,target_block,label,origin,created_at,evidence) VALUES (@id,@source,@target,@type,@source_block,@target_block,@label,@origin,@created_at,@evidence)");
  const existingRelation = db.prepare("SELECT * FROM relations WHERE source=? AND target=? AND type=? AND source_block=? AND target_block=?");
  // Older imports indexed text links but omitted the database blocks rendered on the page.
  const missingEmbeds = db.prepare("SELECT m.owner_id,m.target,m.item FROM note_nav_members m JOIN notes target ON target.id=m.target " +
    "WHERE m.role='embedded' AND m.owner_id<>m.target AND NOT EXISTS " +
    "(SELECT 1 FROM relations r WHERE r.source=m.owner_id AND r.target=m.target AND r.type='references' AND r.source_block=m.item AND r.target_block='')").all();
  if (missingEmbeds.length) db.transaction(() => {
    for (const item of missingEmbeds) createLink({ source: item.owner_id, target: item.target, source_block: item.item, type: "references", origin: "wiki" });
  })();
  const localNoteOrigins = new Set(parse(db.prepare("SELECT value FROM settings WHERE key='workspaceOrigins'").get()?.value || "[]", []));
  if (process.env.KANSO_APP_ORIGIN) localNoteOrigins.add(new URL(process.env.KANSO_APP_ORIGIN).origin);
  function registerWorkspaceOrigin(origin) {
    const value = new URL(origin).origin;
    if (localNoteOrigins.has(value)) return;
    localNoteOrigins.add(value);
    // Keep copied links working after a restart or a move to another address.
    setSetting("workspaceOrigins", [...localNoteOrigins]);
    if (db.prepare("SELECT 1 FROM sqlite_master WHERE name='graph_note_references'").get()) {
      db.transaction(() => {
        const affected = db.prepare("SELECT id FROM notes WHERE id IN (SELECT note_id FROM graph_note_references WHERE instr(urls,?) UNION SELECT note_id FROM graph_note_pending) AND instr(content,?)").all(value + "/", value + "/");
        for (const row of affected) refreshLinks(row.id);
        const courseReferences = db.prepare("SELECT 1 FROM graph_source_references WHERE instr(urls,?) LIMIT 1").get(value + "/");
        if (affected.length || courseReferences)
          db.prepare("UPDATE graph_index_state SET revision=revision+1,course_revision=course_revision+1 WHERE id=1").run();
      })();
    }
  }
  const direct = new Map(),
    opening = new Map(),
    deleting = new Map();
  const unpack = (row, withContent = true) => {
    if (!row) return null;
    const { search_text, source, databaseSourceId, expenseLedger, expenseRedirect, cover, coverPosition, fontStyle, smallText, pageFullWidth, ...rest } = row;
    const content = parse(row.content, {}) || {};
    return {
      ...rest,
      list_created_at: row.list_created_at ?? (content.source?.provider === "notion" || content.sourceDateBaseline || content.sourceCreatedAt || content.sourceUpdatedAt ? content.sourceCreatedAt || content.sourceUpdatedAt || "" : row.created_at),
      list_updated_at: row.list_updated_at ?? ((content.source?.provider === "notion" || content.sourceDateBaseline || content.sourceCreatedAt || content.sourceUpdatedAt) && (!content.sourceDateBaseline || row.updated_at <= content.sourceDateBaseline) ? content.sourceUpdatedAt || content.sourceCreatedAt || "" : row.updated_at),
      parentPageId: row.parent_page_id || null,
      excerpt: navigation.excerpt(row.id, row.kind, row.excerpt),
      tags: parse(row.tags, []),
      favorite: !!row.favorite,
      trashed: !!row.trashed,
      ...(row.source ? { source: parse(row.source, {}) } : {}),
      ...(databaseSourceId ? { databaseSourceId } : {}),
      ...((expenseLedger || content.expenseLedger) ? { expenseLedger: expenseLedger ? parse(expenseLedger, {}) : content.expenseLedger } : {}),
      ...((expenseRedirect || content.expenseRedirect) ? { expenseRedirect: expenseRedirect ? parse(expenseRedirect, {}) : content.expenseRedirect } : {}),
      ...((cover != null || content.cover != null) ? { cover: cover != null ? parse(cover, cover) : content.cover } : {}),
      ...((coverPosition != null || content.coverPosition) ? { coverPosition: coverPosition != null ? parse(coverPosition, coverPosition) : content.coverPosition } : {}),
      ...((fontStyle??content.fontStyle)!=null?{fontStyle:fontStyle??content.fontStyle}:{}),
      ...((smallText??content.smallText)!=null?{smallText:!!(smallText??content.smallText)}:{}),
      ...((pageFullWidth??content.pageFullWidth)!=null?{pageFullWidth:!!(pageFullWidth??content.pageFullWidth)}:{}),
      ...(withContent
        ? { content }
        : { content: undefined }),
    };
  };
  function settings() {
    return Object.fromEntries(
      db
        .prepare("SELECT key,value FROM settings WHERE key NOT LIKE 'graphLayout:%'")
        .all()
        .map((row) => [row.key, parse(row.value, row.value)]),
    );
  }
  function setSetting(key, value) {
    db.prepare(
      "INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
    ).run(key, JSON.stringify(value));
  }
  function databaseSearchContent(noteId, serialized) {
    const hidden = navigation.trashedRows(noteId);
    const content = parse(serialized, {});
    if (!hidden.size && !content.viewSettings?.expenseTrash) return serialized;
    content.rows = (content.rows || []).filter(record => !hidden.has(record.id));
    if (content.viewSettings?.expenseTrash) {
      const { expenseTrash, ...visibleSettings } = content.viewSettings;
      content.viewSettings = visibleSettings;
    }
    return JSON.stringify(content);
  }
  function indexNote(noteId, refreshDatabase = false) {
    const row = indexedNote.get(noteId);
    if (!row) return;
    const searchable = row.kind === "database" ? databaseSearchContent(noteId, row.content) : row.content;
    let content, body = row.search_text, excerpt = row.excerpt;
    if (searchable !== row.content || (row.kind === "database" && refreshDatabase)) {
      content = parse(searchable, {});
      body = contentText(row.kind, content);
      excerpt = contentPreview(row.kind, content);
    }
    if (searchable.includes("/attachments/")) {
      const ids = new Set(Array.from(searchable.matchAll(/\/attachments\/([^/?#\s"'<>]+)\//g), (match) => match[1]));
      const attachments = Array.from(ids, (id) => attachmentText.get(id)).filter(Boolean);
      if (attachments.length) {
        body = [contentText(row.kind, content ?? parse(row.content, {})),
          ...attachments.map((file) => [file.name, file.extracted_text].filter(Boolean).join("\n"))].join("\n");
      }
    }
    if (row.search_text !== body || row.excerpt !== excerpt) updateIndexedText.run(body, excerpt, noteId);
    removeSearchRow.run(row.rowid);
    if (!row.trashed)
      insertSearchRow.run(row.rowid, noteId, row.title, body, row.tags);
    shortSearch.refresh();
    return excerpt;
  }
  // Databases saved by earlier versions can still index rows already in the trash.
  const archivedRowOwners = db.prepare("SELECT DISTINCT m.owner_id FROM note_nav_members m JOIN notes n ON n.id=m.target WHERE m.role='row' AND n.trashed=1").pluck();
  db.transaction(() => { for (const owner of archivedRowOwners.all()) indexNote(owner); })();
  // Older database indexes coerced dates, files and people into "[object Object]".
  // Rebuild their derived text from the unchanged property values.
  const structuredSearchOwners = db.prepare("SELECT id FROM notes WHERE kind='database' AND instr(search_text,'[object Object]')>0").pluck();
  db.transaction(() => { for (const owner of structuredSearchOwners.all()) indexNote(owner, true); })();
  // Refresh derived Markdown previews, including older frontmatter and wiki-label excerpts.
  const markdownPreviews = db.prepare("SELECT id,content,excerpt FROM notes WHERE kind='markdown'");
  const updatePreview = db.prepare("UPDATE notes SET excerpt=? WHERE id=?");
  db.transaction(() => {
    for (const row of markdownPreviews.all()) {
      const excerpt = contentPreview("markdown", parse(row.content, {}));
      if (excerpt !== row.excerpt) updatePreview.run(excerpt, row.id);
    }
  })();
  function listNotebooks(withNavigation = false) {
    const books = db.prepare("SELECT * FROM notebooks ORDER BY position,name").all();
    return withNavigation ? navigation.notebooks(books) : books;
  }
  function listTags() {
    return db.prepare(
      "SELECT j.value AS name,count(DISTINCT n.id) AS count " +
      "FROM notes n,json_each(n.tags) j WHERE n.trashed=0 AND j.type='text' AND j.value<>'' " +
      "GROUP BY j.value ORDER BY j.value COLLATE NOCASE"
    ).all();
  }
  function createNotebook(input, { restoring = false } = {}) {
    const notebook = {
      id: input.id || id(),
      workspace_id: input.workspace_id || "personal",
      name: input.name || "新筆記本",
      parent_id: input.parent_id || null,
      icon: input.icon || "",
      position: input.position ?? Date.now(),
    };
    if (
      notebook.parent_id &&
      !db.prepare("SELECT id FROM notebooks WHERE id=?").get(notebook.parent_id)
    )
      throw Object.assign(new Error("筆記本不存在"), { status: 404 });
    db.prepare(
      "INSERT INTO notebooks(id,workspace_id,name,parent_id,icon,position) VALUES (@id,@workspace_id,@name,@parent_id,@icon,@position)",
    ).run(notebook);
    if (!restoring) broadcast("notebooks", notebook);
    return notebook;
  }
  function validateNotebookParent(notebookId, parent, field = "parent_id") {
    const detail = { field };
    if (parent === notebookId)
      throw Object.assign(new Error("筆記本無法放進自己裡面"), { status: 400, detail });
    while (parent) {
      if (parent === notebookId)
        throw Object.assign(new Error("筆記本層級形成循環"), { status: 400, detail });
      const row = db.prepare("SELECT parent_id FROM notebooks WHERE id=?").get(parent);
      if (!row) throw Object.assign(new Error("筆記本不存在"), { status: 404, detail });
      parent = row.parent_id;
    }
  }
  function updateNotebook(noteId, patch, { restoring = false } = {}) {
    const existing = db
      .prepare("SELECT * FROM notebooks WHERE id=?")
      .get(noteId);
    if (!existing)
      throw Object.assign(new Error("筆記本不存在"), { status: 404 });
    validateNotebookParent(noteId, patch.parent_id);
    const row = {
      ...existing,
      ...Object.fromEntries(
        Object.entries(patch).filter(([k]) =>
          ["name", "parent_id", "icon", "position"].includes(k),
        ),
      ),
      id: noteId,
    };
    db.prepare(
      "UPDATE notebooks SET name=@name,parent_id=@parent_id,icon=@icon,position=@position WHERE id=@id",
    ).run(row);
    if (!restoring) broadcast("notebooks", row);
    return row;
  }
  function deleteNotebook(notebookId) {
    if (notebookId === "inbox")
      throw Object.assign(new Error("保留收件匣作為預設筆記本"), {
        status: 400,
      });
    db.transaction(() => {
      db.prepare(
        "UPDATE notes SET notebook_id='inbox' WHERE notebook_id=?",
      ).run(notebookId);
      db.prepare("UPDATE notebooks SET parent_id=NULL WHERE parent_id=?").run(
        notebookId,
      );
      db.prepare("DELETE FROM notebooks WHERE id=?").run(notebookId);
    })();
    broadcast("notebooks", { id: notebookId, deleted: true });
  }
  const noteSummaryColumns = "n.id,n.workspace_id,n.notebook_id,n.parent_page_id,n.title,n.kind,n.tags,n.favorite,n.trashed,n.icon,n.source_url,n.position,n.excerpt,n.created_at,n.updated_at,json_extract(n.content,'$.cover') AS cover,json_extract(n.content,'$.coverPosition') AS coverPosition,json_extract(n.content,'$.fontStyle') AS fontStyle,json_extract(n.content,'$.smallText') AS smallText,json_extract(n.content,'$.pageFullWidth') AS pageFullWidth,json_extract(n.content,'$.dailyDate') AS dailyDate," + noteCreatedDateSql + " AS list_created_at," + noteUpdatedDateSql + " AS list_updated_at";
  const courseSearchSchema = db.prepare("SELECT 1 FROM sqlite_master WHERE name='course_sources_fts'");
  function listNotes(query = {}, selectResults) {
    if ((query.search_expenses === true || query.search_expenses === "true" || query.search_expenses === "1") && String(query.q || query.query || "").trim())
      return searchExpenseEntries({ db, listNotes, trashedDatabaseRows: navigation.trashedRows }, query);
    const conditions = [],
      params = [];
    const add = (sql, value) => {
      conditions.push(sql);
      if (value !== undefined) params.push(value);
    };
    const trash = query.scope === "trash" || query.trash === "true" || query.trashed === true;
    add("n.trashed=?", trash ? 1 : 0);
    add("json_extract(n.content,'$.expenseRedirect') IS NULL");
    const pageList = query.presentation === "pages";
    const browsingNotebook = pageList && !String(query.q || query.query || "").trim() && !trash;
    const pageOwner = navigation.notebookPage(query.notebook_id);
    const parentScope = query.notebook_id?.startsWith("page-folder-") ? query.notebook_id.slice(12) : pageOwner?.id;
    if (parentScope) { add(primaryParentSql + "=?", parentScope); add("n.id<>?", parentScope); }
    else if (query.notebook_id && browsingNotebook) {
      // A populated top-level workspace is an entry point, not a projection of
      // every table containing a row classified in that workspace. Preserve the
      // projection in category-only notebooks so classified records stay reachable.
      const direct = "n.notebook_id=? AND n.parent_page_id IS NULL AND n.id NOT IN (SELECT note_id FROM note_placements)";
      const populatedRoot = db.prepare("SELECT 1 FROM notebooks b WHERE b.id=? AND b.parent_id IS NULL AND EXISTS(SELECT 1 FROM notes n WHERE n.trashed=0 AND json_extract(n.content,'$.expenseRedirect') IS NULL AND n.notebook_id=b.id AND n.parent_page_id IS NULL AND n.id NOT IN (SELECT note_id FROM note_placements))").get(query.notebook_id);
      if (populatedRoot) {
        conditions.push("(" + direct + ")");
        params.push(query.notebook_id);
      } else {
        conditions.push("((" + direct + ") OR (n.kind='database' AND n.id IN (SELECT p.owner_id FROM note_placements p JOIN notes member ON member.id=p.note_id WHERE p.role='row' AND member.trashed=0 AND member.notebook_id=?) AND n.notebook_id NOT IN (WITH RECURSIVE archived(id) AS (SELECT value FROM json_each(?) UNION SELECT b.id FROM notebooks b JOIN archived a ON b.parent_id=a.id) SELECT id FROM archived)))");
        params.push(query.notebook_id, query.notebook_id, JSON.stringify(settings().archivedNotebookIds || []));
      }
    } else if (query.notebook_id) add("n.notebook_id IN (WITH RECURSIVE subtree(id) AS (SELECT ? UNION SELECT b.id FROM notebooks b JOIN subtree s ON b.parent_id=s.id) SELECT id FROM subtree)", query.notebook_id);
    if ("parentPageId" in query) add(primaryParentSql + (query.parentPageId ? "=?" : " IS NULL"), query.parentPageId || undefined);
    if (query.scope === "inbox") add("n.notebook_id='inbox'");
    if (
      query.scope === "favorites" ||
      query.favorite === true ||
      query.favorite === "true"
    )
      add("n.favorite=1");
    if (query.kind) add("n.kind=?", query.kind);
    if (query.tag)
      add("EXISTS(SELECT 1 FROM json_each(n.tags) WHERE value=?)", query.tag);
    addCompoundSearchFilters(query, add);
    const q = String(query.q || query.query || "").trim();
    // A copied page URL or a Notion/source UUID is an exact lookup, not full-text search.
    const reference = q && noteSearchReference(q);
    const referenceId = reference && reference.id;
    if (referenceId) {
      const compact = referenceId.replaceAll("-", "").toLowerCase();
      const canonical = compact.length === 32 ? compact.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5") : referenceId;
      conditions.push("(n.id IN (?,?,?) OR n.id IN (SELECT note_id FROM notion_nav_pages WHERE source_id=?))");
      params.push(referenceId, canonical, compact, compact);
    }
    const archivedBooks = settings().archivedNotebookIds || [];
    if ((pageList || query.context === "blocks" || query.exclude_archived === "true") && !trash && !query.notebook_id && !query.tag && !referenceId &&
        query.scope !== "favorites" && query.favorite !== true && query.favorite !== "true" && query.include_archived !== "true" && query.include_archived !== true && archivedBooks.length) {
      add("n.notebook_id NOT IN (WITH RECURSIVE archived(id) AS (SELECT value FROM json_each(?) UNION SELECT b.id FROM notebooks b JOIN archived a ON b.parent_id=a.id) SELECT id FROM archived)", JSON.stringify(archivedBooks));
    }
    if (pageList && !q && !trash && !(browsingNotebook && query.notebook_id && !parentScope) && !query.tag && query.scope !== "favorites" &&
        query.favorite !== true && query.favorite !== "true") {
      if (pageOwner?.kind === "database") {
        conditions.push("(n.id NOT IN (SELECT note_id FROM note_placements) OR n.id IN " +
          "(SELECT note_id FROM note_placements WHERE owner_id=? AND role='row'))");
        params.push(pageOwner.id);
      } else {
        add("(n.id NOT IN (SELECT note_id FROM note_placements) OR " +
          "(n.kind IN ('document','markdown','html') AND length(trim(n.search_text))>0 " +
          "AND EXISTS(SELECT 1 FROM note_placements p WHERE p.note_id=n.id AND p.role='row')))");
      }
    }
    let search = "";
    const searchParams = [];
    const searchTokens = q
      ? [...q.matchAll(/"([^"]+)"|(\S+)/g)]
          .map((m) => (m[1] || m[2] || "").trim())
          .filter(Boolean)
      : [];
    const searchPhrase = (searchTokens.join(" ") || q).toLowerCase();
    if (q && !referenceId) {
      const term = searchPhrase;
      const tokens = searchTokens.length ? searchTokens : [q];
      // The trigram index contains active notes and requires three characters per term.
      const useIndex = !trash && tokens.length === 1 && [...tokens[0]].length >= 3;
      let noteHits;
      if (useIndex) {
        noteHits = "SELECT note_id FROM notes_fts WHERE notes_fts MATCH ?";
        searchParams.push(
          tokens.map((t) => '"' + t.replaceAll('"', '""') + '"').join(" AND "),
        );
      } else if (!trash) {
        // Intersect each query token across note fields and the notebook name.
        // Long tokens still use the trigram index; short tokens use their index.
        const mixedShortTokens = tokens.some(token => shortSearchToken(token));
        if (mixedShortTokens) shortSearch.refresh();
        noteHits = tokens.map(token => {
          const term = token.toLowerCase(), short = shortSearchToken(token);
          let hits;
          if (short) {
            hits = "SELECT n0.id FROM notes_short_fts f JOIN notes n0 ON n0.rowid=f.rowid WHERE notes_short_fts MATCH ?";
            searchParams.push(short);
          } else {
            hits = "SELECT note_id AS id FROM notes_fts WHERE notes_fts MATCH ?";
            searchParams.push('"' + term.replaceAll('"','""') + '"');
            if (mixedShortTokens) {
              hits += " AND (instr(lower(title),?) OR instr(lower(body),?) OR instr(lower(tags),?))";
              searchParams.push(term, term, term);
            }
          }
          searchParams.push(term);
          return "SELECT id FROM (" + hits + " UNION ALL SELECT id FROM notes WHERE trashed=0 AND notebook_id IN " +
            "(SELECT id FROM notebooks WHERE instr(lower(name),?)))";
        }).join(" INTERSECT ");
        noteHits = "SELECT id FROM (" + noteHits + ")";
      } else {
        const tokenClauses = tokens.map(
          () =>
            "(instr(lower(n0.title),?) OR instr(lower(n0.search_text),?) OR instr(lower(n0.tags),?) OR instr(lower(COALESCE(nb0.name,'')),?))",
        );
        noteHits =
          "SELECT n0.id FROM notes n0 LEFT JOIN notebooks nb0 ON nb0.id=n0.notebook_id WHERE n0.trashed=? AND " +
          tokenClauses.join(" AND ");
        searchParams.push(trash ? 1 : 0);
        for (const t of tokens) {
          const lt = t.toLowerCase();
          searchParams.push(lt, lt, lt, lt);
        }
      }
      // Saved titles remain valid ways to find the same note after a rename.
      const aliasClause = tokens.map(() => "instr(lower(a.title),?)").join(" AND ");
      noteHits += " UNION ALL SELECT a.note_id FROM note_aliases a WHERE " + aliasClause;
      for (const token of tokens) searchParams.push(token.toLowerCase());
      if (courseSearchSchema.get()) {
        if (tokens.every(t => [...t].length >= 3)) {
          noteHits += " UNION ALL SELECT m.note_id FROM course_material_notes m JOIN course_sources c ON c.id=m.source_id WHERE c.rowid IN (SELECT rowid FROM course_sources_fts WHERE course_sources_fts MATCH ?)";
          searchParams.push(tokens.map(t => '"' + t.replaceAll('"','""') + '"').join(" AND "));
        } else {
          shortSearch.refresh();
          const candidates = tokens.map(shortSearchToken).filter(Boolean);
          const filters = [];
          if (candidates.length) {
            filters.push("c.rowid IN (SELECT rowid FROM course_short_fts WHERE course_short_fts MATCH ?)");
            searchParams.push(candidates.join(" AND "));
          }
          for (const token of tokens.filter(token => !shortSearchToken(token))) {
            const fold = token.toLowerCase() !== token.toUpperCase();
            filters.push("(instr(" + (fold ? "lower(c.title)" : "c.title") + ",?) OR instr(" + (fold ? "lower(c.content)" : "c.content") + ",?))");
            searchParams.push(token.toLowerCase(),token.toLowerCase());
          }
          noteHits += " UNION ALL SELECT m.note_id FROM course_material_notes m JOIN course_sources c ON c.id=m.source_id WHERE " + filters.join(" AND ");
        }
      }
      const notebookClause = tokens
        .map(() => "instr(lower(nb1.name),?)")
        .join(" AND ");
      const textHits =
        noteHits +
        " UNION ALL SELECT n1.id FROM notes n1 WHERE n1.trashed=? AND n1.notebook_id IN " +
        "(SELECT nb1.id FROM notebooks nb1 WHERE " + notebookClause + ")" +
        " UNION ALL SELECT m.target FROM note_nav_members m JOIN note_placements p " +
        "ON p.note_id=m.target AND p.owner_id=m.owner_id AND p.role=m.role " +
        "WHERE m.role='row' AND instr(lower(m.body),?) " +
        "UNION ALL SELECT s.note_id FROM notion_nav_pages s JOIN notes exact ON exact.id=s.note_id WHERE exact.title='Untitled' AND instr(lower(s.placeholder),?)";
      searchParams.push(trash ? 1 : 0);
      for (const t of tokens) searchParams.push(t.toLowerCase());
      searchParams.push(term, term, term, term, term);
      const visibility = trash ? "(s.trashed=1 OR t.trashed=1)" : "s.trashed=0 AND t.trashed=0";
      search = `WITH text_hits(id) AS (${textHits}),
        matching_edges AS (
          SELECT r.source, r.target, s.title AS source_title, t.title AS target_title,
                 CASE WHEN instr(lower(r.label),?) THEN r.label ELSE r.type END AS label
          FROM relations r
          JOIN notes s ON s.id=r.source JOIN notes t ON t.id=r.target
          WHERE ${visibility} AND (instr(lower(r.label),?) OR instr(lower(r.type),?))
        ),
        relation_hits(id,excerpt) AS (
          SELECT source, label || ' → ' || target_title FROM matching_edges
          UNION ALL
          SELECT target, label || ' ← ' || source_title FROM matching_edges
        ) `;
      add("n.id IN (SELECT id FROM text_hits UNION ALL SELECT id FROM relation_hits)");
    }
    const where = conditions.join(" AND ");
    const countMatches = () => db
      .prepare(search + "SELECT count(*) AS n FROM notes n WHERE " + where)
      .get(...searchParams, ...params).n;
    const sortParams = [];
    const manualOrder = query.sort === "manual" ? (settings().noteListOrder || {})[noteListKey(query)] || [] : [];
    let listPrefix = search;
    let listJoin = "";
    if (query.sort === "manual") {
      const ranks = "manual_ranks AS MATERIALIZED (SELECT value AS id,CAST(key AS INTEGER) AS rank FROM json_each(?))";
      listPrefix = search ? search.replace("WITH ", "WITH " + ranks + ", ") : "WITH " + ranks + " ";
      listJoin = " LEFT JOIN manual_ranks mr ON mr.id=n.id ";
      sortParams.push(JSON.stringify(manualOrder));
    }
    const orderForSort =
      query.sort === "manual"
        ? "COALESCE(mr.rank,-1)," + noteUpdatedDateSql + " DESC,n.id"
        : query.sort === "source"
        ? "COALESCE((SELECT position FROM notion_nav_pages WHERE note_id=n.id)," +
          "(SELECT m.position FROM note_nav_members m JOIN notion_nav_pages p ON p.note_id=m.owner_id " +
          "JOIN notion_nav_pages s ON s.parent_source=p.source_id AND s.note_id=m.target " +
          "WHERE m.target=n.id AND m.role IN ('link','row') ORDER BY m.position LIMIT 1),2147483647),n.position,n.rowid"
        : query.sort === "title"
        ? "n.title COLLATE NOCASE"
        : query.sort === "created"
          ? noteCreatedDateSql + " DESC,n.id"
          : query.sort === "oldest"
            ? "(" + noteUpdatedDateSql + "='') ASC," + noteUpdatedDateSql + " ASC,n.id"
            : noteUpdatedDateSql + " DESC,n.id";
    const normalizedTitle = "lower(CASE WHEN n.title='Untitled' THEN COALESCE((SELECT placeholder FROM notion_nav_pages WHERE note_id=n.id),n.title) ELSE n.title END)";
    const order = q ? "CASE WHEN " + normalizedTitle + "=? THEN 0 WHEN EXISTS(" +
      "SELECT 1 FROM note_aliases a WHERE a.note_id=n.id AND lower(a.title)=?) THEN 1 WHEN instr(" + normalizedTitle +
      ",?)=1 THEN 2 WHEN instr(" + normalizedTitle + ",?)>0 THEN 3 ELSE 4 END," + orderForSort : orderForSort;
    const titleParams = q ? Array(4).fill(searchPhrase) : [];
    const limit = Math.max(1, Math.min(100000, Number(query.limit) || 100)),
      offset = Math.max(0, Number(query.offset) || 0);
    const withContent =
      query.include_content === true || query.include_content === "true";
    const columns = withContent ? "n.*" : noteSummaryColumns;
    const relationExcerpt = q && !referenceId && query.context === "blocks"
      ? ",CASE WHEN n.id NOT IN (SELECT id FROM text_hits) THEN " +
        "(SELECT excerpt FROM relation_hits WHERE id=n.id LIMIT 1) END AS match_excerpt"
      : "";
    const rows = db
      .prepare(
        listPrefix + "SELECT " +
          columns + relationExcerpt + (q ? ",count(*) OVER () AS result_total" : "") +
          " FROM notes n" + listJoin + " WHERE " +
          where +
          " ORDER BY " +
          order +
          " LIMIT ? OFFSET ?",
      )
      .all(...sortParams, ...searchParams, ...params, ...titleParams, limit, offset);
    let total = q
      ? rows[0]?.result_total ?? (offset > 0 ? countMatches() : 0)
      : countMatches();
    let notes = rows.map((row) => {
      delete row.result_total;
      return { ...unpack(row, withContent), title: navigation.title(row.id, row.title), ...(pageList ? navigation.details(row.id) : {}) };
    });
    if (reference?.block) for (const note of notes) note.match_block = reference.block;
    // Combined searches choose their page before reading full note bodies for snippets.
    if (selectResults) ({ notes, total } = selectResults(notes, total));
    if (q && !referenceId && query.context === "blocks") {
      const tokens = (searchTokens.length ? searchTokens : [q]).map((t) => t.toLocaleLowerCase());
      const terms = [...new Set(tokens)];
      const phrase = tokens.join(" ");
      const matchIn = (text) => {
        const lower = text.toLocaleLowerCase();
        const exact = lower.indexOf(phrase);
        if (exact >= 0) return { index: exact, length: phrase.length, score: terms.length + 1 };
        const matches = terms.map((term) => ({ index: lower.indexOf(term), length: term.length }))
          .filter((match) => match.index >= 0);
        if (!matches.length) return undefined;
        const first = matches.reduce((a, b) => a.index <= b.index ? a : b);
        return { ...first, score: matches.length };
      };
      const excerptAround = (raw, match) => {
        const text = attachmentExcerptText(raw);
        if (text !== raw || !match) match = matchIn(text);
        if (!match) return undefined;
        const start = Math.max(0, match.index - 24);
        const end = Math.min(text.length, Math.max(match.index + match.length + 48, start + 100));
        return (start ? "…" : "") + text.slice(start, end).replace(/\s+/g, " ").trim() + (end < text.length ? "…" : "");
      };
      const findBlock = (blocks) => {
        let best;
        const visit = (items) => {
          for (const block of items || []) {
            const text = attachmentExcerptText(blocksText({ content: block.content, props: block.props }));
            const match = matchIn(text);
            if (match && (!best || match.score > best.score)) {
              best = { id: block.id, excerpt: excerptAround(text, match), score: match.score };
              if (match.score > terms.length) return true;
            }
            if (visit(block.children)) return true;
          }
          return false;
        };
        visit(blocks);
        return best;
      };
      const contentFor = db.prepare("SELECT content FROM notes WHERE id=?").pluck();
      const textFor = db.prepare("SELECT search_text FROM notes WHERE id=?").pluck();
      const courseText = courseSearchSchema.get() ? db.prepare("SELECT c.title || ' ' || c.content FROM course_sources c JOIN course_material_notes m ON m.source_id=c.id WHERE m.note_id=?").pluck() : null;
      for (const note of notes) {
        if (note.match_excerpt) continue;
        if (note.kind === "document") {
          const content = note.content || parse(contentFor.get(note.id), {});
          const hit = findBlock(content.blocks);
          if (hit?.id) note.match_block = hit.id;
          note.match_excerpt = hit?.excerpt || excerptAround(textFor.get(note.id) || "") || excerptAround(navigation.recordText(note.id) || "");
        } else if (note.kind === "html" || note.kind === "markdown") {
          const content = note.content || parse(contentFor.get(note.id), {});
          note.match_excerpt = renderedMatchExcerpt(note, content, excerptAround, matchIn, terms.length + 1) ||
            excerptAround(note.kind === "markdown" ? markdownReadingSource(content.markdown || "").source : textFor.get(note.id) || "");
          if (!note.match_excerpt) note.excerpt = "";
        } else {
          note.match_excerpt = excerptAround(textFor.get(note.id) || "");
        }
        if (courseText && (!note.match_excerpt || !matchIn(note.match_excerpt))) {
          const sourceExcerpt = excerptAround(String(courseText.get(note.id) || "").replace(/<[^>]*>/g," "));
          if (sourceExcerpt) note.match_excerpt = sourceExcerpt;
        }
      }
    }
    return { notes, total };
  }
  function needsBlockProjection(block) {
    return !block.id || !block.props || !Array.isArray(block.children) ||
      typeof block.content === "string" || block.children.some(needsBlockProjection);
  }
  const stateForRead = db.prepare("SELECT state FROM crdt_documents WHERE note_id=?").pluck();
  const fullNote = db.prepare("SELECT * FROM notes WHERE id=?");
  const editorNote = db.prepare(
    "SELECT " + noteSummaryColumns + ",CASE WHEN n.kind='document' THEN n.content END AS content,json_extract(n.content,'$.source') AS source,json_extract(n.content,'$.databaseSourceId') AS databaseSourceId,json_extract(n.content,'$.expenseLedger') AS expenseLedger,json_extract(n.content,'$.expenseRedirect') AS expenseRedirect,json_extract(n.content,'$.cover') AS cover FROM notes n WHERE n.id=?",
  );
  const editorMetadata = db.prepare("SELECT " + noteSummaryColumns +
    ",json_extract(n.content,'$.source') AS source,json_extract(n.content,'$.databaseSourceId') AS databaseSourceId,json_extract(n.content,'$.expenseLedger') AS expenseLedger,json_extract(n.content,'$.expenseRedirect') AS expenseRedirect,json_extract(n.content,'$.cover') AS cover FROM notes n WHERE n.id=? AND n.updated_at=?");
  // Resolve the imported source and linked views to one native ledger. Keep
  // the original database and every row intact for relations, exports and API.
  const expenseHome = db.prepare(`SELECT id,
    json_extract(content,'$.expenseLedger.databaseId') AS databaseId,
    json_extract(content,'$.expenseLedger.categoryDatabaseId') AS categoryId
    FROM notes WHERE workspace_id=? AND trashed=0
    AND (json_extract(content,'$.expenseLedger.databaseId')=?
      OR json_extract(content,'$.expenseLedger.categoryDatabaseId')=?)
    ORDER BY CASE WHEN kind='document' THEN 0 ELSE 1 END,rowid LIMIT 1`);
  function expenseNavigation(note, details) {
    const owner = details.record?.databaseId;
    const sourceId = note.kind === "database" ? note.databaseSourceId || note.content?.databaseSourceId || note.id : owner;
    if (!sourceId) return {};
    const home = expenseHome.get(note.workspace_id, sourceId, sourceId);
    if (!home || home.id === note.id) return {};
    if (note.kind === "database") return { expenseHomeId: home.id };
    if (owner === home.databaseId) return { expenseReturnId: home.id, expenseEditTarget: details.record };
    if (owner === home.categoryId) {
      const content = note.content || JSON.parse(fullNote.get(note.id)?.content || "{}");
      const empty = block => block.type === "databaseView" ||
        block.type === "paragraph" && !(Array.isArray(block.content) ? block.content.some(part => part.type !== "text" || String(part.text || "").trim()) : String(block.content || "").trim()) && !(block.children || []).length;
      if (!content.markdown?.trim() && !content.html?.trim() && !Object.keys(content.files || {}).length && (content.blocks || []).every(empty) && !details.children?.length)
        return { expenseHomeId: home.id, expenseHomeCategory: note.id };
      return { expenseReturnId: home.id };
    }
    return {};
  }
  function requireNote(noteId) {
    if (!linkNoteExists.get(noteId)) throw Object.assign(new Error("筆記不存在"), { status: 404 });
  }
  async function getNoteForRead(noteId, { yjsState = false, known } = {}) {
    if (!linkNoteExists.get(noteId)) {
      const native = db.prepare("SELECT m.owner_id,m.item FROM note_nav_members m JOIN notes n ON n.id=m.owner_id WHERE m.role='row' AND (m.target=? OR m.item=?) AND n.trashed=0 AND json_extract(n.content,'$.expenseLedger') IS NOT NULL ORDER BY n.rowid LIMIT 1").get(noteId,noteId);
      if (native) {
        const database = getNote(native.owner_id), row = (database.content.rows || []).find(row => row.id === native.item);
        if (row && !navigation.trashedRows(database.id).has(row.id)) return {
          ...database, id: noteId, title: row.title || "未命名", content: undefined,
          expenseRedirect: { databaseId: database.id, rowId: row.id },
        };
      }
    }
    const pending = db
      .prepare("SELECT 1 FROM crdt_updates WHERE note_id=? LIMIT 1")
      .get(noteId);
    if (yjsState && typeof known === "string" && !pending) {
      const same = editorMetadata.get(noteId, known);
      if (same) {
        const metadata = unpack(same, false);
        const details = navigation.details(noteId, true);
        return { ...metadata, title: navigation.title(noteId, metadata.title), ...details, ...expenseNavigation(metadata, details), unchanged: true };
      }
    }
    let note = getNote(noteId, yjsState);
    if (note.expenseRedirect) return { ...note, ...navigation.details(noteId, true) };
    // BlockNote expands imported partial blocks and assigns any missing IDs once.
    const partial = note.kind === "document" && note.content.blocks?.some(needsBlockProjection);
    // Loading an older database migrates its row maps to the canonical shared IDs.
    const coldDatabase = yjsState && note.kind === "database" && !direct.has(noteId);
    if (coldDatabase && !pending) await getDoc(noteId);
    const needsProjection = pending || partial;
    let state = yjsState && !needsProjection ? stateForRead.get(noteId) : null;
    if (needsProjection || (yjsState && !state)) {
      const doc = await getDoc(noteId);
      await persistDocument(noteId, doc);
      note = getNote(noteId, yjsState);
      if (yjsState) state = stateForRead.get(noteId);
    }
    if (!yjsState && note.kind === "database" && !note.content.databaseSourceId) {
      const context = await getDatabaseContext(noteId);
      note = { ...note, content: { ...note.content, rows: computeDatabaseRows(
        note.content.properties || [], context.databases.find((item) => item.id === context.sourceId)?.rows || [],
        { ...context, databases: new Map(context.databases.map((value) => [value.id, value])) },
      ) } };
    }
    const details = navigation.details(noteId, true);
    return { ...note, title: navigation.title(noteId, note.title), ...details, ...expenseNavigation(note, details), ...(yjsState && { yjs_state: state.toString("base64") }) };
  }
  function getNote(noteId, forEditor = false) {
    const row = (forEditor ? editorNote : fullNote).get(noteId);
    if (!row) throw Object.assign(new Error("筆記不存在"), { status: 404 });
    return { ...unpack(row, !forEditor || row.kind === "document"), parentPageId: row.parent_page_id || null };
  }
  function getNotesForBackup() {
    return db.prepare("SELECT * FROM notes").all().map(row => unpack(row));
  }
  const databaseMetadata = db.prepare("SELECT id,kind,title,json_remove(content,'$.rows') AS content FROM notes WHERE id=?");
  const recordCovers = db.prepare("SELECT m.target AS id,json_extract(n.content,'$.cover') AS cover FROM note_nav_members m JOIN notes n ON n.id=m.target WHERE m.owner_id=? AND m.role='row' AND n.trashed=0 AND json_extract(n.content,'$.cover') IS NOT NULL");
  const recordAppearance = db.prepare("SELECT id,icon,json_extract(content,'$.cover') AS cover,json_extract(content,'$.coverPosition') AS coverPosition FROM notes WHERE trashed=0 AND id IN (SELECT value FROM json_each(?))");
  async function getDatabaseContext(noteId, { dependenciesOnly = false, covers = false } = {}) {
    const databases = new Map(), visited = new Set(), queue = [noteId];
    let currentUser, templates = [], defaultPageTemplate, expenseLedger, sourceId = noteId, sourceTitle, sourceEditTimes, trashedRowIds, trashedRecordIds, pageCovers, pageIcons, pageCoverPositions, pagePreviews;
    while (queue.length) {
      const databaseId = queue.shift();
      if (visited.has(databaseId)) continue;
      visited.add(databaseId);
      const read = () => {
        if (!dependenciesOnly || databaseId !== sourceId) return getNote(databaseId);
        const metadata = databaseMetadata.get(databaseId);
        if (!metadata) throw Object.assign(new Error("筆記不存在"), { status: 404 });
        return { ...metadata, content: parse(metadata.content, {}) };
      };
      let note = read();
      if (note.kind !== "database") continue;
      if (db.prepare("SELECT 1 FROM crdt_updates WHERE note_id=? LIMIT 1").get(databaseId)) {
        await persistDocument(databaseId, await getDoc(databaseId));
        note = read();
      }
      currentUser ||= note.content.currentUser;
      if (note.content.databaseSourceId) {
        if (databaseId === sourceId) sourceId = note.content.databaseSourceId;
        queue.push(note.content.databaseSourceId);
        continue;
      }
      const properties = note.content.properties || [];
      const times = note.content.source?.provider === "notion" && properties.some((p) => p.type === "last_edited_time")
        ? navigation.sourceEditTimes(databaseId) : undefined;
      const hidden = navigation.trashedRows(databaseId);
      const hiddenIds = hidden.size ? [...hidden.keys(), ...hidden.values()] : undefined;
      const rows = note.content.rows || [];
      const snapshot = {
        id: databaseId, title: note.title, properties,
        ...(note.content.expenseLedger && { expenseLedger: note.content.expenseLedger }),
        rows: withSourceEditTimes(properties, hidden.size ? rows.filter((row) => !hidden.has(row.id)) : rows, times),
        ...(hiddenIds && { trashedRecordIds: hiddenIds }),
      };
      if (databaseId === sourceId) {
        sourceTitle = note.title;
        sourceEditTimes = times;
        expenseLedger = note.content.expenseLedger;
        trashedRowIds = hidden.size ? [...hidden.keys()] : undefined;
        trashedRecordIds = hiddenIds;
        if (covers) {
          pageCovers = Object.fromEntries(recordCovers.all(sourceId).map(({ id, cover }) => [id, parse(cover, cover)]));
          pageIcons = {}; pageCoverPositions = {};
          const rowIds = rows.length ? rows.flatMap(row => [row.noteId || row.note_id || row.id]) : db.prepare("SELECT target FROM note_nav_members WHERE owner_id=? AND role='row'").pluck().all(sourceId);
          const previewViews = (note.content.views || []).some(view => ["page_content", "page_content_first"].includes(view.cover?.type));
          if (previewViews && rowIds.length <= 300) {
            pagePreviews = {};
            const previewRows = db.prepare("SELECT id,content,updated_at FROM notes WHERE trashed=0 AND id IN (SELECT value FROM json_each(?))").all(JSON.stringify(rowIds));
            for (const page of previewRows) pagePreviews[page.id] = databasePagePreview({ ...page, content: parse(page.content, {}) });
          }
          for (const page of recordAppearance.all(JSON.stringify(rowIds))) {
            pageIcons[page.id] = page.icon || "";
            if (page.cover != null) pageCovers[page.id] = parse(page.cover, page.cover);
            if (page.coverPosition != null) pageCoverPositions[page.id] = parse(page.coverPosition, { x: 50, y: 50 });
          }
        }
      }
      databases.set(databaseId, snapshot);
      if (databaseId === sourceId) {
        templates = note.content.viewSettings?.templates ?? note.content.templates ?? [];
        defaultPageTemplate = note.content.defaultPageTemplate;
      }
      for (const target of databaseDependencies(snapshot.properties)) {
        if (db.prepare("SELECT 1 FROM notes WHERE id=? AND trashed=0").get(target)) queue.push(target);
      }
    }
    if (dependenciesOnly) databases.delete(sourceId);
    return { sourceId, sourceTitle, expenseLedger, sourceEditTimes, trashedRowIds, trashedRecordIds, pageCovers, pageIcons, pageCoverPositions, pagePreviews, databases: [...databases.values()], currentUser, timeZone: currentUser?.timeZone || "Asia/Taipei", templates, defaultPageTemplate };
  }
  const primaryParentSql = "COALESCE(n.parent_page_id," +
    "(SELECT m.owner_id FROM note_nav_members m JOIN notes owner ON owner.id=m.owner_id WHERE m.target=n.id AND m.role='row' LIMIT 1)," +
    "(SELECT p.note_id FROM notion_nav_pages p JOIN notes owner ON owner.id=p.note_id " +
      "WHERE substr(n.notebook_id,1,14)='notion-folder-' AND p.source_id=CAST(substr(CAST(n.notebook_id AS BLOB),15) AS TEXT) AND p.note_id<>n.id LIMIT 1)," +
    "(SELECT p.id FROM notes p WHERE substr(n.notebook_id,1,12)='page-folder-' AND p.id=substr(n.notebook_id,13) AND p.id<>n.id))";
  const primaryPageParent = db.prepare("SELECT " + primaryParentSql + " FROM notes n WHERE n.id=?").pluck();
  const primaryPageChildren = db.prepare("SELECT n.id FROM notes n WHERE " + primaryParentSql + "=?");
  const primaryPageDescendants = db.prepare(
    "WITH RECURSIVE ownership AS (SELECT n.id," + primaryParentSql + " AS parent_id FROM notes n)," +
    "children(id) AS (SELECT id FROM ownership WHERE parent_id=? UNION SELECT o.id FROM ownership o JOIN children c ON o.parent_id=c.id) " +
    "SELECT n.id,n.notebook_id,n.trashed,n.trashed_by_parent FROM notes n JOIN children c ON n.id=c.id WHERE n.id<>?"
  );
  function validatePageParent(noteId, parentId) {
    if (!parentId) return null;
    let parent = fullNote.get(parentId);
    const linked = new Set();
    while (true) {
      if (!parent || parent.trashed) throw Object.assign(new Error("上層頁面不存在"), { status: 400, detail: { field: "parentPageId" } });
      if (linked.has(parent.id)) throw Object.assign(new Error("資料庫來源形成循環"), { status: 400, detail: { field: "parentPageId" } });
      linked.add(parent.id);
      const sourceId = parent.kind === "database" && parse(parent.content, {}).databaseSourceId;
      if (!sourceId) break;
      parent = fullNote.get(sourceId);
    }
    const visited = new Set([noteId]);
    let current = parent.id;
    while (current) {
      if (visited.has(current)) throw Object.assign(new Error("無法把頁面移到自己的子頁面"), { status: 400, detail: { field: "parentPageId" } });
      visited.add(current);
      current = primaryPageParent.get(current);
    }
    return parent;
  }
  function createNote(input = {}, { restoring = false } = {}) {
    if (!restoring) input = normalizeAppearancePatch(input);
    const parentId = Object.hasOwn(input,"parentPageId") ? input.parentPageId || null : input.parent_page_id ?? input.content?.parentPageId ?? null;
    const parent = validatePageParent(input.id, parentId);
    const kind = [
      "document",
      "markdown",
      "html",
      "canvas",
      "database",
    ].includes(input.kind)
      ? input.kind
      : "document";
    const content =
      input.content ||
      (kind === "document"
        ? { blocks: [{ id: id(), type: "paragraph", content: [] }] }
        : kind === "markdown"
          ? { markdown: "" }
          : kind === "canvas"
            ? { elements: [], files: {} }
            : kind === "database"
              ? {
                  properties: [
                    { id: "title", name: "名稱", type: "text" },
                    {
                      id: "status",
                      name: "狀態",
                      type: "select",
                      options: ["待整理", "進行中", "完成"],
                    },
                  ],
                  rows: [],
                }
              : {
                  files: {
                    "index.html":
                      '<!doctype html><html lang="zh-Hant"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="./style.css"></head><body><p></p><script type="module" src="./main.js"></script></body></html>',
                    "style.css":
                      "body { font: 17px/1.75 system-ui, sans-serif; max-width: 800px; margin: 0 auto; padding: 32px 24px; overflow-wrap: anywhere; } img, video, svg { max-width: 100%; } p { min-height: 1.75em; }",
                    "main.js": "",
                  },
                  entry: "index.html",
                });
    if (!restoring && kind === "document" && !(content.blocks || []).length) content.blocks = [{ id: id(), type: "paragraph", content: [] }];
    if (!restoring) Object.assign(content, appearanceContentPatch(input));
    const text = contentText(kind, content);
    const row = {
      id: input.id || id(),
      workspace_id: input.workspace_id || "personal",
      notebook_id: parent?.notebook_id || input.notebook_id || "inbox",
      parent_page_id: parent?.id || parentId,
      title: restoring ? input.title ?? "未命名筆記" : input.title || "未命名筆記",
      kind,
      content: JSON.stringify(content),
      tags: JSON.stringify(input.tags || []),
      favorite: input.favorite ? 1 : 0,
      trashed: 0,
      icon: input.icon || "",
      source_url: input.source_url || "",
      position: restoring ? input.position ?? Date.now() : input.position || Date.now(),
      excerpt: contentPreview(kind, content),
      search_text: text,
      created_at: now(),
      updated_at: now(),
    };
    if (!notebookExists.get(row.notebook_id))
      row.notebook_id = "inbox";
    insertNoteRow.run(row);
    navigation.update(row.id, kind, content);
    if (!restoring) insertNoteAlias.run(row.title, row.id);
    indexNote(row.id);
    if (!restoring) refreshLinks(row.id);
    const note = getNote(row.id);
    if (!restoring) {
      broadcast("note", { ...note, content: undefined, graphChanged: true, navigationChanged: true });
      if (note.tags.length) broadcast("tags", { added: [...new Set(note.tags)], removed: [] });
    }
    return note;
  }
  async function getDoc(noteId) {
    requireNote(noteId);
    if (!sync) throw new Error("同步尚未啟動");
    if (direct.has(noteId)) {
      const connection = direct.get(noteId);
      connection.lastUsed = Date.now();
      direct.delete(noteId);
      direct.set(noteId, connection);
      return connection.document;
    }
    if (opening.has(noteId)) return (await opening.get(noteId)).document;
    const pending = sync.openDirectConnection(noteId, { local: true });
    opening.set(noteId, pending);
    let connection;
    try {
      connection = await pending;
    } finally {
      opening.delete(noteId);
    }
    connection.lastUsed = Date.now();
    direct.set(noteId, connection);
    for (const [key, cached] of direct) {
      if (direct.size <= 32) break;
      if (
        key === noteId ||
        cached.document.connections.size ||
        Date.now() - cached.lastUsed < 30000 ||
        cached.document.saveMutex.isLocked()
      )
        continue;
      direct.delete(key);
      await cached.disconnect();
    }
    return connection.document;
  }
  function addVersion(noteId, label = "", force = false, doc) {
    const note = getNote(noteId),
      last = db
        .prepare(
          "SELECT created_at FROM versions WHERE note_id=? ORDER BY created_at DESC LIMIT 1",
        )
        .get(noteId);
    if (!force && last && Date.now() - Date.parse(last.created_at) < 60000)
      return null;
    const versionId = id(),
      state = doc
        ? Buffer.from(Y.encodeStateAsUpdate(doc))
        : db
            .prepare("SELECT state FROM crdt_documents WHERE note_id=?")
            .get(noteId)?.state || null;
    db.prepare(
      "INSERT INTO versions(id,note_id,title,content,state,created_at,label) VALUES (?,?,?,?,?,?,?)",
    ).run(
      versionId,
      noteId,
      note.title,
      JSON.stringify(note.content),
      state,
      now(),
      label,
    );
    return versionId;
  }
  function projectDocument(noteId, doc, note = getNote(noteId)) {
    if (note.kind === "document") {
      const fragment = doc.getXmlFragment("document");
      const blocks = fragment.length
        ? editor().yXmlFragmentToBlocks(fragment)
        : [];
      const conflicts = doc.getMap("documentConflicts");
      return { ...note.content, blocks,
        ...(conflicts.size || note.content.documentConflicts ? { documentConflicts: [...conflicts.values()] } : {}) };
    }
    if (note.kind === "markdown")
      return { ...note.content, markdown: doc.getText("markdown").toString() };
    if (note.kind === "canvas")
      return {
        ...note.content,
        elements: [...doc.getMap("canvasElements").values()],
        files: doc.getMap("canvasFiles").toJSON(),
        appState: doc.getMap("canvasMeta").toJSON(),
      };
    if (note.kind === "database")
      return {
        ...note.content,
        properties: doc.getArray("databaseProperties").toJSON(),
        rows: Object.values(doc.getMap("databaseRows").toJSON()),
        ...(doc.getArray("databaseViews").length || note.content.views
          ? { views: doc.getArray("databaseViews").length ? doc.getArray("databaseViews").toJSON() : note.content.views } : {}),
        ...(doc.getMap("databaseMeta").size || note.content.viewSettings
          ? { viewSettings: { ...note.content.viewSettings, ...doc.getMap("databaseMeta").toJSON() } } : {}),
      };
    const files = {};
    doc.getMap("htmlFiles").forEach((value, path) => {
      files[path] = value instanceof Y.Text ? value.toString() : value;
    });
    return {
      ...note.content,
      files,
      entry: doc.getMap("htmlMeta").get("entry") || "index.html",
    };
  }
  function writeContent(noteId, doc, content) {
    const note = getNote(noteId);
    if (note.kind === "document") {
      const fragment = doc.getXmlFragment("document");
      let blocks = content.blocks || [];
      const conflicts = doc.getMap("documentConflicts");
      if (conflicts.size && fragment.length) {
        blocks = structuredClone(blocks);
        const existing = editor().yXmlFragmentToBlocks(fragment);
        // Another source import must leave unresolved local paragraphs in the
        // actual document, so reading and exporting still includes the edits.
        for (const conflict of conflicts.values()) {
          const recovered = locateBlock(existing, conflict.recoveredId);
          if (!recovered || locateBlock(blocks, conflict.recoveredId)) continue;
          const parent = conflict.parentId && locateBlock(blocks, conflict.parentId);
          const siblings = parent ? (parent.children ||= []) : blocks;
          const next = siblings.findIndex(block => block.id === conflict.nextId);
          const previous = siblings.findIndex(block => block.id === conflict.previousId);
          siblings.splice(next >= 0 ? next : previous >= 0 ? previous + 1 : siblings.length, 0, recovered);
        }
      }
      writeDocumentBlocks(editor(), fragment, blocks);
      const aliases = normalizeDocumentBlockIds(doc, noteId, { ...note.content.blockIdAliases, ...content.blockIdAliases }, findBlockOwner);
      if (Object.keys(aliases).length) content.blockIdAliases = aliases;
    } else
      doc.transact(() => {
        if (note.kind === "markdown")
          setText(doc.getText("markdown"), content.markdown || "");
        else if (note.kind === "canvas") {
          const elements = doc.getMap("canvasElements"),
            incoming = new Map(
              (content.elements || []).map((el) => [el.id, el]),
            );
          for (const key of elements.keys())
            if (!incoming.has(key)) elements.delete(key);
          for (const [key, value] of incoming) elements.set(key, value);
          const files = doc.getMap("canvasFiles");
          for (const key of [...files.keys()])
            if (!(key in (content.files || {}))) files.delete(key);
          for (const [key, value] of Object.entries(content.files || {}))
            files.set(key, value);
          const meta = doc.getMap("canvasMeta");
          for (const key of [...meta.keys()])
            if (!(key in (content.appState || {}))) meta.delete(key);
          for (const [key, value] of Object.entries(content.appState || {}))
            meta.set(key, value);
        } else if (note.kind === "database") {
          const properties = doc.getArray("databaseProperties");
          properties.delete(0, properties.length);
          properties.insert(0, content.properties || []);
          if (Array.isArray(content.views)) {
            const views = doc.getArray("databaseViews");
            views.delete(0, views.length);
            views.insert(0, content.views);
          }
          if (content.viewSettings) {
            const meta = doc.getMap("databaseMeta");
            for (const [key, value] of Object.entries(content.viewSettings)) meta.set(key, value);
          }
          const rows = doc.getMap("databaseRows"),
            incoming = new Map(
              (content.rows || []).map((row) => [row.id || id(), row]),
            );
          for (const key of rows.keys())
            if (!incoming.has(key)) rows.delete(key);
          for (const [key, data] of incoming) {
            const value = { ...data, id: key };
            let row = rows.get(key);
            if (!(row instanceof Y.Map)) {
              rows.set(key, new Y.Map(Object.entries(value)));
              continue;
            }
            for (const field of [...row.keys()])
              if (!Object.hasOwn(value, field)) row.delete(field);
            for (const [field, cell] of Object.entries(value))
              if (row.get(field) !== cell) row.set(field, cell);
          }
        } else {
          const files = doc.getMap("htmlFiles");
          for (const path of [...files.keys()])
            if (!(path in (content.files || {}))) files.delete(path);
          for (const [path, value] of Object.entries(content.files || {})) {
            let text = files.get(path);
            if (!(text instanceof Y.Text)) {
              text = new Y.Text();
              files.set(path, text);
            }
            setText(text, String(value));
          }
          doc.getMap("htmlMeta").set("entry", content.entry || "index.html");
        }
      }, "api");
  }
  async function loadDocument(noteId, doc) {
    const row = db
      .prepare("SELECT state FROM crdt_documents WHERE note_id=?")
      .get(noteId);
    if (row) Y.applyUpdate(doc, new Uint8Array(row.state));
    const updates = db
      .prepare(
        "SELECT update_data FROM crdt_updates WHERE note_id=? ORDER BY id",
      )
      .all(noteId);
    for (const row of updates)
      Y.applyUpdate(doc, new Uint8Array(row.update_data));
    if (!row && !updates.length) {
      const note = getNote(noteId);
      await writeContent(noteId, doc, note.content);
      // Assign stable block IDs before exposing the document, without recording a user edit.
      if (note.kind === "document") await persistDocument(noteId, doc, { initializing: true });
      else saveDoc(noteId, doc);
    } else if (doc.share.has("databaseRows")) {
      const rows = doc.getMap("databaseRows");
      const legacy = [...rows].filter(([, value]) => !(value instanceof Y.Map));
      if (legacy.length) {
        doc.transact(() => {
          for (const [key, value] of legacy)
            rows.set(key, new Y.Map(Object.entries({ ...value, id: key })));
        });
        await persistDocument(noteId, doc);
      }
    }
    if ((row || updates.length) && getNote(noteId).kind === "document") persistDocument(noteId, doc, { initializing: true });
    return doc;
  }
  function saveUpdate(noteId, update) {
    db.prepare(
      "INSERT INTO crdt_updates(note_id,update_data) VALUES (?,?)",
    ).run(noteId, Buffer.from(update));
  }
  function saveDoc(noteId, doc) {
    db.transaction(() => {
      db.prepare(
        "INSERT INTO crdt_documents(note_id,state) VALUES (?,?) ON CONFLICT(note_id) DO UPDATE SET state=excluded.state",
      ).run(noteId, Buffer.from(Y.encodeStateAsUpdate(doc)));
      db.prepare("DELETE FROM crdt_updates WHERE note_id=?").run(noteId);
    })();
  }
  async function syncRowTitles(previous, next, newRows = false) {
    const originals = new Map((previous.rows || []).map((row) => [row.id, row]));
    for (const row of next.rows || []) {
      const sourceId = row.noteId || row.note_id;
      const title = String(row.title || "").trim();
      const old = originals.get(row.id);
      if (!title || !sourceId || old?.title === row.title) continue;
      if (old && (old.noteId || old.note_id) !== sourceId) continue;
      const source = db.prepare("SELECT title FROM notes WHERE id=?").get(sourceId);
      // A new row can be named before its first autosave.
      const namingNewRow = newRows && source?.title === "未命名";
      if (source && source.title !== title && (old || namingNewRow))
        await updateNote(sourceId, { title });
    }
  }
  async function syncDatabaseRelations(noteId, previous, content) {
    const before = new Map((previous.rows || []).map((row) => [row.id, row]));
    const after = new Map((content.rows || []).map((row) => [row.id, row]));
    const changed = new Map();
    const sub = content.viewSettings?.subItems, dependency = content.viewSettings?.dependencies;
    const structural = new Set([
      ...(sub ? [sub.parentPropertyId || "parent-item", sub.childrenPropertyId || "sub-items"] : []),
      ...(dependency ? [dependency.blockedByPropertyId || "blocked-by", dependency.blocksPropertyId || "blocks"] : []),
    ]);
    for (const property of content.properties || []) {
      const implicitSelf = !structural.has(property.id) && property.targetDatabaseId === noteId && !property.reciprocalPropertyId && !property.reciprocalPropertyUrl;
      if (property.type !== "relation" || !property.targetDatabaseId || !(implicitSelf || property.reciprocalPropertyId || property.reciprocalPropertyUrl)) continue;
      const previousProperty = (previous.properties || []).find(field => field.id === property.id);
      const newlySymmetric = implicitSelf && (!previousProperty || previousProperty.targetDatabaseId !== noteId || previousProperty.reciprocalPropertyId || previousProperty.reciprocalPropertyUrl);
      const relationChanges = [];
      const list = (value) => new Set(Array.isArray(value) ? value : value ? [value] : []);
      for (const rowId of new Set([...before.keys(), ...after.keys()])) {
        const old = before.get(rowId), next = after.get(rowId);
        const oldIds = list(newlySymmetric ? undefined : old?.[property.id]), newIds = list(next?.[property.id]);
        const deltas = [...oldIds].filter((key) => !newIds.has(key)).map((key) => [key, false])
          .concat([...newIds].filter((key) => !oldIds.has(key)).map((key) => [key, true]));
        if (deltas.length) relationChanges.push({ sourceKey: next?.noteId || next?.note_id || old?.noteId || old?.note_id || rowId, deltas });
      }
      if (!relationChanges.length || !linkNoteExists.get(property.targetDatabaseId)) continue;
      const target = getNote(property.targetDatabaseId);
      const peerProperty = (target.content.properties || []).find((p) =>
        implicitSelf ? p.id === property.id : p.id === property.reciprocalPropertyId || (property.reciprocalPropertyUrl && p.sourcePropertyUrl === property.reciprocalPropertyUrl));
      if (!peerProperty) continue;
      const targetRows = target.content.rows || [];
      let doc;
      for (const { sourceKey, deltas } of relationChanges) {
        for (const [key, add] of deltas) {
          const peer = targetRows.find((row) => row.id === key || row.noteId === key || row.note_id === key || row.legacyNoteId === key);
          if (!peer) continue;
          doc ||= await getDoc(target.id);
          const rows = doc.getMap("databaseRows"), stored = rows.get(peer.id);
          if (!stored) continue;
          const value = stored instanceof Y.Map ? stored.get(peerProperty.id) : stored[peerProperty.id];
          const selected = list(value);
          if (selected.has(sourceKey) === add) continue;
          if (add) { if (peerProperty.multiple === false) selected.clear(); selected.add(sourceKey); } else selected.delete(sourceKey);
          if (stored instanceof Y.Map) stored.set(peerProperty.id, [...selected]);
          else rows.set(peer.id, new Y.Map(Object.entries({ ...stored, [peerProperty.id]: [...selected] })));
          changed.set(target.id, doc);
        }
      }
    }
    for (const [targetId, doc] of changed) await persistDocument(targetId, doc);
  }
  async function syncPageLinkTitles(childId) {
    const owners = new Set(db.prepare(
      "SELECT id FROM notes WHERE kind='document' AND instr(content,'\"pageLink\"') AND instr(content,?)",
    ).pluck().all(JSON.stringify(childId)));
    // A link can be present in a live document before its next persisted projection.
    const currentKind = db.prepare("SELECT kind FROM notes WHERE id=?");
    for (const [id] of sync?.documents || []) if (currentKind.get(id)?.kind === "document") owners.add(id);
    for (const ownerId of owners) {
      const doc = sync ? await getDoc(ownerId) : await loadDocument(ownerId, new Y.Doc());
      const title = getNote(childId).title;
      let changed = false;
      const visit = node => {
        if (!(node instanceof Y.XmlElement) && !(node instanceof Y.XmlFragment)) return;
        if (node instanceof Y.XmlElement && node.nodeName === "pageLink" && node.getAttribute("noteId") === childId && node.getAttribute("label") !== title) {
          node.setAttribute("label", title); changed = true;
        }
        for (const child of node.toArray()) visit(child);
      };
      doc.transact(() => visit(doc.getXmlFragment("document")), "page-title");
      if (changed) await persistDocument(ownerId, doc);
      if (!sync) doc.destroy();
    }
  }

  async function syncParentRowTitles(childId, title) {
    const parents = db.prepare(
      "SELECT DISTINCT n.id FROM notes n,json_each(n.content,'$.rows') r WHERE n.kind='database' AND n.trashed=0 AND (json_extract(r.value,'$.noteId')=? OR json_extract(r.value,'$.note_id')=?) AND COALESCE(json_extract(r.value,'$.title'),'')<>?",
    ).all(childId, childId, title);
    for (const parent of parents) {
      if (!sync) {
        const content = getNote(parent.id).content;
        await updateNote(parent.id, { content: { rows: content.rows.map((row) => (row.noteId || row.note_id) === childId ? { ...row, title } : row) } });
        continue;
      }
      const doc = await getDoc(parent.id), rows = doc.getMap("databaseRows");
      let changed = false;
      doc.transact(() => {
        for (const [rowId, stored] of rows) {
          const row = stored instanceof Y.Map ? stored.toJSON() : stored;
          if ((row.noteId || row.note_id) !== childId || row.title === title) continue;
          if (stored instanceof Y.Map) stored.set("title", title);
          else rows.set(rowId, new Y.Map(Object.entries({ ...row, title })));
          changed = true;
        }
      });
      if (changed) await persistDocument(parent.id, doc);
    }
  }
  let databaseAutomationRunner;
  function persistDocument(noteId, doc, { initializing = false, automation = false } = {}) {
    const note = getNote(noteId);
    if(note.kind === "database") assignDatabaseUniqueIds(doc);
    const aliases = note.kind === "document" ? normalizeDocumentBlockIds(doc, noteId, note.content.blockIdAliases, findBlockOwner) : {};
    const projectedNote = Object.keys(aliases).length ? { ...note, content: { ...note.content, blockIdAliases: aliases } } : note;
    const content = projectDocument(noteId, doc, projectedNote),
      value = JSON.stringify(content);
    if (JSON.stringify(note.content) === value) {
      saveDoc(noteId, doc);
      return;
    }
    const text = contentText(note.kind, content),
      excerpt = contentPreview(note.kind, content),
      updated = initializing ? note.updated_at : now();
    // The row and its Yjs snapshot must describe the same edit when the log is cleared.
    const indexedExcerpt = db.transaction(() => {
      if (!initializing) addVersion(noteId, "自動儲存");
      db.prepare(
        "UPDATE notes SET content=?,search_text=?,excerpt=?,updated_at=? WHERE id=?",
      ).run(value, text, excerpt, updated, noteId);
      navigation.update(noteId, note.kind, content, note.content);
      const indexed = indexNote(noteId);
      refreshLinks(noteId, note.content);
      saveDoc(noteId, doc);
      return indexed;
    })();
    broadcast("note", {
      ...note,
      content: undefined,
      excerpt: indexedExcerpt,
      updated_at: updated,
    });
    if (note.kind === "database") return (async () => {
      await syncRowTitles(note.content, content, true);
      await syncDatabaseRelations(noteId, note.content, content);
      if (!initializing && !automation) await databaseAutomationRunner?.(noteId, note.content, content);
    })();
  }
  const pageFolder = db.prepare("SELECT b.id FROM notion_nav_pages p JOIN notebooks b ON b.id='notion-folder-' || p.source_id WHERE p.note_id=? UNION ALL SELECT id FROM notebooks WHERE id='page-folder-' || ? LIMIT 1").pluck();
  const backingNotebook = noteId => pageFolder.get(noteId, noteId);
  function ensurePageFolder(noteId) {
    const note = getNote(noteId);
    if (!note || note.trashed) throw Object.assign(new Error("頁面不存在"), {status:404});
    if (backingNotebook(noteId)) return backingNotebook(noteId);
    return createNotebook({id:"page-folder-"+noteId, name:note.title, icon:note.icon,
      workspace_id:note.workspace_id, parent_id:note.notebook_id}).id;
  }
  async function movePageToRoot(noteId) {
    if (navigation.details(noteId).notionRole !== "page")
      throw Object.assign(new Error("資料表記錄及內嵌頁面請在原資料表或頁面內管理"), {status:400});
    const notebookId = ensurePageFolder(noteId);
    return updateNote(noteId, {notebook_id:notebookId, parentPageId:null}, {rootPageFolder:notebookId});
  }
  function validateNoteMove(noteId, destination) {
    if (!notebookExists.get(destination))
      throw Object.assign(new Error("筆記本不存在"), { status: 400, detail: { field: "notebook_id" } });
    const folder = backingNotebook(noteId);
    if (folder) validateNotebookParent(folder, destination, "notebook_id");
    return folder;
  }
  async function syncPagePlacement(note, previousParent) {
    const visit = (blocks, remove = false) => (blocks || []).flatMap(block => block.type === "pageLink" && block.props?.noteId === note.id
      ? remove ? [] : [block]
      : [{ ...block, ...(block.children?.length ? { children: visit(block.children, remove) } : {}) }]);
    async function destination(parentId) {
      if (!parentId) return null;
      const parent = await getNoteForRead(parentId);
      if (parent.kind !== "database") return parent;
      const context = await getDatabaseContext(parent.id);
      return getNote(context.sourceId);
    }
    async function placeInDocument(parentId, remove) {
      const doc = sync ? await getDoc(parentId) : null;
      const current = getNote(parentId);
      const blocks = doc ? projectDocument(parentId, doc, current).blocks || [] : current.content.blocks || [];
      const contains = items => (items || []).some(block => ((block.type === "pageLink" || (!remove && block.type === "databaseView")) && block.props?.noteId === note.id) || contains(block.children));
      if (remove ? !contains(blocks) : contains(blocks)) return;
      const next = remove ? visit(blocks, true) : [...blocks,
        { id: id(), type: "pageLink", props: { noteId: note.id, label: note.title }, children: [] }];
      if (doc) {
        writeDocumentBlocks(editor(), doc.getXmlFragment("document"), next);
        await persistDocument(parentId, doc);
      } else await updateNote(parentId, { content: { blocks: next } });
    }
    const previous = await destination(previousParent);
    const parent = await destination(note.parentPageId);
    const sameDatabase = parent?.kind === "database" && previous?.kind === "database" && parent.id === previous.id;
    let carried = note.content?.pageProperties || null;
    let sourceRow;

    if (previous?.kind === "database" && !sameDatabase) {
      sourceRow = (previous.content.rows || []).find(row => (row.noteId || row.note_id || row.id) === note.id);
      if (sourceRow) {
        const context = await getDatabaseContext(previous.id);
        const computedRow = computeDatabaseRows(previous.content.properties || [], [sourceRow],
          { ...context, databases: new Map(context.databases.map(item => [item.id, item])) })[0];
        carried = { sourceId: previous.id, sourceTitle: previous.title,
          properties: previous.content.properties || [], row: { ...sourceRow, ...computedRow },
          pageLayout: previous.content.viewSettings?.pageLayout || {} };
        await updateNote(note.id, { content: { pageProperties: carried } });
      }
    }
    if (parent?.kind === "database" && !sameDatabase) {
      const targetDoc = sync ? await getDoc(parent.id) : null;
      const liveContent = targetDoc ? projectDocument(parent.id, targetDoc, parent) : getNote(parent.id).content;
      const rows = liveContent.rows || [];
      const existing = rows.find(row => (row.noteId || row.note_id || row.id) === note.id);
      if (!existing) {
        const properties = [...(liveContent.properties || [])];
        const row = { id: carried?.row?.id && !rows.some(item => item.id === carried.row.id) ? carried.row.id : id(),
          noteId: note.id, title: note.title };
        for (const property of carried?.properties || []) {
          if (property.id === "title" || property.type === "title") continue;
          let target = properties.find(item => item.id === property.id && item.type === property.type) ||
            properties.find(item => item.name === property.name && item.type === property.type);
          if (!target) {
            const { reciprocalPropertyId, reciprocalPropertyUrl, reciprocalPropertyName, ...copy } = property;
            target = { ...copy, id: properties.some(item => item.id === property.id) ? id() : property.id,
              ...(property.type === "relation" ? { twoWay: false } : {}) };
            properties.push(target);
          }
          if (property.type !== "unique_id" && Object.hasOwn(carried.row, property.id)) row[target.id] = carried.row[property.id];
        }
        const instant = now();
        for (const property of properties) {
          if (property.type === "last_edited_time" || property.type === "created_time" && !row[property.id]) row[property.id] = instant;
          if ((property.type === "last_edited_by" || property.type === "created_by" && !row[property.id]) && parent.content.currentUser)
            row[property.id] = parent.content.currentUser;
        }
        if (targetDoc) {
          targetDoc.transact(() => {
            const fields = targetDoc.getArray("databaseProperties");
            const additions = properties.slice(liveContent.properties?.length || 0);
            if (additions.length) fields.push(additions);
            targetDoc.getMap("databaseRows").set(row.id, new Y.Map(Object.entries(row)));
          });
          await persistDocument(parent.id, targetDoc);
        } else await updateNote(parent.id, { content: { properties, rows: [...rows, row] } });
      }
    }
    if (previous?.kind === "document") {
      await placeInDocument(previous.id, true);
    } else if (previous?.kind === "database" && sourceRow && !sameDatabase) {
      if (sync) {
        const sourceDoc = await getDoc(previous.id), rows = sourceDoc.getMap("databaseRows");
        sourceDoc.transact(() => {
          for (const [key, stored] of rows) {
            const row = stored instanceof Y.Map ? stored.toJSON() : stored;
            if ((row.noteId || row.note_id || row.id) === note.id) rows.delete(key);
          }
        });
        await persistDocument(previous.id, sourceDoc);
      } else {
        const current = getNote(previous.id);
        await updateNote(previous.id, { content: { rows: (current.content.rows || []).filter(row =>
          (row.noteId || row.note_id || row.id) !== note.id) } });
      }
    }
    if (parent?.kind === "document") await placeInDocument(parent.id, false);
    if (parent?.kind === "database") {
      if (getNote(note.id).content.pageProperties) await updateNote(note.id, { content: { pageProperties: null } });
      // Linked database views place the page in their shared source.
      if (note.parentPageId !== parent.id) await updateNote(note.id, { parentPageId: parent.id });
    }
    Object.assign(note, getNote(note.id), navigation.details(note.id, true));
  }

  async function updateNote(noteId, patch = {}, { beforeWrite, rootPageFolder } = {}) {
    patch = normalizeAppearancePatch(patch);
    if ("parent_page_id" in patch && !("parentPageId" in patch)) patch.parentPageId = patch.parent_page_id;
    if ("parentPageId" in patch) {
      const parent = validatePageParent(noteId, patch.parentPageId);
      if (parent) { patch.parentPageId = parent.id; patch.notebook_id = parent.notebook_id; }
    }
    if (!rootPageFolder && !patch.parentPageId && patch.notebook_id?.startsWith("page-folder-")) {
      const parent = validatePageParent(noteId, patch.notebook_id.slice(12));
      patch.parentPageId = parent.id;
      patch.notebook_id = parent.notebook_id;
    }
    if (patch.content && !patch.projection) {
      if ("notebook_id" in patch) validateNoteMove(noteId, patch.notebook_id);
      if (sync) {
        const doc = await getDoc(noteId);
        if (beforeWrite) {
          const current = getNote(noteId);
          beforeWrite({ ...current, content: projectDocument(noteId, doc, current) });
        }
        addVersion(noteId, "編輯前");
        const current = getNote(noteId), content = { ...current.content, ...patch.content };
        await writeContent(noteId, doc, content);
        if (current.kind === "document")
          patch = { ...patch, content: projectDocument(noteId, doc, { ...current, content }) };
        saveDoc(noteId, doc);
      } else {
        beforeWrite?.(getNote(noteId));
        addVersion(noteId, "編輯前");
      }
    }
    // Other clients can save metadata while the shared document is loading.
    if (patch.trashed === false && deleting.has(noteId))
      throw Object.assign(new Error("這篇筆記正在永久刪除。"), { status: 409 });
    const previous = getNote(noteId);
    const previousRecord = "parentPageId" in patch ? navigation.details(noteId, true).record : null;
    const folder = rootPageFolder || ("notebook_id" in patch && patch.notebook_id !== previous.notebook_id
      ? validateNoteMove(noteId, patch.notebook_id) : null);
    const folderSubtree = folder && new Set(db.prepare("WITH RECURSIVE subtree(id) AS (SELECT ? UNION SELECT b.id FROM notebooks b JOIN subtree s ON b.parent_id=s.id) SELECT id FROM subtree").pluck().all(folder));
    if (patch.title && patch.title !== previous.title) {
      db.prepare(
        "INSERT OR IGNORE INTO note_aliases(title,note_id) VALUES (?,?)",
      ).run(previous.title, noteId);
      db.prepare(
        "INSERT OR IGNORE INTO note_aliases(title,note_id) VALUES (?,?)",
      ).run(patch.title, noteId);
    }
    const allowed = [
      "title",
      "notebook_id",
      "tags",
      "favorite",
      "trashed",
      "icon",
      "source_url",
      "position",
    ];
    const next = { ...previous };
    if ("parentPageId" in patch) next.parent_page_id = patch.parentPageId || null;
    else if ("notebook_id" in patch) next.parent_page_id = null;
    for (const key of allowed) if (key in patch) next[key] = patch[key];
    if (patch.content)
      next.content = { ...previous.content, ...patch.content };
    if (["cover","coverPosition","fontStyle","smallText","pageFullWidth"].some(key=>key in patch))
      next.content = { ...next.content, ...appearanceContentPatch(patch) };
    const text = contentText(next.kind, next.content),
      updated = now();
    const writeNote = () => db.prepare(
      "UPDATE notes SET title=?,notebook_id=?,parent_page_id=?,content=?,tags=?,favorite=?,trashed=?,icon=?,source_url=?,position=?,search_text=?,excerpt=?,updated_at=? WHERE id=?",
    ).run(
      next.title,
      next.notebook_id,
      next.parent_page_id || null,
      JSON.stringify(next.content),
      JSON.stringify(next.tags),
      next.favorite ? 1 : 0,
      next.trashed ? 1 : 0,
      next.icon || "",
      next.source_url || "",
      next.position || 0,
      text,
      contentPreview(next.kind, next.content),
      updated,
      noteId,
    );
    let recordVisibilityChanged = [];
    const changedChildren = [];
    const trashOrigin = db.prepare("SELECT trashed_by_parent FROM notes WHERE id=?").get(noteId)?.trashed_by_parent;
    db.transaction(() => {
      writeNote();
      if (previous.trashed && patch.trashed === false) {
        let parentId = primaryPageParent.get(noteId);
        while (parentId) {
          const parent = db.prepare("SELECT id,parent_page_id,trashed FROM notes WHERE id=?").get(parentId);
          if (!parent) break;
          if (parent.trashed) {
            db.prepare("UPDATE notes SET trashed=0,trashed_by_parent=NULL,updated_at=? WHERE id=?").run(updated,parent.id);
            indexNote(parent.id); changedChildren.push(parent.id);
          }
          parentId = primaryPageParent.get(parent.id);
        }
      }
      if ("trashed" in patch) db.prepare("UPDATE notes SET trashed_by_parent=NULL WHERE id=?").run(noteId);
      if (previous.notebook_id !== next.notebook_id || Boolean(previous.trashed) !== Boolean(next.trashed)) {
        const descendants = primaryPageDescendants.all(noteId, noteId);
        for (const child of descendants) {
          if (previous.notebook_id !== next.notebook_id && !folderSubtree?.has(child.notebook_id)) db.prepare("UPDATE notes SET notebook_id=?,updated_at=? WHERE id=?").run(next.notebook_id,updated,child.id);
          if (next.trashed && !child.trashed) db.prepare("UPDATE notes SET trashed=1,trashed_by_parent=?,updated_at=? WHERE id=?").run(noteId,updated,child.id);
          else if (!next.trashed && (child.trashed_by_parent===noteId || (patch.trashed === false && trashOrigin && child.trashed_by_parent===trashOrigin))) db.prepare("UPDATE notes SET trashed=0,trashed_by_parent=NULL,updated_at=? WHERE id=?").run(updated,child.id);
          indexNote(child.id);changedChildren.push(child.id);
        }
      }
      if (folder) db.prepare("UPDATE notebooks SET parent_id=? WHERE id=?").run(rootPageFolder ? null : next.notebook_id, folder);
      if (patch.content) navigation.update(noteId, next.kind, next.content, previous.content);
      indexNote(noteId);
      if (Boolean(previous.trashed) !== Boolean(next.trashed)) {
        recordVisibilityChanged = navigation.recordDatabases(noteId);
        for (const owner of recordVisibilityChanged) indexNote(owner, true);
      }
    })();
    refreshLinks(noteId, patch.content ? previous.content : undefined);
    const note = { ...getNote(noteId), title: navigation.title(noteId, next.title), ...navigation.details(noteId, true) };
    const navigationChanged = folder || ["title", "icon", "notebook_id", "parent_page_id", "position", "trashed"].some(key => previous[key] !== next[key]);
    const graphChanged = ["title", "notebook_id", "kind", "source_url", "trashed"].some((key) => previous[key] !== next[key]) ||
      JSON.stringify(previous.tags) !== JSON.stringify(next.tags);
    broadcast("note", { ...note, content: undefined, ...(graphChanged && { graphChanged: true }), ...(navigationChanged && { navigationChanged: true }),
      ...(recordVisibilityChanged.length && { recordVisibilityChanged }) });
    for (const owner of recordVisibilityChanged) broadcast("note", { ...getNote(owner, true), content: undefined });
    for (const child of changedChildren) {refreshLinks(child);broadcast("note",{...getNote(child,true),content:undefined,navigationChanged:true});}
    if (patch.tags || Boolean(previous.trashed) !== Boolean(note.trashed)) {
      const before = new Set(previous.trashed ? [] : previous.tags);
      const after = new Set(note.trashed ? [] : note.tags);
      const added = [...after].filter((tag) => !before.has(tag));
      const removed = [...before].filter((tag) => !after.has(tag));
      if (added.length || removed.length) broadcast("tags", { added, removed });
    }
    if (patch.content && note.kind === "database") {
      await syncRowTitles(previous.content, note.content);
      await syncDatabaseRelations(noteId, previous.content, note.content);
      await databaseAutomationRunner?.(noteId, previous.content, note.content);
    }
    if (patch.title && patch.title !== previous.title) {
      await syncParentRowTitles(noteId, patch.title);
      await syncPageLinkTitles(noteId);
    }
    if ((previous.parentPageId || null) !== (note.parentPageId || null) || ("parentPageId" in patch && previousRecord))
      await syncPagePlacement(note, previous.parentPageId || previousRecord?.databaseId);
    return note;
  }
  function validateLink(relation, restoring = false) {
    if (typeof relation.source !== "string" || !relation.source ||
        typeof relation.target !== "string" || !relation.target)
      throw Object.assign(new Error("請選擇來源與目標筆記"), { status: 400 });
    if (!restoring && relation.source === relation.target)
      throw Object.assign(new Error("請連接兩篇不同的筆記"), { status: 400 });
    const available = restoring ? anyLinkNote : activeLinkNote;
    if (!available.get(relation.source) || !available.get(relation.target))
      throw Object.assign(new Error("筆記不存在或已移至垃圾桶"), { status: 404 });
    for (const name of ["type", "source_block", "target_block", "label"])
      if (typeof relation[name] !== "string")
        throw Object.assign(new Error("關係欄位必須是文字"), { status: 400 });
    relation.type = relation.type.trim() || "related";
  }
  function createLink(input, { restoring = false } = {}) {
    const relation = {
      id: input.id || id(),
      source: input.source || input.source_id,
      target: input.target || input.target_id,
      type: input.type || "related",
      source_block: input.source_block || "",
      target_block: input.target_block || "",
      label: input.label || "",
      origin: input.origin || "manual",
      evidence: input.evidence ? (typeof input.evidence === "string" ? input.evidence : JSON.stringify(input.evidence)) : "",
      created_at: now(),
    };
    validateLink(relation, restoring);
    const sameId = db.prepare("SELECT * FROM relations WHERE id=?").get(relation.id);
    if (sameId && ["source", "target", "type", "source_block", "target_block"].some(key => sameId[key] !== relation[key]))
      throw Object.assign(new Error("這條關係已經變更，請重新選擇"), { status: 409 });
    const saved = sameId || existingRelation.get(
      relation.source, relation.target, relation.type, relation.source_block, relation.target_block,
    );
    if (saved) return saved;
    insertRelation.run(relation);
    if (!restoring) broadcast("graph", { id: relation.id, source: relation.source, target: relation.target });
    return db.prepare("SELECT * FROM relations WHERE id=?").get(relation.id);
  }
  function updateLink(relationId, patch = {}) {
    const previous = db.prepare("SELECT * FROM relations WHERE id=?").get(relationId);
    if (!previous) throw Object.assign(new Error("關係不存在"), { status: 404 });
    const next = { ...previous };
    for (const key of ["source", "target", "type", "source_block", "target_block", "label"])
      if (Object.hasOwn(patch, key)) next[key] = patch[key];
    validateLink(next);
    const duplicate = existingRelation.get(next.source, next.target, next.type, next.source_block, next.target_block);
    if (duplicate && duplicate.id !== relationId)
      throw Object.assign(new Error("這兩篇筆記已經有相同的關係"), { status: 409 });
    db.prepare("UPDATE relations SET source=@source,target=@target,type=@type,source_block=@source_block,target_block=@target_block,label=@label WHERE id=@id").run(next);
    broadcast("graph", { id: relationId, source: next.source, target: next.target,
      previousSource: previous.source, previousTarget: previous.target });
    return next;
  }
  function findBlockOwner(blockId, exclude = "") {
    if (!blockId) return null;
    let found = null;
    // A reference can contain the exact same string as the owning block.
    for (const row of possibleBlockOwners.iterate(exclude, JSON.stringify(blockId))) {
      const block = locateBlock(parse(row.content, {}).blocks, blockId);
      if (!block) continue;
      if (found) return null;
      found = { noteId: row.id, title: row.title, block };
    }
    return found;
  }
  function resolveBlockReference(noteId, blockId) {
    if (!blockId) return null;
    const hinted = noteId && referenceNote.get(noteId);
    const content = hinted?.kind === "document" ? parse(hinted.content, {}) : {};
    const own = locateBlock(content.blocks, blockId);
    if (own) return { noteId, blockId, title: hinted.title, block: own };
    const migrated = content.blockIdAliases?.[blockId] || (noteId && !blockId.startsWith("legacy:") ? legacyBlockId(noteId, blockId) : null);
    for (const candidate of [migrated, blockId].filter(Boolean)) {
      // Legacy URLs carry the original owner, so this still finds a block after it moves.
      const found = findBlockOwner(candidate);
      if (found) return { ...found, blockId: candidate };
    }
    return null;
  }
  function currentBlockReference(noteId, blockId) {
    return resolveBlockReference(noteId, blockId) || { noteId, blockId: blockId || "" };
  }
  function htmlAttribute(element, name) {
    return element.getAttribute(name) ?? [...element.attributes].find((attribute) => attribute.name.toLowerCase() === name)?.value;
  }
  function indexHtmlLinks(noteId, pages, origin, recordLink = createLink) {
    for (const html of Array.isArray(pages) ? pages : [pages]) {
      if (typeof html !== "string" || !/note=|data-kanso-note/.test(html)) continue;
      const { document } = parseHTML("<html><body>" + html + "</body></html>");
      for (const anchor of document.querySelectorAll("a")) {
        if (anchor.closest("pre,code,template")) continue;
        try {
          const url = localNoteUrl(htmlAttribute(anchor, "href") || "/", localNoteOrigins);
          const targetBlock = url?.searchParams.get("block") || "";
          const target = currentBlockReference(htmlAttribute(anchor, "data-kanso-note") || url?.searchParams.get("note"), targetBlock);
          if (target.noteId && target.noteId !== noteId) recordLink({
            source: noteId, target: target.noteId, type: "references",
            target_block: target.blockId, origin,
          });
        } catch {}
      }
    }
  }
  function refreshHtmlLinks(noteId, pages) {
    const removed = db.transaction(() => {
      const result = db.prepare("DELETE FROM relations WHERE source=? AND origin='course'").run(noteId);
      indexHtmlLinks(noteId, pages, "course");
      return result.changes;
    })();
    if (removed) broadcast("graph", { source: noteId });
  }
  function refreshLinks(noteId, previousContent) {
    const row = referenceNote.get(noteId);
    if (!row || !activeLinkNote.get(noteId)) return;
    const staleLinks = new Set(wikiLinks.all(noteId).map(link => link.id));
    function referenceLink(input) {
      const relation = createLink(input);
      staleLinks.delete(relation.id);
    }
    const content = parse(row.content, {});
    function referenceText(text, sourceBlock = "") {
      if (!text) return;
      for (const match of text.matchAll(/\[\[([^\]]+)\]\]/g)) {
        const [name, block = ""] = match[1].split("|", 1)[0].split("#");
        const value = name.trim();
        const target = currentBlockReference(referenceTarget.get(value, value, value)?.id, block.trim());
        if (target.noteId && target.noteId !== noteId) referenceLink({
          source: noteId, target: target.noteId, source_block: sourceBlock, target_block: target.blockId, type: "references", origin: "wiki",
        });
      }
      for (const match of text.matchAll(/\(\(([^)\n]+)\)\)/g)) {
        const blockId = match[1].trim();
        const target = findBlockOwner(blockId, noteId);
        if (target) referenceLink({
          source: noteId, target: target.noteId, source_block: sourceBlock, target_block: blockId, type: "references", origin: "wiki",
        });
      }
    }
    if (row.kind === "markdown" && /\[\[|\(\(/.test(content.markdown || "")) {
      excerptMarkdown.walkTokens(excerptMarkdown.lexer(content.markdown), (token) => {
        if (token.type === "text" && !token.tokens) referenceText(token.text);
      });
    } else if (row.kind !== "markdown" && row.kind !== "document") {
      referenceText(contentText(row.kind, content));
    }
    const inline = (value, blockId) => {
      for (const item of Array.isArray(value) ? value : []) {
        if (item.type === "noteMention" && item.props?.noteId) {
          const target = currentBlockReference(item.props.noteId, item.props.blockId);
          if (target.noteId !== noteId) {
            try {referenceLink({source:noteId,target:target.noteId,type:"references",source_block:blockId||"",target_block:target.blockId,origin:"wiki"});} catch {}
          }
        }
        if (item.type === "link" && item.href) {
          try {
            const u = localNoteUrl(item.href, localNoteOrigins),
              target = currentBlockReference(u?.searchParams.get("note"), u?.searchParams.get("block"));
            if (target.noteId && target.noteId !== noteId)
              referenceLink({
                source: noteId,
                target: target.noteId,
                type: "references",
                source_block: blockId || "",
                target_block: target.blockId,
                origin: "wiki",
              });
          } catch {}
        }
        if (item.content) inline(item.content, blockId);
      }
    };
    const visit = (blocks) => {
      for (const block of blocks || []) {
        inline(block.content, block.id);
        if (block.type !== "codeBlock") {
          const text = typeof block.content === "string" ? block.content : Array.isArray(block.content)
            ? block.content.filter((part) => part?.type === "text" && !part.styles?.code).map((part) => part.text).join("")
            : "";
          referenceText(text, block.id);
        }
        if (["blockReference", "databaseView", "pageLink"].includes(block.type) && block.props?.noteId) {
          try {
            const target = currentBlockReference(block.props.noteId, block.props.blockId);
            referenceLink({
              source: noteId,
              target: target.noteId,
              type: "references",
              source_block: block.id,
              target_block: target.blockId,
              origin: "wiki",
            });
          } catch {}
        }
        if (block.children) visit(block.children);
      }
    };
    visit(content.blocks);
    for (const property of (content.properties || []).filter((p) => p.type === "relation"))
      for (const row of content.rows || [])
        for (const target of Array.isArray(row[property.id]) ? row[property.id] : row[property.id] ? [row[property.id]] : [])
          inline([{ type: "link", href: "/?note=" + encodeURIComponent(target) }]);
    if (row.kind === "html" && content.source?.provider !== "coursehub") {
      indexHtmlLinks(noteId, Object.entries(content.files || {})
        .filter(([path, value]) => /\.x?html?$/i.test(path) && typeof value === "string")
        .map(([, value]) => value), "wiki", referenceLink);
    }
    if (content.markdown?.includes("note=")) {
      const tokens = excerptMarkdown.lexer(content.markdown);
      excerptMarkdown.walkTokens(tokens, (token) => {
        if (token.type === "link") inline([token]);
        if (token.type === "html") {
          const { document } = parseHTML("<html><body>" + token.text + "</body></html>");
          for (const anchor of document.querySelectorAll("a"))
            if (!anchor.closest("pre,code")) inline([{ type: "link", href: htmlAttribute(anchor, "href") }]);
        }
      });
    }
    for (const relationId of staleLinks) removeWikiLink.run(relationId);
    // Course URL references are projected from content rather than stored in relations.
    if (staleLinks.size || previousContent && contentReferencesChanged(row.kind, previousContent, content))
      broadcast("graph", { source: noteId });
  }
  function getBacklinks(noteId, options = {}) {
    const note = getNote(noteId);
    const linked = db
      .prepare(
        "SELECT r.*,n.title,n.excerpt FROM relations r JOIN notes n ON n.id=r.source WHERE r.target=? AND n.trashed=0",
      )
      .all(noteId);
    const mentions = findUnlinkedMentions(db, note, options);
    const unlinked = mentions.items;
    const seen = new Set([noteId, ...linked.map((r) => r.source)]);
    const related = [];
    const pushRelated = (row, reason) => {
      if (!row || seen.has(row.id) || related.length >= 15) return;
      seen.add(row.id);
      related.push({
        id: row.id,
        title: navigation.title(row.id, row.title),
        excerpt: navigation.excerpt(row.id, row.kind, row.excerpt),
        kind: row.kind,
        reason,
      });
    };
    const outgoing = db
      .prepare(
        "SELECT DISTINCT n.id,n.title,n.excerpt,n.kind,r.type,r.label FROM relations r JOIN notes n ON n.id=r.target WHERE r.source=? AND n.trashed=0 LIMIT 12",
      )
      .all(noteId);
    for (const row of outgoing) pushRelated(row, row.label || "外連筆記");
    if (Array.isArray(note.tags) && note.tags.length && related.length < 15) {
      const sharedTagRows = db
        .prepare(
          "SELECT DISTINCT n.id,n.title,n.excerpt,n.kind,j.value AS matched_tag FROM notes n, json_each(n.tags) j " +
            "WHERE n.id<>? AND n.trashed=0 AND j.value IN (SELECT value FROM json_each(?)) ORDER BY n.updated_at DESC LIMIT 15",
        )
        .all(noteId, JSON.stringify(note.tags));
      for (const row of sharedTagRows)
        pushRelated(row, "共同標籤 #" + row.matched_tag);
    }
    if (related.length < 15) {
      const twoHop = db
        .prepare(
          "WITH hop1(id) AS (" +
            "SELECT target FROM relations WHERE source=? " +
            "UNION SELECT source FROM relations WHERE target=?" +
            ") " +
            "SELECT DISTINCT n.id,n.title,n.excerpt,n.kind FROM relations r " +
            "JOIN notes n ON (n.id=r.target OR n.id=r.source) " +
            "WHERE (r.source IN (SELECT id FROM hop1) OR r.target IN (SELECT id FROM hop1)) " +
            "AND n.id<>? AND n.trashed=0 ORDER BY n.updated_at DESC LIMIT 15",
        )
        .all(noteId, noteId, noteId);
      for (const row of twoHop) pushRelated(row, "關聯延伸");
    }
    return { linked, unlinked, related, unlinkedTotal: mentions.total, unlinkedHasMore: mentions.hasMore, unlinkedOffset: mentions.offset };
  }
  function canvasGraph(query) {
    const limit = Math.max(1, Math.min(30, Math.floor(Number(query.limit)) || 30));
    const exclude = String(query.exclude || "");
    const root = query.root
      ? db.prepare("SELECT id FROM notes WHERE id=? AND id<>? AND trashed=0").pluck().get(query.root, exclude)
      : db.prepare(
          "SELECT r.source FROM relations r JOIN notes a ON a.id=r.source JOIN notes b ON b.id=r.target " +
          "WHERE a.trashed=0 AND b.trashed=0 AND r.source<>r.target AND r.source<>? AND r.target<>? ORDER BY r.rowid DESC LIMIT 1",
        ).pluck().get(exclude, exclude);
    if (!root) return graphResult([], []);
    const reached = new Set([root]);
    let frontier = [root];
    const adjacent = db.prepare(`
      WITH frontier(id) AS (SELECT value FROM json_each(@frontier)),
        neighbors(id) AS (
          SELECT target FROM relations WHERE source IN (SELECT id FROM frontier)
          UNION SELECT source FROM relations WHERE target IN (SELECT id FROM frontier)
        )
      SELECT n.id FROM neighbors JOIN notes n ON n.id=neighbors.id
      WHERE n.trashed=0 AND n.id<>@exclude AND n.id NOT IN (SELECT value FROM json_each(@reached))
      ORDER BY n.updated_at DESC,n.id LIMIT @remaining`
    ).pluck();
    const depth = query.root ? Math.max(1, Math.min(5, Number(query.depth) || 1)) : limit;
    for (let level = 0; level < depth && frontier.length && reached.size < limit; level++) {
      frontier = adjacent.all({
        frontier: JSON.stringify(frontier), reached: JSON.stringify([...reached]),
        exclude, remaining: limit - reached.size,
      });
      for (const id of frontier) reached.add(id);
    }
    const ids = JSON.stringify([...reached]);
    const nodes = db.prepare(
      "SELECT n.id,n.title,n.kind,n.notebook_id,n.tags,n.source_url FROM json_each(?) item " +
      "JOIN notes n ON n.id=item.value ORDER BY item.key",
    ).all(ids).map((note) => ({ ...note, title: navigation.title(note.id, note.title), tags: parse(note.tags, []) }));
    const edges = db.prepare(
      "WITH picked(id) AS (SELECT value FROM json_each(?)) SELECT r.* FROM relations r " +
      "WHERE source IN (SELECT id FROM picked) AND target IN (SELECT id FROM picked)",
    ).all(ids);
    return graphResult(nodes, edges);
  }
  function queryGraph(query = {}) {
    if (query.presentation === "canvas") return canvasGraph(query);
    let notes = listNotes({ ...query, scope: "all", limit: 100000 }).notes;
    let edges = db
      .prepare(
        "SELECT r.* FROM relations r JOIN notes a ON a.id=r.source JOIN notes b ON b.id=r.target WHERE a.trashed=0 AND b.trashed=0",
      )
      .all();
    if (query.root) {
      const reached = new Set([query.root]);
      let frontier = [query.root];
      for (
        let depth = 0;
        depth < Math.max(1, Math.min(5, Number(query.depth) || 1));
        depth++
      ) {
        const next = [];
        for (const edge of edges) {
          if (frontier.includes(edge.source) && !reached.has(edge.target)) {
            reached.add(edge.target);
            next.push(edge.target);
          }
          if (frontier.includes(edge.target) && !reached.has(edge.source)) {
            reached.add(edge.source);
            next.push(edge.source);
          }
        }
        frontier = next;
      }
      notes = notes.filter((note) => reached.has(note.id));
    }
    const noteIds = new Set(notes.map((note) => note.id));
    edges = edges.filter(
      (edge) => noteIds.has(edge.source) && noteIds.has(edge.target),
    );
    return graphResult(notes, edges);
  }
  function graphResult(notes, edges) {
    return {
      nodes: notes.map(({ id, title, kind, notebook_id, tags, source_url }) => ({
        id, title, kind, notebook_id, tags, source_url,
      })),
      edges,
      relationTypes: [
        ...new Set([
          "related",
          "references",
          "prerequisite",
          "explains",
          "example_of",
          "depends_on",
          ...edges.map((edge) => edge.type),
        ]),
      ],
    };
  }
  function createSession(ttlMs = 30 * 86400000) {
    const token = randomBytes(32).toString("hex");
    const ts = Date.now();
    db.prepare("DELETE FROM sessions WHERE expires_at<=?").run(ts);
    db.prepare(
      "INSERT INTO sessions(id,created_at,last_seen,expires_at) VALUES (?,?,?,?)",
    ).run(token, ts, ts, ts + ttlMs);
    return token;
  }
  function validateSession(sessionId) {
    if (!sessionId || typeof sessionId !== "string" || sessionId.length < 32)
      return false;
    const row = db
      .prepare("SELECT id,last_seen,expires_at FROM sessions WHERE id=?")
      .get(sessionId);
    if (!row) return false;
    const ts = Date.now();
    const maxIdleMs = 14 * 86400000;
    if (row.expires_at <= ts || ts - row.last_seen > maxIdleMs) {
      db.prepare("DELETE FROM sessions WHERE id=?").run(sessionId);
      return false;
    }
    if (ts - row.last_seen > 60000) {
      db.prepare("UPDATE sessions SET last_seen=? WHERE id=?").run(ts, sessionId);
    }
    return true;
  }
  function revokeSession(sessionId) {
    if (!sessionId) return;
    db.prepare("DELETE FROM sessions WHERE id=?").run(sessionId);
  }
  function releaseNoteAttachments(noteId) {
    const owned = db.prepare("SELECT id,path FROM attachments WHERE note_id=?").all(noteId);
    if (!owned.length) return [];
    const unused = new Map(owned.map(file => [file.id, file.path]));
    const keep = new Map();
    const references = db.prepare(
      "SELECT id AS owner,content,icon,source_url FROM notes WHERE id<>? AND " +
      "(instr(content,'/attachments/') OR instr(icon,'/attachments/') OR instr(source_url,'/attachments/')) " +
      "UNION ALL SELECT note_id,content,'','' FROM versions WHERE note_id<>? AND instr(content,'/attachments/')"
    );
    for (const row of references.iterate(noteId, noteId)) {
      for (const value of [row.content, row.icon, row.source_url]) {
        for (const [, id] of (value || "").matchAll(/\/attachments\/([^/?#\s"'<>]+)\//g)) {
          if (unused.delete(id)) keep.set(id, row.owner);
        }
      }
      if (!unused.size) break;
    }
    const reassign = db.prepare("UPDATE attachments SET note_id=? WHERE id=?");
    for (const [id, owner] of keep) reassign.run(owner, id);
    db.prepare("DELETE FROM attachments WHERE note_id=?").run(noteId);
    return [...unused.values()];
  }
  async function permanentlyDeleteNote(noteId, onlyTrashed = false) {
    if (deleting.has(noteId)) return deleting.get(noteId);
    const existing = db
      .prepare("SELECT rowid,trashed FROM notes WHERE id=?")
      .get(noteId);
    if (!existing)
      throw Object.assign(new Error("筆記不存在"), { status: 404 });
    if (onlyTrashed && !existing.trashed)
      throw Object.assign(new Error("這篇筆記已還原。"), { status: 409 });
    for (const child of primaryPageChildren.all(noteId))
      await permanentlyDeleteNote(child.id);
    const operation = deleteNoteData(noteId, existing.rowid);
    deleting.set(noteId, operation);
    try {
      return await operation;
    } finally {
      deleting.delete(noteId);
    }
  }
  async function deleteNoteData(noteId, rowid) {
    const expenseOwners = db.prepare("SELECT DISTINCT n.id FROM notes n,json_each(n.content,'$.viewSettings.expenseTrash') e WHERE n.kind='database' AND (json_extract(e.value,'$.noteId')=? OR json_extract(e.value,'$.note_id')=?)").pluck().all(noteId,noteId);
    for (const databaseId of expenseOwners) {
      if (databaseId === noteId) continue;
      const doc = await getDoc(databaseId), meta = doc.getMap("databaseMeta");
      const archived = meta.get("expenseTrash") || {};
      const remaining = Object.fromEntries(Object.entries(archived).filter(([, row]) => (row.noteId || row.note_id) !== noteId));
      meta.set("expenseTrash", remaining);
      await persistDocument(databaseId, doc);
    }
    // Remove materialized records from their shared source before deleting the page.
    // Yjs map deletion also makes an old snapshot replay keep the row deleted.
    const ownerIds = navigation.recordDatabases(noteId).filter(id => id !== noteId);
    if (ownerIds.length) {
      const sources = new Map(), removedAliases = new Map();
      async function source(id) {
        if (sources.has(id)) return sources.get(id);
        const doc = sync ? await getDoc(id) : null;
        sources.set(id, doc); return doc;
      }
      for (const id of ownerIds) await source(id);
      const references = db.prepare("SELECT DISTINCT n.id FROM notes n,json_each(n.content,'$.properties') p WHERE n.kind='database' AND json_extract(p.value,'$.type')='relation' AND json_extract(p.value,'$.targetDatabaseId') IN (" + ownerIds.map(() => "?").join(",") + ")").all(...ownerIds);
      for (const { id } of references) if (id !== noteId) await source(id);
      const currentRows = (id, doc) => doc
        ? [...doc.getMap("databaseRows").values()].map(row => row instanceof Y.Map ? row.toJSON() : row)
        : getNote(id).content.rows || [];
      for (const id of ownerIds)
        removedAliases.set(id, new Set([noteId, ...currentRows(id, sources.get(id))
          .filter(row => (row.noteId || row.note_id || row.id) === noteId).map(row => String(row.id))]));
      for (const [id, doc] of sources) {
        // Opening another source and persisting the previous source may yield to a peer.
        // Read and patch the current shared state in one synchronous turn.
        const note = getNote(id), rows = currentRows(id, doc);
        const properties = doc ? doc.getArray("databaseProperties").toJSON() : note.content.properties || [];
        const removed = new Set(rows.filter(row => (row.noteId || row.note_id || row.id) === noteId).map(row => row.id));
        if (removedAliases.has(id)) for (const rowId of removed) removedAliases.get(id).add(String(rowId));
        const changes = new Map();
        const kept = rows.filter(row => !removed.has(row.id)).map(row => {
          const next = { ...row }, patch = {};
          for (const field of properties.filter(field => field.type === "relation")) {
            const aliases = removedAliases.get(field.targetDatabaseId || id);
            const value = row[field.id], members = Array.isArray(value) ? value : value ? [value] : [];
            const selected = members.filter(member => {
              const key = String(member?.id ?? member);
              return key !== noteId && !aliases?.has(key);
            });
            if (selected.length !== members.length) { patch[field.id] = selected; next[field.id] = selected; }
          }
          if (Object.keys(patch).length) changes.set(row.id, patch);
          return next;
        });
        if (!removed.size && !changes.size) continue;
        const oldGroups = doc ? doc.getMap("databaseMeta").get("rowTrashGroups") : note.content.viewSettings?.rowTrashGroups;
        const groups = oldGroups && Object.fromEntries(Object.entries(oldGroups)
          .filter(([root]) => root !== noteId).map(([root, ids]) => [root, ids.filter(id => id !== noteId)]));
        if (doc) {
          doc.transact(() => {
            const shared = doc.getMap("databaseRows");
            for (const rowId of removed) shared.delete(rowId);
            for (const [rowId, patch] of changes) {
              const row = shared.get(rowId);
              if (row instanceof Y.Map) for (const [key, value] of Object.entries(patch)) row.set(key, value);
              else shared.set(rowId, new Y.Map(Object.entries({ ...row, ...patch })));
            }
            if (groups) doc.getMap("databaseMeta").set("rowTrashGroups", groups);
          });
          await persistDocument(id, doc);
        } else await updateNote(id, { content: { rows: kept, ...(groups ? { viewSettings: { ...note.content.viewSettings, rowTrashGroups: groups } } : {}) } });
      }
    }
    const openConn = direct.get(noteId);
    if (openConn) {
      direct.delete(noteId);
      await openConn.disconnect().catch(() => {});
    }
    if (sync && db.prepare("SELECT 1 FROM attachments WHERE note_id=? LIMIT 1").get(noteId)) {
      const pending = db.prepare("SELECT DISTINCT u.note_id FROM crdt_updates u JOIN notes n ON n.id=u.note_id WHERE u.note_id<>?").pluck().all(noteId);
      for (const id of pending) await persistDocument(id, sync.documents.get(id) || await getDoc(id));
    }
    const hasHtmlAssets = Boolean(
      db
        .prepare(
          "SELECT 1 FROM sqlite_master WHERE type='table' AND name='html_assets'",
        )
        .get(),
    );
    const files = db.transaction(() => {
      db.prepare("DELETE FROM notes_fts WHERE rowid=?").run(rowid);
      db.prepare("DELETE FROM crdt_updates WHERE note_id=?").run(noteId);
      const unused = releaseNoteAttachments(noteId);
      if (hasHtmlAssets)
        db.prepare("DELETE FROM html_assets WHERE note_id=?").run(noteId);
      db.prepare("DELETE FROM notes WHERE id=?").run(noteId);
      return unused;
    })();
    const { unlinkSync, existsSync } = await import("node:fs");
    for (const path of files) {
      const fullPath = join(dataDir, "attachments", path);
      if (existsSync(fullPath)) {
        try {
          unlinkSync(fullPath);
        } catch {}
      }
    }
    broadcast("note", { id: noteId, deleted: true });
    return { deleted: true, id: noteId };
  }
  function trashIds() {
    return db.prepare("SELECT id FROM notes WHERE trashed=1 AND json_extract(content,'$.expenseRedirect') IS NULL").pluck().all();
  }
  async function emptyTrash(expectedIds, onDeleted) {
    const trashedIds = trashIds();
    if (expectedIds !== undefined) {
      if (!Array.isArray(expectedIds)) throw Object.assign(new Error("無法辨識要清空的筆記。"), { status: 400 });
      const expected = new Set(expectedIds);
      if (expected.size !== trashedIds.length || trashedIds.some(id => !expected.has(id)))
        throw Object.assign(new Error("垃圾桶內容已變更，請重新確認。"), { status: 409 });
    }
    const stillTrashed = db.prepare("SELECT 1 FROM notes WHERE id=? AND trashed=1");
    let deleted = 0;
    for (const id of trashedIds) {
      if (!stillTrashed.get(id)) continue;
      await permanentlyDeleteNote(id, true);
      deleted++;
      onDeleted?.(id);
    }
    return deleted;
  }
  async function restoreVersion(noteId, versionId) {
    const version = db
      .prepare("SELECT * FROM versions WHERE id=? AND note_id=?")
      .get(versionId, noteId);
    if (!version) throw Object.assign(new Error("版本不存在"), { status: 404 });
    addVersion(noteId, "還原前", true);
    const current = getNote(noteId);
    let content = parse(version.content, {});
    if (current.kind === "document") {
      const aliases = { ...content.blockIdAliases, ...current.content.blockIdAliases };
      const elsewhere = db.prepare("SELECT content FROM notes WHERE kind='document' AND id<>? AND instr(content,?)");
      const copy = createBlockCopy([{ id: noteId, title: version.title, content: { ...content, blockIdAliases: aliases } }], {
        replace: (_owner, blockId) => {
          const canonical = aliases[blockId] || blockId;
          for (const row of elsewhere.iterate(noteId, JSON.stringify(canonical)))
            if (locateBlock(parse(row.content, {}).blocks, canonical)) return true;
          return false;
        },
      });
      if (copy.changed) content = copy.rewrite(noteId, content);
      // External links keep following the moved original; restored internal links use the new IDs.
      if (Object.keys(aliases).length) content.blockIdAliases = aliases;
    }
    return updateNote(noteId, {
      title: version.title,
      content,
    });
  }
  async function flushActive() {
    for (const row of db
      .prepare("SELECT DISTINCT note_id FROM crdt_updates")
      .all())
      if (!sync.documents.has(row.note_id)) await getDoc(row.note_id);
    for (const [noteId, doc] of sync?.documents || [])
      await persistDocument(noteId, doc);
  }
  async function releaseDocs() {
    for (const [noteId, conn] of direct) {
      await persistDocument(noteId, conn.document);
      await conn.disconnect();
    }
    direct.clear();
  }
  async function close() {
    await releaseDocs();
    db.close();
  }
  return {
    db,
    dataDir,
    broadcast,
    id,
    now,
    settings,
    setSetting,
    localNoteOrigins,
    registerWorkspaceOrigin,
    listNotebooks,
    listTags,
    createNotebook,
    updateNotebook,
    ensurePageFolder,
    movePageToRoot,
    deleteNotebook,
    listNotes,
    prepareShortSearch: shortSearch.refresh,
    getNote,
    getNotesForBackup,
    requireNote,
    getNoteForRead,
    getDatabaseContext,
    databaseSearchContent,
    noteNavigation: (id) => navigation.details(id, true),
    trashedDatabaseRows: navigation.trashedRows,
    createNote,
    attachPageToParent: note => syncPagePlacement(note, null),
    updateNote,
    permanentlyDeleteNote,
    trashIds,
    emptyTrash,
    createSession,
    validateSession,
    revokeSession,
    createLink,
    updateLink,
    getBacklinks,
    queryGraph,
    graph: queryGraph,
    refreshLinks,
    refreshHtmlLinks,
    findBlockOwner,
    resolveBlockReference,
    getDoc,
    saveDoc,
    loadDocument,
    saveUpdate,
    persistDocument,
    setDatabaseAutomationRunner(runner) { databaseAutomationRunner = runner; },
    projectDocument,
    writeContent,
    addVersion,
    restoreVersion,
    indexNote,
    flushActive,
    releaseDocs,
    close,
    attachSync(instance) {
      sync = instance;
    },
    blockEditor: editor,
  };
}
