import { Router } from "express";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { access, mkdir, readdir, stat } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { initializeAttachmentLocations, readAttachmentLocations, attachmentMatches } from "./attachment-locations.mjs";
import { attachmentTextStatus, extractStoredAttachment } from "./attachment-text.mjs";
import { marked } from "marked";
import { htmlResourceReferences, offlineProjectOrigin } from "./html-offline-resources.mjs";

const run = promisify(execFile);
const pendingPreviews = new Map();
const settingKey = "savedSearches";
const searchKeys = ["q", "notebook_id", "kind", "tags", "created_after", "created_before", "updated_after", "updated_before", "attachment", "source", "sort", "include_archived"];
export function normalizedSearch(input = {}) {
  return Object.fromEntries(searchKeys.filter(key => input[key] !== undefined && String(input[key]).trim()).map(key => [key, String(input[key]).trim()]));
}
function excerpt(text, query) {
  const terms = [...String(query).matchAll(/"([^"]+)"|(\S+)/g)].map(match => (match[1] || match[2]).toLocaleLowerCase());
  const lower = String(text || "").toLocaleLowerCase();
  if (terms.length && !terms.every(term => lower.includes(term))) return "";
  const start = terms.length ? Math.max(0, lower.indexOf(terms[0]) - 60) : 0;
  return String(text || "").slice(start, start + 220);
}
export async function offlineManifest(ctx, input = {}) {
  const workspace = input.workspace === "1";
  const selected = workspace ? ctx.db.prepare("SELECT id FROM notes WHERE trashed=0 ORDER BY id").pluck().all()
    : input.note_id ? [String(input.note_id)] : input.notebook_id
    ? ctx.listNotes({ notebook_id: input.notebook_id, limit: 100000 }).notes.map(note => note.id) : [];
  if (!selected.length && !workspace) throw Object.assign(new Error("請選擇下載範圍"), { status: 400 });
  const query = ctx.db.prepare("SELECT id,title,kind,content,icon,search_text FROM notes WHERE id=? AND trashed=0");
  const all = new Map(), queued = new Set(selected), queue = [...selected], urls = new Set(["/", "/index.html", "/icon.svg", "/manifest.webmanifest", "/api/bootstrap", "/api/notebooks"]);
  const noteAliases = ctx.db.prepare("SELECT title FROM note_aliases WHERE note_id=? ORDER BY title").pluck();
  let htmlAssetBytes = 0;
  const files = new Set(), addFile = address => {
    if (typeof address !== "string") return;
    if (address.startsWith("/attachments/") || address.startsWith("/api/notion-icons/")) {
      urls.add(address); const id = address.match(/^\/attachments\/([^/]+)/)?.[1]; if (id) files.add(id);
    } else if (/^https?:\/\//.test(address)) urls.add(address);
  };
  const enqueue = id => { if (typeof id === "string" && !queued.has(id) && query.get(id)) { queued.add(id); queue.push(id); } };
  function walk(value) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) { for (const item of value) walk(item); return; }
    if (["image", "video", "audio", "file"].includes(value.type)) addFile(value.props?.url || value.url);
    for (const [key, item] of Object.entries(value)) {
      if (key === "markdown" && typeof item === "string") marked.walkTokens(marked.lexer(item), token => {
        if (token.type === "image") addFile(token.href);
        if (token.type === "html") for (const address of htmlResourceReferences(token.text, "index.html")) addFile(address.startsWith(offlineProjectOrigin) ? new URL(address).pathname : address);
      });
      if (["databaseSourceId", "databaseId", "targetDatabaseId", "noteId", "note_id"].includes(key)) enqueue(item);
      if (["cover", "icon", "previewImage"].includes(key)) addFile(typeof item === "object" ? item?.url : item);
      if (key === "url" && typeof item === "string" && item.startsWith("/attachments/")) addFile(item);
      walk(item);
    }
  }
  for (let index = 0; index < queue.length; index++) {
    const row = query.get(queue[index]);
    if (!row) continue;
    let content = {}; try { content = JSON.parse(row.content); } catch {}
    all.set(row.id, { id: row.id, title: row.title, kind: row.kind, searchText: row.search_text, aliases: noteAliases.all(row.id), attachmentTypes: ctx.db.prepare("SELECT DISTINCT mime FROM attachments WHERE note_id=? OR instr(?, '/attachments/'||id||'/')>0").all(row.id,row.content).map(file => file.mime), bytes: Buffer.byteLength(row.content) });
    const base = "/api/notes/" + encodeURIComponent(row.id);
    urls.add(base); urls.add(base + "?yjs=1");
    urls.add(base + "/backlinks");
    const navigation = ctx.noteNavigation(row.id);
    if (navigation.record) { enqueue(navigation.record.databaseId); urls.add(base + "/record-properties"); }
    if (row.kind === "html") {
      const html = "/api/html/" + encodeURIComponent(row.id);
      for (const suffix of ["", "?metadata=1", "/offline", "/preview"]) urls.add(html + suffix);
      htmlAssetBytes += ctx.db.prepare("SELECT coalesce(sum(length(data)),0) FROM html_assets WHERE note_id=?").pluck().get(row.id) || 0;
    }
    if (row.kind === "database") {
      for (const suffix of ["?dependencies=1", "?covers=1", "?dependencies=1&covers=1", ""]) urls.add(base + "/database-context" + suffix);
    }
    addFile(row.icon); walk(content);
    for (const match of row.content.matchAll(/\/attachments\/([^/?#\s"'<>]+)\/[^\s"'<>\\]+/g)) addFile(match[0]);
  }
  const assetsDirectory = resolve(process.env.KANSO_DIST_DIR || "dist", "assets");
  let assetBytes = 0;
  async function assets(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await assets(path);
      else { urls.add("/assets/" + relative(assetsDirectory, path).replaceAll("\\", "/")); assetBytes += (await stat(path)).size; }
    }
  }
  try { await assets(assetsDirectory); } catch (error) { if (error.code !== "ENOENT") throw error; }
  const attachmentBytes = [...files].reduce((total, id) => total + (ctx.db.prepare("SELECT size FROM attachments WHERE id=?").pluck().get(id) || 0), 0);
  return { id: workspace ? "workspace:all" : input.note_id ? "note:" + input.note_id : "notebook:" + input.notebook_id,
    label: workspace ? "完整工作區" : input.note_id ? all.get(String(input.note_id))?.title || "筆記" : ctx.listNotebooks().find(book => book.id === input.notebook_id)?.name || "筆記本",
    noteIds: [...all.keys()], selectedIds: selected, notes: [...all.values()], urls: [...urls],
    estimatedBytes: attachmentBytes + htmlAssetBytes + assetBytes + [...all.values()].reduce((total, note) => total + note.bytes * 2, 0),
  };
}
export function createSearchWorkflowsRouter(ctx) {
  initializeAttachmentLocations(ctx.db);
  const router = Router();
  router.get("/search", (req, res) => {
    const result = ctx.listNotes({ ...req.query, search_expenses: true, context: "blocks", limit: Math.min(100, Number(req.query.limit) || 50) });
    const contentFor = ctx.db.prepare("SELECT content FROM notes WHERE id=?").pluck();
    const ownedFiles = ctx.db.prepare("SELECT id,name,mime,extracted_text,extracted_locations FROM attachments WHERE note_id=? OR id IN (SELECT value FROM json_each(?)) ORDER BY rowid");
    for (const note of result.notes) {
      if (!req.query.q || note.expenseTarget) continue;
      const content = contentFor.get(note.id) || "";
      const searchable = note.kind === "database" && content.includes("/attachments/") ? ctx.databaseSearchContent(note.id, content) : content;
      const attachmentIds = [...new Set(Array.from(searchable.matchAll(/\/attachments\/([^/?#\s"'<>]+)\//g), match => match[1]))];
      note.attachment_matches = ownedFiles.all(note.id, JSON.stringify(attachmentIds)).flatMap(file => {
        const reference = "/attachments/" + file.id + "/";
        if (note.kind === "database" && !searchable.includes(reference)) return [];
        if (searchable !== content && content.includes(reference) && !searchable.includes(reference)) return [];
        const text = excerpt(file.extracted_text || file.name, req.query.q);
        if (!text) return [];
        let pages = [];
        if (file.extracted_locations) {
          try { pages = attachmentMatches(JSON.parse(file.extracted_locations), req.query.q).map(match => match.page); } catch {}
        }
        return [{ id: file.id, name: file.name, mime: file.mime, excerpt: text, pages,
          url: "/attachments/" + file.id + "/" + encodeURIComponent(file.name) }];
      });
    }
    res.json(result);
  });
  router.get("/saved-searches", (_req, res) => res.json(ctx.settings()[settingKey] || []));
  router.post("/saved-searches", (req, res) => {
    const title = String(req.body.title || "").trim();
    if (!title) return res.status(400).json({ error: "請輸入搜尋名稱" });
    const searches = ctx.settings()[settingKey] || [];
    const saved = { id: ctx.id(), title, query: normalizedSearch(req.body.query) };
    const next = [...searches, saved];
    ctx.setSetting(settingKey, next); ctx.broadcast("settings", ctx.settings()); res.status(201).json(saved);
  });
  router.patch("/saved-searches/:id", (req, res) => {
    const searches = ctx.settings()[settingKey] || [], index = searches.findIndex(item => item.id === req.params.id);
    if (index < 0) return res.status(404).json({ error: "已儲存的搜尋不存在" });
    const value = { ...searches[index], ...(req.body.title ? { title: String(req.body.title).trim() } : {}),
      ...(req.body.query ? { query: normalizedSearch(req.body.query) } : {}) };
    searches[index] = value; ctx.setSetting(settingKey, searches); ctx.broadcast("settings", ctx.settings()); res.json(value);
  });
  router.delete("/saved-searches/:id", (req, res) => {
    ctx.setSetting(settingKey, (ctx.settings()[settingKey] || []).filter(item => item.id !== req.params.id));
    ctx.broadcast("settings", ctx.settings()); res.sendStatus(204);
  });
  router.get("/search/attachments/:id", async (req, res) => {
    const file = ctx.db.prepare("SELECT * FROM attachments WHERE id=?").get(req.params.id);
    if (!file) return res.status(404).json({ error: "附件不存在" });
    const document = await readAttachmentLocations(ctx, file);
    res.json({ file: { id: file.id, name: file.name, mime: file.mime, url: "/attachments/" + file.id + "/" + encodeURIComponent(file.name) },
      pages: document.pages.map(({ page, width, height, text }) => ({ page, width, height, text })),
      matches: attachmentMatches(document, req.query.q) });
  });
  router.get("/search/attachments/:id/pages/:page", async (req, res) => {
    const file = ctx.db.prepare("SELECT * FROM attachments WHERE id=?").get(req.params.id);
    if (!file || file.mime !== "application/pdf") return res.status(404).json({ error: "PDF 不存在" });
    const page = Number(req.params.page);
    if (!Number.isSafeInteger(page) || page < 1) return res.status(400).json({ error: "頁碼無效" });
    const document = await readAttachmentLocations(ctx, file);
    if (page > document.pages.length) return res.status(404).json({ error: "頁碼不存在" });
    const directory = join(ctx.dataDir, "attachment-pages"), output = join(directory, file.id + "-" + page);
    try { await access(output + ".png"); }
    catch {
      if (!pendingPreviews.has(output)) pendingPreviews.set(output, (async () => {
        await mkdir(directory, { recursive: true });
        await run("pdftoppm", ["-f", String(page), "-l", String(page), "-r", "120", "-png", "-singlefile", join(ctx.dataDir, "attachments", file.path), output], { maxBuffer: 1024 * 1024 });
      })().finally(() => pendingPreviews.delete(output)));
      await pendingPreviews.get(output);
    }
    res.set("Cache-Control", "private, max-age=31536000, immutable").sendFile(file.id + "-" + page + ".png", { root: directory });
  });
  router.get("/search/pending-attachments", (_req, res) => {
    const files = ctx.db.prepare("SELECT id,note_id,name,mime FROM attachments WHERE extracted_at IS NULL").all()
      .filter(file => attachmentTextStatus(file) === "pending");
    res.json({ files });
  });
  router.post("/search/retry-attachments", async (req, res) => {
    const files = ctx.db.prepare("SELECT * FROM attachments WHERE extracted_at IS NULL").all()
      .filter(file => attachmentTextStatus(file) === "pending" && (!req.body.ids || req.body.ids.includes(file.id)));
    let completed = 0; const errors = [];
    for (const file of files) {
      const owners = ctx.db.prepare("SELECT id FROM notes WHERE id=? OR instr(content,?)").all(file.note_id || "", "/attachments/" + file.id + "/").map(note => note.id);
      try { if (await extractStoredAttachment(ctx, file, owners, { throwOnExtractionError: true })) completed++; }
      catch (error) { errors.push({ id: file.id, name: file.name, error: error.message }); }
    }
    res.json({ completed, errors });
  });
  router.get("/offline/capabilities", (_req, res) => res.json({ httpsUrl: process.env.KANSO_PUBLIC_URL || process.env.KANSO_APP_ORIGIN || "" }));
  router.get("/offline/manifest", async (req, res) => res.json(await offlineManifest(ctx, req.query)));
  return router;
}
