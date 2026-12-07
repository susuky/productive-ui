self.KANSO_OFFLINE_SHELL = {"cacheName":"kanso-app-v8","assets":["/assets/BlockEditor-B2UAaeyZ.css","/assets/BlockEditor-CQ_pE4Pv.js","/assets/FormattingMore-CSZuHVbM.js","/assets/HtmlPreview-BnL0Dziv.js","/assets/MarkdownEditor-BSoh6575.js","/assets/MarkdownEditor-CxCajPZW.js","/assets/MarkdownEditor-r3ZoSDov.css","/assets/TextPasteDialog-CSVBHc6U.js","/assets/agentMarkdown--aBimv6n.js","/assets/api-DJJbfzfk.js","/assets/block-editor~BlockEditor-CiO9GXZ2.js","/assets/block-editor~BlockEditor-vgPXbHGu.css","/assets/block-editor~BlockEditor~CanvasEditor-D7NtHV5r.js","/assets/block-editor~BlockEditor~DatabaseChart~DatabaseEditor~DatabaseFeed~DatabaseMap~main~AgentPa~2kxxxng5-D7r49YPi.js","/assets/block-editor~BlockEditor~DatabaseChart~DatabaseEditor~DatabaseFeed~DatabaseMap~main~AgentPa~k61v1iao-D92Kk58U.js","/assets/block-editor~BlockEditor~DatabaseChart~DatabaseEditor~DatabaseMap~main~GraphView~VersionCon~jovfw5mv-CNMredHZ.js","/assets/block-editor~BlockEditor~DatabaseEditor~main~GraphView~VersionContent~SecondaryNote~Expense~jkju0om4-B0iJ4uyv.js","/assets/block-editor~BlockEditor~DatabaseEditor~main~VersionContent~SecondaryNote~RecordProperties~~dbxn7r1y-CYkmx5i6.js","/assets/block-editor~index-Cwb9H5Wa.js","/assets/block-editor~main-aS-PX4oM.js","/assets/book-open-CMlTZsjh.js","/assets/braces-CKecgyvq.js","/assets/browser-D7Mk8aBf.js","/assets/browser-DmxMn5MQ.js","/assets/captureDraft-BuaWFlMs.js","/assets/check-C0T895AQ.js","/assets/chevron-left-D7Rb_gun.js","/assets/chevron-right-DZXmJ3Wr.js","/assets/code-editor~AgentPanel~index~offlineArchive~MarkdownEditor~HtmlEditor~CourseMaterials~htmlOffline-DDHyGtXr.js","/assets/code-editor~AgentPanel~offlineArchive~MarkdownEditor~CourseMaterials-DKBuh3mF.js","/assets/code-editor~AgentPanel~offlineArchive~MarkdownEditor~HtmlEditor~CourseMaterials-CD-LAiAb.js","/assets/code-editor~AgentPanel~offlineArchive~MarkdownEditor~HtmlEditor~CourseMaterials~htmlOffline-CEBzsZoy.js","/assets/code-editor~index~MarkdownEditor~HtmlEditor~CourseMaterials-4RPYMAk_.js","/assets/code-editor~main-CH6XMez1.js","/assets/code-xml-BGNk-39B.js","/assets/collab-B8Wn-Gd_.js","/assets/createLucideIcon-Br818Qnf.js","/assets/dist-9R7qeDOE.js","/assets/download-CyaEjw0n.js","/assets/durableDraftStore-CnjAIU0G.js","/assets/editor-context-menus-CP_DrG4s.css","/assets/excalidraw~BlockEditor~DatabaseChart~DatabaseEditor~DatabaseFeed~DatabaseMap~main~AgentPane~ifql1fgj-WuGpthq-.js","/assets/expenseNavigation-DmP7z7rq.js","/assets/file-text-C8HD4T9L.js","/assets/hash-BviOqzc3.js","/assets/index-D3c9ra-j.js","/assets/katex-Bv5fr4tV.css","/assets/katex.min-CaB4rKQU.js","/assets/main-BNEPE_cr.css","/assets/main-PpxWWAoG.js","/assets/markdownActions-BnOGL8S2.js","/assets/noteAppearance-MXvCpDrW.js","/assets/noteAttachment-CYznemCj.js","/assets/paperclip-CDDH-8on.js","/assets/pilcrow-CSl-m_ev.js","/assets/plus-79zIncrX.js","/assets/quote-CSo9Bprc.js","/assets/redo-2-DZZoPusT.js","/assets/rolldown-runtime-BEbyAHrr.js","/assets/sigma-B7xJ1wjK.js","/assets/sparkles-CCEt2jWt.js","/assets/src-UFbxIu69.js","/assets/table-2-CLGhTeXt.js","/assets/taskSync-DKmRIgC7.js","/assets/workspaceMembers-kL1JbAsX.js","/assets/x-g4qlHIDe.js","/assets/zoom-out-DQ60-OHZ.js"]};
const SESSION_CACHE = "kanso-session";
const LOCK_PATH = "/__session/locked";
let locked = caches.open(SESSION_CACHE).then(cache => cache.match(LOCK_PATH)).then(Boolean);
const authRequired = () => new Response(JSON.stringify({ error: "請輸入工作區存取碼", requiresAuth: true }), {
  status: 401, headers: { "Content-Type": "application/json" },
});
self.addEventListener("message", event => {
  if (event.data?.type !== "kanso:session-lock") return;
  const value = Boolean(event.data.locked);
  locked = Promise.resolve(value);
  event.waitUntil((async () => {
    const cache = await caches.open(SESSION_CACHE);
    if (value) await cache.put(LOCK_PATH, new Response("1"));
    else await cache.delete(LOCK_PATH);
    event.ports[0]?.postMessage({ locked: value });
  })());
});
const { cacheName: CACHE, assets: editorAssets } = self.KANSO_OFFLINE_SHELL || { cacheName: "kanso-app-dev", assets: [] };
const OFFLINE_CACHE = "kanso-offline-v1";
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(["/", "/index.html", "/icon.svg", "/manifest.webmanifest", ...editorAssets]);
  })());
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith("kanso-app-") && k !== CACHE)
              .map((k) => caches.delete(k)),
          ),
        ),
    ]),
  );
});
function remember(event, request, response) {
  if (response.ok && !request.headers.has("X-Kanso-Offline")) {
    const copy = response.clone();
    event.waitUntil(
      caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {}),
    );
  }
  return response;
}
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url),
    request = event.request;
  if (url.origin === self.location.origin && url.pathname === "/__capture/clients" && request.method === "GET") {
    event.respondWith(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clients =>
      new Response(JSON.stringify({ current: event.clientId, active: clients.map(client => client.id) }), {
        headers: { "Content-Type": "application/json" },
      })));
    return;
  }
  // Large imports must outlive a service worker fetch event.
  if (url.origin === self.location.origin && ((url.pathname === "/api/import" && request.method === "POST")
    || (/^\/api\/import\/uploads(?:\/|$)/.test(url.pathname) && ["POST", "PUT", "DELETE"].includes(request.method)))) return;
  if (url.origin === self.location.origin && (url.pathname.startsWith("/api/") || url.pathname.startsWith("/attachments/") || url.pathname.startsWith("/__share/") || url.pathname === "/mcp") && !/^\/api\/auth(?:\/|$)/.test(url.pathname) && !(url.pathname === "/api/capture/share" && request.method === "POST")) {
    event.respondWith((async () => {
      if (await locked) return authRequired();
      if (request.method === "GET" && url.pathname.startsWith("/attachments/")) {
        const local = await (await caches.open(OFFLINE_CACHE)).match(request);
        if (local?.headers.get("X-Kanso-Local-Attachment") === "1") return local;
      }
      const cacheable = request.method === "GET" && (/^\/api\/(bootstrap|notes|notebooks|graph|links|search|saved-searches|html)(\/|$)/.test(url.pathname) || url.pathname.startsWith("/attachments/"));
      try {
        const response = await fetch(request);
        if (await locked) return authRequired();
        return cacheable ? remember(event, request, response) : response;
      } catch (error) {
        if (await locked) return authRequired();
        if (cacheable) return (await offlineResponse(request)) || (await caches.match(request)) || new Response(
          JSON.stringify({ error: "這篇筆記尚未下載至此裝置" }),
          { status: 503, headers: { "Content-Type": "application/json" } });
        return new Response(JSON.stringify({ error: "目前無法連線，請稍後重試。", offline: true }), {
          status: 503, headers: { "Content-Type": "application/json" },
        });
      }
    })());
    return;
  }
  if (url.origin === self.location.origin && url.pathname === "/api/capture/share" && request.method === "POST") {
    event.respondWith((async () => {
      const form = await request.formData();
      const files = form.getAll("files").filter((value) => value instanceof File && value.name);
      const id = crypto.randomUUID();
      const prefix = "/__share/" + id + "/";
      const cache = await caches.open("kanso-share-drafts");
      const metadata = {
        title: String(form.get("title") || ""),
        text: String(form.get("text") || form.get("content") || ""),
        url: String(form.get("url") || ""),
        files: files.map((file, index) => ({
          index, name: file.name || "attachment", type: file.type, lastModified: file.lastModified || Date.now(),
        })),
      };
      await Promise.all(files.map((file, index) => cache.put(prefix + index, new Response(file, {
        headers: { "Content-Type": file.type || "application/octet-stream" },
      }))));
      await cache.put(prefix + "metadata", new Response(JSON.stringify(metadata), {
        headers: { "Content-Type": "application/json" },
      }));
      return Response.redirect(new URL("/capture?share=" + id, self.location.origin).href, 303);
    })());
    return;
  }
  if (url.origin !== self.location.origin && request.method === "GET" && ["image", "font"].includes(request.destination)) {
    event.respondWith(fetch(request).catch(async () => (await (await caches.open(OFFLINE_CACHE)).match(request)) || Response.error()));
    return;
  }
  if (
    url.origin !== self.location.origin ||
    request.method !== "GET" ||
    request.headers.has("range") ||
    url.pathname.startsWith("/sync") ||
    url.pathname.startsWith("/mcp") ||
    url.pathname.includes("/agent/") ||
    url.pathname === "/api/events"
  )
    return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname === "/favicon.ico") {
    // Old SPA fallbacks cached HTML here, causing Chrome to retry the icon indefinitely.
    event.respondWith((async () => {
      const isImage = response => response?.ok && response.headers.get("content-type")?.startsWith("image/");
      const cached = await caches.match("/icon.svg");
      if (isImage(cached)) return cached;
      const response = await fetch("/icon.svg");
      return isImage(response) ? response : new Response(null, { status: 204 });
    })().catch(() => new Response(null, { status: 204 })));
    return;
  }
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        // Earlier releases could cache the SPA document under a missing chunk URL.
        const isHtml = (response) => response.headers.get("content-type")?.includes("text/html");
        if (cached && !isHtml(cached)) return cached;
        return fetch(request).then((response) =>
          isHtml(response) ? response : remember(event, request, response),
        );
      }),
    );
    return;
  }
  event.respondWith(
    fetch(request)
      .then((response) => remember(event, request, response))
      .catch(
        async () =>
          (await (await caches.open(OFFLINE_CACHE)).match(request)) || (await caches.match(request)) ||
          (request.mode === "navigate"
            ? (await (await caches.open(OFFLINE_CACHE)).match("/index.html")) || await caches.match("/index.html")
            : Response.error()),
      ),
  );
});


async function offlinePacks() {
  const cache = await caches.open(OFFLINE_CACHE);
  const response = await cache.match("/__offline/index");
  return response ? response.json() : [];
}
const jsonResponse = data => new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } });
async function offlineResponse(request) {
  const url = new URL(request.url), cache = await caches.open(OFFLINE_CACHE);
  if (/^\/api\/(notes|search)$/.test(url.pathname)) {
    const packs = await offlinePacks(), byId = new Map();
    if (!packs.length) return null;
    for (const pack of packs) {
      const summaries = new Map((pack.notes || []).map(note=>[note.id,note]));
      const indexed = pack.searchIndexUrl ? await cache.match(pack.searchIndexUrl) : null;
      const source = indexed ? await indexed.json() : pack.notes || [];
      for (const note of source) if (note.id) byId.set(note.id,{...note,...summaries.get(note.id)});
    }
    const query = url.searchParams, term = (query.get("q") || query.get("query") || "").trim().toLocaleLowerCase();
    const notebookId = query.get("notebook_id"), notebookIds = new Set(notebookId ? [notebookId] : []);
    let parentPageId;
    if (notebookId) {
      const response = await cache.match("/api/notebooks");
      const notebooks = response ? await response.json() : [];
      parentPageId = notebookId.startsWith("page-folder-") ? notebookId.slice(12)
        : notebooks.find(book => book.id === notebookId)?.page?.id;
      // Physical notebook collections include their nested notebooks online.
      // Page-backed collections keep the same direct child-page scope.
      if (!parentPageId) for (const id of notebookIds)
        for (const book of notebooks) if (book.parent_id === id) notebookIds.add(book.id);
    }
    const terms = [...term.matchAll(/"([^"]+)"|(\S+)/g)].map(match => match[1] || match[2]);
    const tags = [...(query.get("tags") || "").split(","), query.get("tag") || ""].map(tag => tag.trim()).filter(Boolean);
    const selected = [...byId.values()].filter(note => {
      if (Boolean(note.trashed) !== (query.get("scope") === "trash" || query.get("trash") === "true")) return false;
      if (notebookId && (parentPageId ? note.parentPageId !== parentPageId : !notebookIds.has(note.notebook_id))) return false;
      if (query.get("scope") === "inbox" && note.notebook_id !== "inbox") return false;
      if ((query.get("scope") === "favorites" || query.get("favorite") === "true") && !note.favorite) return false;
      if (query.get("kind") && note.kind !== query.get("kind")) return false;
      if (!tags.every(tag => note.tags?.includes(tag))) return false;
      for (const [key, field, end] of [["created_after", "created_at", false], ["created_before", "created_at", true], ["updated_after", "updated_at", false], ["updated_before", "updated_at", true]]) {
        const value = query.get(key);
        if (value && (end ? String(note[field] || "").slice(0,10) > value : String(note[field] || "").slice(0,10) < value)) return false;
      }
      const attachment = query.get("attachment"), types = note.attachmentTypes || [];
      if (attachment === "any" && !types.length || attachment === "none" && types.length) return false;
      if (attachment === "pdf" && !types.includes("application/pdf")) return false;
      if (["image","audio","video"].includes(attachment) && !types.some(type => type.startsWith(attachment + "/"))) return false;
      if (attachment === "document" && !types.some(type => /^(application|text)\//.test(type))) return false;
      const source = query.get("source");
      if (source === "web" && !note.source_url || source === "local" && (note.source_url || note.source?.provider)) return false;
      if (source && !["web","local"].includes(source) && note.source?.provider !== source && !String(note.source_url || "").toLocaleLowerCase().includes(source.toLocaleLowerCase())) return false;
      const text = [note.title,note.excerpt,note.searchText,...(note.tags || [])].join(" ").toLocaleLowerCase();
      return terms.every(part => text.includes(part));
    });
    const phrase = terms.join(" "), sort = query.get("sort");
    const titleRank = note => {
      const title = String(note.title || "").toLocaleLowerCase();
      if (title === phrase) return 0;
      if (title.startsWith(phrase)) return 1;
      return title.includes(phrase) ? 2 : 3;
    };
    selected.sort((a, b) => {
      const rank = phrase ? titleRank(a) - titleRank(b) : 0;
      if (rank) return rank;
      if (sort === "title") return String(a.title).localeCompare(String(b.title));
      if (sort === "oldest") return String(a.updated_at).localeCompare(String(b.updated_at));
      const field = sort === "created" ? "created_at" : "updated_at";
      return String(b[field]).localeCompare(String(a[field]));
    });
    const offset = Math.max(0,Number(query.get("offset")) || 0), limit = Math.max(1,Number(query.get("limit")) || 100);
    return jsonResponse({ notes: selected.slice(offset,offset+limit).map(note => {
      const { searchText, attachmentTypes, ...summary } = note;
      const at = term ? String(searchText || "").toLocaleLowerCase().indexOf(terms[0] || term) : -1;
      if (at >= 0) summary.match_excerpt = searchText.slice(Math.max(0,at-60),at+180);
      return summary;
    }), total: selected.length, offline: true });
  }
  if (url.pathname === "/api/bootstrap") {
    const response = await cache.match(request) || await caches.match(request);
    if (!response) return null;
    const bootstrap = await response.json(), byId = new Map();
    for (const pack of await offlinePacks()) for (const note of pack.notes || []) if (note.id) {
      const { searchText, attachmentTypes, ...summary } = note; byId.set(note.id,summary);
    }
    if (byId.size) {
      bootstrap.notes = [...byId.values()];
      bootstrap.counts = { ...bootstrap.counts, all: byId.size, pages: byId.size, inbox: bootstrap.notes.filter(note => note.notebook_id === "inbox").length };
    }
    return jsonResponse(bootstrap);
  }
  if (/^\/api\/html\/[^/]+\/preview$/.test(url.pathname)) {
    const response = await cache.match(url.pathname);
    if (response) return jsonResponse({ ...await response.json(), offline: true });
  }
  const exact = await cache.match(request);
  if (exact) return exact;
  if (/^\/api\/notes\/[^/]+$/.test(url.pathname)) {
    const snapshot = url.searchParams.get("yjs") === "1";
    const packed = await cache.match(url.pathname + (snapshot ? "?yjs=1" : ""));
    if (packed) return packed;
    // Opening bundles contain the same complete note snapshot. Offline reads omit
    // the online-only bundle flag; keep the note ID and snapshot query exact.
    if (snapshot) return await caches.match(url.pathname + "?yjs=1&opening=1");
  }
  if (/^\/api\/notes\/[^/]+\/database-context$/.test(url.pathname))
    return await cache.match(url.pathname);
  return null;
}
