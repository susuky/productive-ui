import { createNoteListOrderRouter } from "./note-list-order.mjs";
import { migrateBlockIdentities } from "./block-identities.mjs";
import { createBlockOperationsRouter } from "./block-operations.mjs";
import { createGraphRelationsRouter } from "./graph-relations.mjs";
import { workspaceOpening } from "./workspace-opening.mjs";
import { createMobileAuthRouter } from "./mobile-auth.mjs";
import { createMcpAuthorization } from "./mcp-authorization.mjs";
import {createMediaSourcesRouter} from "./media-sources.mjs";
import {createWorkspaceMembersRouter} from "./workspace-members.mjs";
import { createVaultSync } from "./vault-sync.mjs";
import { createGraphLayoutRouter } from "./graph-layout.mjs";
import { createReadingWorkflowsRouter } from "./reading-workflows.mjs";
import { createPersonalTasksRouter } from "./personal-tasks.mjs";
import { createMentionRouter } from "./note-mentions.mjs";
import { createSearchWorkflowsRouter } from "./search-workflows.mjs";
import { createAttachmentThumbnailRouter } from "./attachment-thumbnails.mjs";
import { requestOrigin, requestPreviewOrigin } from "./request-origins.mjs";
import "dotenv/config";
import express from "express";
import * as Y from "yjs";
import compression from "compression";
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { WebSocket, WebSocketServer } from "ws";
import { Hocuspocus } from "@hocuspocus/server";
import { existsSync, readFileSync } from "node:fs";
import { resolve, join, basename } from "node:path";
import { blocksText, createStore, locateBlock } from "./store.mjs";
import { seedWorkspace } from "./seed.mjs";
import { createTransferRouter } from "./transfer.mjs";
import { createDatabaseRouter } from "./databases.mjs";
import { createExpenseRouter } from "./expense-workflows.mjs";
import { createDatabaseExtrasRouter } from "./database-extras.mjs";
import { createWorkspaceNavigationRouter } from "./workspace-navigation.mjs";
import { duplicateNote } from "./note-duplicate.mjs";
import { extendCourseGraph, extendCourseBacklinks } from "./course-graph.mjs";
import { graphView, searchGraph, graphSuggestions, dismissGraphSuggestion, initializeGraphViews, graphSemanticReview, reviewSemanticPairs } from "./graph-view.mjs";

export async function startKanso(options = {}) {
  const port = options.port ?? Number(process.env.PORT || 4310),
    previewPort =
      options.previewPort ?? Number(process.env.PREVIEW_PORT || 4311);
  const host = options.host || process.env.HOST || "0.0.0.0",
    token = process.env.KANSO_ACCESS_TOKEN || "";
  const eventClients = new Set();
  const broadcast = (event, data) => {
    if (!eventClients.size) return;
    const message = JSON.stringify({ event, data });
    for (const client of eventClients)
      if (client.readyState === WebSocket.OPEN) client.send(message);
  };
  const ctx = createStore({
    dataDir: options.dataDir || process.env.DATA_DIR || "./data",
    broadcast,
  });
  const queryGraph = ctx.queryGraph;
  ctx.queryGraph = (query = {}) => extendCourseGraph(ctx, queryGraph(query.root && query.presentation !== "canvas" ? { ...query, root: undefined } : query), query);
  ctx.graph = ctx.queryGraph;
  const getBacklinks = ctx.getBacklinks;
  ctx.getBacklinks = (id, query) => extendCourseBacklinks(ctx, id, getBacklinks(id, query));
  if (options.seed === true) seedWorkspace(ctx);
  ctx.previewPort = previewPort;
  ctx.port = port;
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", "loopback");
  app.use(compression());
  app.use((_req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "SAMEORIGIN",
      "Content-Security-Policy": "frame-ancestors 'self'",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    });
    next();
  });
  app.use("/api/courses/material", express.json({ limit: "512mb" }));
  app.use(express.json({ limit: "40mb" }));
  app.use("/internal/mobile-auth", createMobileAuthRouter(ctx));
  function safeEqual(a, b) {
    const ba = Buffer.from(String(a || ""), "utf8");
    const bb = Buffer.from(String(b || ""), "utf8");
    if (ba.length !== bb.length) return false;
    return timingSafeEqual(ba, bb);
  }
  function parseCookies(header) {
    const map = new Map();
    for (const part of String(header || "").split(";")) {
      const idx = part.indexOf("=");
      if (idx < 0) continue;
      const key = part.slice(0, idx).trim();
      const raw = part.slice(idx + 1).trim();
      if (!key) continue;
      try {
        map.set(key, decodeURIComponent(raw));
      } catch {
        map.set(key, raw);
      }
    }
    return map;
  }
  const authFailures = new Map();
  function validOrigin(origin, requestHost) {
    if (!origin) return true;
    try {
      const value = new URL(origin);
      return (
        (value.protocol === "chrome-extension:" &&
          /^[a-p]{32}$/.test(value.hostname)) ||
        value.host === requestHost ||
        (process.env.NODE_ENV !== "production" &&
          ["5173", "5174"].includes(value.port) &&
          ["localhost", "127.0.0.1"].includes(value.hostname)) ||
        (process.env.KANSO_APP_ORIGIN &&
          origin === process.env.KANSO_APP_ORIGIN)
      );
    } catch {
      return false;
    }
  }
  function authenticated(req) {
    if (!token) return true;
    const sessionId = parseCookies(req.headers.cookie).get("kanso_session");
    if (sessionId && ctx.validateSession(sessionId)) {
      req.kansoSessionId = sessionId;
      return true;
    }
    const bearer = req.headers.authorization?.replace(/^Bearer\s+/i, "") || "";
    return Boolean(bearer && safeEqual(bearer, token));
  }
  const mcpAuthorization = createMcpAuthorization(ctx);
  app.use((req, res, next) => {
    if (req.path === "/authorize") {
      const remote = req.get("x-kanso-mcp-remote") === "1";
      res.locals.kansoMcpOwner = authenticated(req) &&
        (!remote || req.get("x-kanso-mcp-owner") === "1");
      if (req.method === "POST" && req.get("origin") !== requestOrigin(req))
        return res.status(403).json({ error: "請從 Kanso 授權頁面連接。" });
    }
    return mcpAuthorization.middleware(req, res, next);
  });
  app.use("/mcp", (req, res, next) => {
    req.kansoRemoteMcp = req.get("x-kanso-mcp-remote") === "1";
    const bearer = req.headers.authorization?.replace(/^Bearer\s+/i, "") || "";
    if (token && bearer && safeEqual(bearer, token)) {
      req.auth = { scopes: ["kanso:read", "kanso:write"] };
      return next();
    }
    if (req.kansoRemoteMcp || bearer) return mcpAuthorization.requireAuth(req, res, next);
    next();
  });
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const origin = req.headers.origin || "";
    if (/^chrome-extension:\/\/[a-p]{32}$/.test(origin)) {
      res.set({
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });
      res.vary("Origin");
      if (req.method === "OPTIONS") return res.sendStatus(204);
    }
    next();
  });
  app.use(["/api", "/mcp", "/attachments"], (req, res, next) => {
    if (!req.auth && !validOrigin(req.headers.origin, req.headers.host))
      return res.status(403).json({ error: "此來源無法操作工作區" });
    next();
  });
  app.post("/api/auth", (req, res) => {
    const ip = req.ip || "unknown";
    const nowMs = Date.now();
    const record = authFailures.get(ip);
    if (record && record.resetAt > nowMs && record.count >= 15) {
      return res.status(429).json({ error: "嘗試次數過多，請稍後再試" });
    }
    if (token && !safeEqual(String(req.body?.token || ""), token)) {
      const nextCount = record && record.resetAt > nowMs ? record.count + 1 : 1;
      authFailures.set(ip, { count: nextCount, resetAt: nowMs + 15 * 60000 });
      return res.status(401).json({ error: "存取碼不正確" });
    }
    authFailures.delete(ip);
    const existing = parseCookies(req.headers.cookie).get("kanso_session");
    if (existing) ctx.revokeSession(existing);
    const sessionId = token ? ctx.createSession() : "";
    res.clearCookie("kanso_session", { path: "/" });
    for (const path of ["/api", "/sync", "/attachments", "/mcp"])
      res.cookie("kanso_session", sessionId, {
        httpOnly: true,
        sameSite: "strict",
        secure: requestOrigin(req).startsWith("https:"),
        path,
        maxAge: 30 * 86400000,
      });
    res.json({ ok: true });
  });
  app.post("/api/auth/logout", (req, res) => {
    const existing = parseCookies(req.headers.cookie).get("kanso_session");
    if (existing) ctx.revokeSession(existing);
    for (const path of ["/", "/api", "/sync", "/attachments", "/mcp"])
      res.clearCookie("kanso_session", {
        httpOnly: true,
        sameSite: "strict",
        secure: requestOrigin(req).startsWith("https:"),
        path,
      });
    res.json({ ok: true });
  });
  app.get("/api/health", (_req, res) =>
    res.json({ ok: true, name: "Kanso", version: "1.0.0" }),
  );
  app.use(["/api", "/mcp", "/attachments"], (req, res, next) =>
    (req.auth || authenticated(req))
      ? next()
      : res
          .status(401)
          .json({ error: "請輸入工作區存取碼", requiresAuth: true }),
  );

  app.use("/api", (req, _res, next) => {
    ctx.registerWorkspaceOrigin(requestOrigin(req));
    next();
  });

  app.get("/api/notion-icons/:name", (req, res) => {
    const name = req.params.name;
    if (!/^[a-zA-Z0-9_-]+\.svg$/.test(name)) return res.sendStatus(404);
    const id = "notion-asset-notion-icon-" + name;
    const attachment = ctx.db.prepare("SELECT name FROM attachments WHERE id=?").get(id);
    if (attachment) return res.redirect("/attachments/" + id + "/" + encodeURIComponent(attachment.name));
    const file = join(ctx.dataDir, "imports", "notion", "assets", "notion-icon-" + name);
    if (existsSync(file)) return res.set("Content-Security-Policy", "sandbox").type("svg").sendFile(file);
    return res.redirect("https://www.notion.so/icons/" + name);
  });

  const bootstrapState = ctx.db.prepare(
    "SELECT state FROM crdt_documents d WHERE d.note_id=? AND length(d.state)<=? " +
    "AND NOT EXISTS (SELECT 1 FROM crdt_updates u WHERE u.note_id=d.note_id)",
  ).pluck();
  app.get("/api/bootstrap", (req, res) => {
    const previewOrigin = requestPreviewOrigin(ctx, req);
    const counts = {
      all: ctx.db.prepare("SELECT count(*) n FROM notes WHERE trashed=0").get()
        .n,
      inbox: ctx.db
        .prepare(
          "SELECT count(*) n FROM notes WHERE trashed=0 AND notebook_id='inbox'",
        )
        .get().n,
      trash: ctx.db
        .prepare("SELECT count(*) n FROM notes WHERE trashed=1 AND json_extract(content,'$.expenseRedirect') IS NULL")
        .get().n,
    };
    const pageList = ctx.listNotes({ limit: 100, presentation: "pages", sort: "created" });
    counts.pages = pageList.total;
    const notes = pageList.notes;
    let remaining = 64 * 1024;
    for (const note of notes) {
      if (remaining === 0) break;
      if (note.kind !== "document" && note.kind !== "markdown") continue;
      const state = bootstrapState.get(note.id, Math.min(8 * 1024, remaining));
      if (state) {
        note.yjs_state = state.toString("base64");
        remaining -= state.length;
      }
    }
    res.json({
      workspaces: ctx.db.prepare("SELECT * FROM workspaces").all(),
      notebooks: ctx.listNotebooks(true),
      tags: ctx.listTags(),
      notes,
      settings: ctx.settings(),
      previewOrigin,
      counts,
      authRequired: Boolean(token),
    });
  });
  // HTTP 204 tells an older EventSource client to stop reconnecting.
  app.get("/api/events", (_req, res) => res.sendStatus(204));
  app.get("/api/settings", (_req, res) => res.json(ctx.settings()));
  app.patch("/api/settings", (req, res) => {
    for (const [key, value] of Object.entries(req.body))
      ctx.setSetting(key, value);
    broadcast("settings", ctx.settings());
    res.json(ctx.settings());
  });
  app.get("/api/notebooks", (_req, res) => res.json(ctx.listNotebooks(true)));
  app.post("/api/notebooks", (req, res) =>
    res.status(201).json(ctx.createNotebook(req.body)),
  );
  app.patch("/api/notebooks/:id", (req, res) =>
    res.json(ctx.updateNotebook(req.params.id, req.body)),
  );
  app.delete("/api/notebooks/:id", (req, res) => {
    ctx.deleteNotebook(req.params.id);
    res.sendStatus(204);
  });
  app.use("/api", createReadingWorkflowsRouter(ctx));
  app.use("/api", createMentionRouter(ctx));
  app.use("/api", createWorkspaceMembersRouter(ctx,broadcast));
  app.use("/api", createMediaSourcesRouter());
  app.use("/api", createSearchWorkflowsRouter(ctx));
  app.use("/api", createAttachmentThumbnailRouter(ctx));
  app.use("/api", createNoteListOrderRouter(ctx, broadcast));
  app.get("/api/notes", (req, res) => res.json(ctx.listNotes(req.query)));
  app.post("/api/notes", async (req, res) => {
    // The note and its initial graph link share one durable, repeatable creation request.
    const existing = req.body.id && ctx.db.prepare("SELECT 1 FROM notes WHERE id=?").get(req.body.id)
      ? ctx.getNote(req.body.id) : null;
    let document;
    if (req.body.yjs_state && !existing) {
      document = new Y.Doc();
      try { Y.applyUpdate(document, Buffer.from(req.body.yjs_state, "base64")); }
      catch { document.destroy(); return res.status(400).json({ error: "筆記內容無法讀取，草稿已保留。" }); }
    }
    try {
      const note = ctx.db.transaction(() => {
        const saved = existing || ctx.createNote(req.body);
        if (req.body.graphLink) {
          const link = req.body.graphLink;
          ctx.createLink({ id: link.id, source: link.source, target: saved.id,
            type: link.type || "related", label: link.label || "" });
        }
        return saved;
      })();
      if (document) {
        ctx.saveDoc(note.id, document);
        await ctx.persistDocument(note.id, document);
      }
      if (req.body.attachToParent && note.parentPageId)
        await ctx.attachPageToParent(note);
      res.status(existing ? 200 : 201).json(await ctx.getNoteForRead(note.id));
    } finally { document?.destroy(); }
  });
  app.post("/api/notes/batch", async (req, res) => {
    const results = [];
    for (const id of req.body.ids || [])
      results.push(await ctx.updateNote(id, req.body.patch || {}));
    res.json({ notes: results });
  });
  app.post("/api/notes/:id/duplicate", async (req, res) => {
    res.status(201).json(await duplicateNote(ctx, req.params.id, req.body));
  });
  app.use("/api", createWorkspaceNavigationRouter(ctx, broadcast));
  app.use("/api", createPersonalTasksRouter(ctx));
  app.use("/api", createDatabaseExtrasRouter(ctx));
  app.use("/api/notes", createDatabaseRouter(ctx));
  app.use("/api/notes", createExpenseRouter(ctx));
  app.get("/api/notes/:id", async (req, res) => {
    const note = await ctx.getNoteForRead(req.params.id, { yjsState: req.query.yjs === "1", known: req.query.known });
    if (req.query.opening !== "1" || req.query.yjs !== "1" || note.unchanged || note.expenseRedirect || note.expenseHomeId) return res.json(note);
    res.json({ ...note, openingData: await workspaceOpening(ctx, note) });
  });
  app.patch("/api/notes/:id", async (req, res) =>
    res.json(await ctx.updateNote(req.params.id, req.body)),
  );
  app.delete("/api/notes/:id", async (req, res) => {
    if (req.query.permanent === "1" || req.query.permanent === "true")
      return res.json(await ctx.permanentlyDeleteNote(req.params.id, req.query.onlyTrashed === "1"));
    res.json(await ctx.updateNote(req.params.id, { trashed: true }));
  });
  app.get("/api/trash/ids", (_req, res) => res.json(ctx.trashIds()));
  app.post("/api/trash/empty", async (req, res) => {
    const ids = [];
    const deleted = await ctx.emptyTrash(req.body?.expectedIds, id => ids.push(id));
    res.json({ deleted, ids });
  });
  app.post("/api/notes/:id/restore", async (req, res) =>
    res.json(
      req.body?.version_id
        ? await ctx.restoreVersion(req.params.id, req.body.version_id)
        : await ctx.updateNote(req.params.id, { trashed: false }),
    ),
  );
  app.get("/api/notes/:id/versions", (req, res) =>
    res.json(
      ctx.db
        .prepare(
          "SELECT id,note_id,title,created_at,label FROM versions WHERE note_id=? ORDER BY created_at DESC",
        )
        .all(req.params.id),
    ),
  );
  app.get("/api/notes/:id/versions/:version", async (req, res) => {
    const value = ctx.db
      .prepare(
        "SELECT id,note_id,title,content,created_at,label FROM versions WHERE id=? AND note_id=?",
      )
      .get(req.params.version, req.params.id);
    if (!value) return res.status(404).json({ error: "版本不存在" });
    let currentContent;
    try {
      const current = await ctx.getNoteForRead(req.params.id);
      currentContent = current?.content;
    } catch {}
    res.json({
      ...value,
      content: JSON.parse(value.content),
      ...(currentContent !== undefined ? { current_content: currentContent } : {}),
    });
  });
  app.post("/api/notes/:id/versions", async (req, res) => {
    const doc = await ctx.getDoc(req.params.id);
    await ctx.persistDocument(req.params.id, doc);
    res.json({
      id: ctx.addVersion(
        req.params.id,
        req.body.label || "手動版本",
        true,
        doc,
      ),
    });
  });
  app.get("/api/notes/:id/backlinks", (req, res) =>
    res.json(ctx.getBacklinks(req.params.id, req.query)),
  );
  app.use("/api", createGraphLayoutRouter(ctx));
  app.use("/api", createGraphRelationsRouter(ctx));
  app.use("/api", createBlockOperationsRouter(ctx));
  app.get("/api/graph", (req, res) => res.json(req.query.view === "scoped" ? graphView(ctx, req.query) : ctx.queryGraph(req.query)));
  app.get("/api/graph/search", (req, res) => res.json(searchGraph(ctx, req.query)));
  app.get("/api/graph/review", (req, res) => res.json(graphSemanticReview(ctx, req.query)));
  app.post("/api/graph/review", async (req, res) => res.json(await reviewSemanticPairs(ctx, req.body)));
  app.get("/api/graph/suggestions", (req, res) => res.json(graphSuggestions(ctx, req.query.note)));
  app.post("/api/graph/suggestions/dismiss", (req, res) => res.json(dismissGraphSuggestion(ctx, req.body.source, req.body.target)));
  app.delete("/api/graph/suggestions/dismiss", (req, res) => res.json(dismissGraphSuggestion(ctx, req.body.source, req.body.target, true)));
  app.get("/api/links/resolve", (req, res) => {
    const names = JSON.parse(String(req.query.names || "[]"));
    const resolved = [];
    for (const name of [...new Set(names.map(String))]) {
      const note =
        ctx.db
          .prepare("SELECT id,title FROM notes WHERE id=? AND trashed=0")
          .get(name) ||
        ctx.db
          .prepare(
            "SELECT n.id,n.title FROM note_aliases a JOIN notes n ON n.id=a.note_id WHERE a.title=? AND n.trashed=0 ORDER BY n.created_at LIMIT 1",
          )
          .get(name);
      if (note) resolved.push({ name, ...note });
    }
    res.json({ resolved });
  });
  app.get("/api/links", (_req, res) =>
    res.json(ctx.db.prepare("SELECT * FROM relations").all()),
  );
  app.post("/api/links", (req, res) =>
    res.status(201).json(ctx.createLink(req.body)),
  );
  app.patch("/api/links/:id", (req, res) =>
    res.json(ctx.updateLink(req.params.id, req.body)),
  );
  app.delete("/api/links/:id", (req, res) => {
    ctx.db.prepare("DELETE FROM relations WHERE id=?").run(req.params.id);
    broadcast("graph", { id: req.params.id, deleted: true });
    res.sendStatus(204);
  });
  app.get("/api/blocks/resolve", (req, res) => {
    const ids = JSON.parse(String(req.query.ids || "[]"));
    const noteId = typeof req.query.note_id === "string" ? req.query.note_id : "";
    const resolved = [];
    for (const id of new Set(ids.map(String))) {
      const found = ctx.resolveBlockReference(noteId, id);
      if (found) resolved.push({ id, blockId: found.blockId, noteId: found.noteId, title: found.title, label: blocksText(found.block.content).trim().slice(0, 100) });
    }
    res.json({ resolved });
  });
  app.get("/api/blocks/:id", async (req, res) => {
    const hint = typeof req.query.note_id === "string" ? req.query.note_id : "";
    const found = ctx.resolveBlockReference(hint, req.params.id);
    const noteId = found?.noteId || hint;
    if (!noteId) return res.status(404).json({ error: "區塊不存在" });
    const doc = await ctx.getDoc(noteId),
      content = await ctx.projectDocument(noteId, doc),
      block = locateBlock(content.blocks, found?.blockId || req.params.id);
    if (!block) return res.status(404).json({ error: "區塊不存在" });
    res.json({ note: ctx.getNote(noteId), block });
  });
  app.use("/api", createTransferRouter(ctx));
  const vaultSync = createVaultSync(ctx);
  app.use("/api", vaultSync.router);
  app.get("/attachments/:id/:name", (req, res) => {
    const file = ctx.db
      .prepare("SELECT * FROM attachments WHERE id=?")
      .get(req.params.id);
    if (!file) return res.status(404).end();
    res.set("Content-Security-Policy", "sandbox");
    res.set("X-Content-Type-Options", "nosniff");
    res.type(file.mime);
    res.sendFile(file.path, { root: join(ctx.dataDir, "attachments") });
  });
  if (existsSync(new URL("./html.mjs", import.meta.url))) {
    const module = await import("./html.mjs");
    app.use("/api/html", module.createHtmlRouter(ctx));
    ctx.previewApp = await module.createPreviewApp(ctx);
  }
  if (existsSync(new URL("./agent.mjs", import.meta.url))) {
    const module = await import("./agent.mjs");
    app.use("/api/agent", module.createAgentRouter(ctx));
  }
  if (existsSync(new URL("./courses.mjs", import.meta.url))) {
    const module = await import("./courses.mjs");
    if (module.createCourseRouter)
      app.use("/api/courses", module.createCourseRouter(ctx));
    if (ctx.previewApp && existsSync(new URL("./course-materials.mjs", import.meta.url))) {
      const materials = await import("./course-materials.mjs");
      ctx.previewApp.use(materials.createCoursePreviewRouter(ctx));
    }
  }
  if (existsSync(new URL("./mcp.mjs", import.meta.url))) {
    const module = await import("./mcp.mjs");
    if (module.createMcpRouter) app.use("/mcp", module.createMcpRouter(ctx));
    ctx.closeMcpClients = () => module.closeMcpClients?.(ctx);
  }
  app.use("/api", (req, res) => res.status(404).json({ error: "API 不存在" }));
  const dist = resolve(process.env.KANSO_DIST_DIR || "dist");
  if (existsSync(dist)) {
    app.use(
      "/assets",
      express.static(join(dist, "assets"), { maxAge: "1y", immutable: true }),
      (_req, res) => res.status(404).type("text").send("找不到此資源"),
    );
    app.get("/favicon.ico", (_req, res) =>
      res.type("image/svg+xml").sendFile(join(dist, "icon.svg")),
    );
    app.use(express.static(dist, { maxAge: 0 }));
    app.get("/{*path}", (_req, res) => res.sendFile(join(dist, "index.html")));
  } else
    app.get("/", (_req, res) =>
      res
        .type("text")
        .send("Kanso API is running. Open the Vite app on port 5173."),
    );
  app.use((error, req, res, _next) => {
    console.error(req.method, req.path, error.message);
    if (!res.headersSent)
      res.status(error.status || 400).json({ error: error.message, ...(error.detail ? {detail:error.detail} : {}) });
  });
  const sync = new Hocuspocus({
    debounce: 500,
    maxDebounce: 2000,
    quiet: true,
    async onAuthenticate({
      token: provided,
      documentName,
      context,
      requestHeaders,
    }) {
      if (token && !context?.local && !(provided && safeEqual(provided, token))) {
        const sessionId = parseCookies(requestHeaders?.get("cookie")).get(
          "kanso_session",
        );
        if (!sessionId || !ctx.validateSession(sessionId))
          throw new Error("請輸入工作區存取碼");
      }
      ctx.requireNote(documentName);
      return { authorized: true };
    },
    async onLoadDocument({ document, documentName }) {
      return ctx.loadDocument(documentName, document);
    },
    async onChange({ documentName, update }) {
      ctx.saveUpdate(documentName, update);
    },
    async onStoreDocument({ documentName, document }) {
      // A cancelled record can finish its last connection after permanent deletion.
      if (!ctx.db.prepare("SELECT 1 FROM notes WHERE id=?").get(documentName)) return;
      await ctx.persistDocument(documentName, document);
    },
  });
  ctx.attachSync(sync);
  await migrateBlockIdentities(ctx);
  const server = createServer(app),
    wss = new WebSocketServer({ noServer: true });
  server.on("upgrade", (req, socket, head) => {
    const events = req.url.split("?")[0] === "/api/events";
    if ((!events && !req.url.startsWith("/sync")) || !validOrigin(req.headers.origin, req.headers.host)) {
      socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
      return;
    }
    if (events && !authenticated(req)) {
      socket.end("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n");
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => {
      if (events) {
        eventClients.add(ws);
        const heartbeat = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.ping();
        }, 25000);
        ws.once("close", () => {
          clearInterval(heartbeat);
          eventClients.delete(ws);
        });
        ws.on("error", () => ws.terminate());
        ws.send(JSON.stringify({ event: "ready", data: {} }));
        return;
      }
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers))
        if (value)
          headers.set(key, Array.isArray(value) ? value.join(", ") : value);
      const safeUrl = new URL(req.url || "/sync", "http://127.0.0.1");
      const connection = sync.handleConnection(
        ws,
        new Request(safeUrl.toString(), { headers }),
      );
      ws.on("message", (data) =>
        connection.handleMessage(new Uint8Array(data)),
      );
      ws.on("close", (code, reason) =>
        connection.handleClose({ code, reason: reason.toString() }),
      );
      ws.on("pong", () => connection.touch());
    });
  });
  const { initializeGraphIndex } = await import("./course-graph.mjs");
  initializeGraphIndex(ctx);
  initializeGraphViews(ctx);
  await new Promise((resolve) => server.listen(port, host, resolve));
  let previewServer;
  if (ctx.previewApp)
    previewServer = await new Promise((resolve) => {
      const server = ctx.previewApp.listen(previewPort, host, () =>
        resolve(server),
      );
    });
  ctx.port = server.address().port;
  mcpAuthorization.initialize();
  if (previewServer) ctx.previewPort = previewServer.address().port;
  async function close() {
    await vaultSync.close();
    await ctx.closeImportUploads?.();
    await ctx.closeBackupExports?.();
    await ctx.closeMcpClients?.();
    const drained = new Promise((resolve) => {
      if (sync.getDocumentsCount() === 0) resolve();
      else
        sync.configuration.extensions.push({
          async afterUnloadDocument({ instance }) {
            if (instance.getDocumentsCount() === 0) resolve();
          },
        });
    });
    sync.closeConnections();
    for (const socket of wss.clients) socket.terminate();
    await ctx.releaseDocs();
    sync.flushPendingStores();
    await drained;
    await sync.hooks("onDestroy", { instance: sync });
    await new Promise((resolve) => wss.close(resolve));
    await new Promise((resolve) => server.close(resolve));
    if (previewServer)
      await new Promise((resolve) => previewServer.close(resolve));
    ctx.db.close();
  }
  return {
    app,
    ctx,
    server,
    sync,
    previewServer,
    close,
    port: server.address().port,
  };
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve("server/index.mjs")
) {
  const service = await startKanso({ seed: process.argv.includes("--demo") });
  console.log("Kanso listening on http://0.0.0.0:" + service.port);
  let stopping = false;
  for (const signal of ["SIGINT", "SIGTERM"])
    process.on(signal, async () => {
      if (stopping) return;
      stopping = true;
      await service.close();
      process.exit(0);
    });
}
