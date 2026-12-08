import { createBlockCopy, rewriteMarkdownText, rewriteHtmlText } from "./block-copy.mjs";
import { importPersonalTasks } from "./personal-tasks-backup.mjs";
import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import * as Y from "yjs";
import { existsSync, unlinkSync, statSync } from "node:fs";
import path from "node:path";
import { importAgentData } from "./agent-backup.mjs";
import { prepareCourseRestore } from "./course-backup.mjs";
import { archiveName } from "./backup-archive.mjs";

export function restoreWorkspaceBackup(ctx, entries, manifest, diskFiles, saveAttachment, settingKeys, origin) {
  if (!Array.isArray(manifest.notes) || !Array.isArray(manifest.notebooks)) throw new Error("備份清單格式不正確");
  const mapping = new Map(), attachmentIds = new Map(), notebooks = new Map([["inbox","inbox"]]);
  const created = [], writtenAttachments = [];
  const existingNotebooks = new Set(ctx.listNotebooks().map(book => book.id));
  const freshWorkspace = !ctx.db.prepare("SELECT 1 FROM notes LIMIT 1").get() && [...existingNotebooks].every(id => id === "inbox");
  const collectionKeys = new Set(["noteTemplates", "savedWorkspaces", "savedSearches"]);
  const settingIds = new Map();
  for (const key of collectionKeys) {
    const current = new Set((ctx.settings()[key] || []).map(item => item.id));
    for (const item of manifest.settings?.[key] || []) if (item.id) settingIds.set(item.id, current.has(item.id) ? randomUUID() : item.id);
  }
  const queries = {
    occupiedNote: ctx.db.prepare("SELECT 1 FROM notes WHERE id=?"),
    occupiedAttachment: ctx.db.prepare("SELECT 1 FROM attachments WHERE id=?"),
    attachmentMetadata: ctx.db.prepare("UPDATE attachments SET mime=?,extracted_text=?,extracted_at=?,extracted_locations=?,created_at=? WHERE id=?"),
    alias: ctx.db.prepare("INSERT OR IGNORE INTO note_aliases(title,note_id) VALUES (?,?)"),
    document: ctx.db.prepare("INSERT OR REPLACE INTO crdt_documents(note_id,state) VALUES (?,?)"),
    deleteVersions: ctx.db.prepare("DELETE FROM versions WHERE note_id=?"),
    stamp: ctx.db.prepare("UPDATE notes SET trashed=?,created_at=?,updated_at=?,trashed_by_parent=? WHERE id=?"),
    occupiedVersion: ctx.db.prepare("SELECT 1 FROM versions WHERE id=?"),
    occupiedRelation: ctx.db.prepare("SELECT 1 FROM relations WHERE id=?"),
    version: ctx.db.prepare("INSERT INTO versions(id,note_id,title,content,state,created_at,label) VALUES (?,?,?,?,?,?,?)"),
    relationStamp: ctx.db.prepare("UPDATE relations SET created_at=? WHERE id=?"),
  };
  function unique(rows, key, label) {
    const seen = new Set();
    for (const row of rows || []) {
      if (!row || typeof row[key] !== "string" || !row[key] || seen.has(row[key])) throw new Error("備份含有無效或重複的" + label);
      seen.add(row[key]);
    }
  }
  unique(manifest.notes,"id","筆記");
  unique(manifest.notebooks,"id","筆記本");
  unique(manifest.attachments,"id","附件");
  unique(manifest.versions,"id","版本");
  unique(manifest.courses?.sources,"id","教材來源");
  unique(manifest.courses?.mappings,"source_id","教材映射");
  const has = name => Object.hasOwn(diskFiles,name) || Object.hasOwn(entries,name);
  function requireEntry(name) {
    archiveName(name);
    if (!has(name)) throw new Error("備份缺少檔案：" + name);
  }
  for (const note of manifest.notes) {
    if (!["document","markdown","html","database","canvas"].includes(note.kind) || !note.content || typeof note.content !== "object")
      throw new Error("備份筆記格式不正確");
    mapping.set(note.id,queries.occupiedNote.get(note.id) ? randomUUID() : note.id);
  }
  for (const notebook of manifest.notebooks) if (notebook.id !== "inbox")
    notebooks.set(notebook.id, existingNotebooks.has(notebook.id) ? randomUUID() : notebook.id);
  for (const file of manifest.attachments || []) {
    requireEntry("attachments/" + archiveName(file.path));
    const actualSize = diskFiles["attachments/" + file.path] ? statSync(diskFiles["attachments/" + file.path]).size : entries["attachments/" + file.path].length;
    if (file.size != null && Number(file.size) !== actualSize) throw new Error("備份附件內容不完整：" + file.name);
    attachmentIds.set(file.id,queries.occupiedAttachment.get(file.id) ? randomUUID() : file.id);
  }
  const versionContent = new Map();
  for (const version of manifest.versions || []) versionContent.set(version.id,typeof version.content === "string" ? JSON.parse(version.content) : version.content);
  const occupiedBlocks = new Set();
  function collectBlockIds(blocks) {
    for (const block of blocks || []) { if (block.id) occupiedBlocks.add(block.id); collectBlockIds(block.children); }
  }
  for (const row of ctx.db.prepare("SELECT content FROM notes WHERE kind='document'").iterate())
    collectBlockIds(JSON.parse(row.content).blocks);
  const sourceOrigins = new Set(manifest.sourceOrigins || []);
  function portableNoteUrl(value) {
    const url = URL.parse(value, "http://kanso.local");
    if (!url) return null;
    const absolute = /^(?:https?:)?\/\//i.test(value);
    const kanso = url.protocol === "kanso:" && url.hostname === "note";
    if (!kanso && (absolute ? !sourceOrigins.has(url.origin) : !/^[/?]/.test(value))) return null;
    const page = kanso ? url.pathname.match(/^\/([^/]+)\/?$/) : url.pathname.match(/^\/notes\/([^/]+)\/?$/);
    let id;
    try { id = page ? decodeURIComponent(page[1]) : url.pathname === "/" ? url.searchParams.get("note") : null; }
    catch { return null; }
    if (!mapping.has(id)) return null;
    if (!absolute || url.origin === origin) return value;
    // Source-owned links follow the restored workspace in this tab or a new tab.
    const relative = value.replace(/^(?:https?:)?\/\/[^/?#]+/i, "");
    return relative.startsWith("/") ? relative : "/" + relative;
  }
  const copiedBlocks = createBlockCopy([
    ...manifest.notes,
    ...(manifest.versions || []).map(version => ({ id: version.note_id, content: versionContent.get(version.id) })),
  ], { allocate: ctx.id, noteIds: new Map([...mapping].filter(([before, after]) => before !== after)), preserveUnchangedAliases: true, mapNoteUrl: portableNoteUrl,
    replace: (owner, id) => mapping.get(owner) !== owner || occupiedBlocks.has(id) });
  for (const asset of manifest.htmlAssets || []) requireEntry("html-assets/" + archiveName(asset.note_id) + "/" + archiveName(asset.path));
  for (const row of manifest.courses?.files || []) if (!row.directory) requireEntry("course-files/" + archiveName(row.path.replace(/^\//,"")));
  for (const row of manifest.courses?.sources || []) JSON.parse(row.metadata || "{}");
  for (const row of manifest.courses?.edits || []) JSON.parse(row.content);
  const course = prepareCourseRestore(ctx,manifest.courses,entries,diskFiles,mapping);
  const aliases = manifest.aliases || [], aliasTargets = new Map();
  for (const note of manifest.notes) if (!aliasTargets.has(note.title)) aliasTargets.set(note.title,note.id);
  for (const alias of aliases) if (!aliasTargets.has(alias.title)) aliasTargets.set(alias.title,alias.note_id);
  const unchanged = [...mapping,...attachmentIds,...notebooks,...settingIds,...course.sourceIds].every(([oldId,newId]) => oldId===newId)
    && !course.changedPaths && !copiedBlocks.changed;
  function remapText(value) {
    return rewriteHtmlText(value, part => {
      part = part.replace(/\/attachments\/([^/?#\s"'<>]+)\//g,(all,id) => attachmentIds.has(id) ? "/attachments/"+attachmentIds.get(id)+"/" : all)
      .replace(/\[\[([^\]\n]+)\]\]/g,(all,target) => {
        const [reference,label]=target.split("|"), [name,anchor]=reference.split("#");
        const oldId=mapping.has(name.trim()) ? name.trim() : aliasTargets.get(name.trim()), newId=mapping.get(oldId);
        return oldId && oldId!==newId ? "[["+newId+(anchor ? "#"+anchor : "")+"|"+(label||name)+"]]" : all;
      });
      return course.rewrite(part);
    });
  }
  function remap(value, field = "", block = false, literal = false) {
    if (typeof value === "string") {
      if (literal || ["code", "formula", "expression", "type", "blockId", "block_id", "source_block", "target_block", "block"].includes(field)) return value;
      if (field === "markdown") return rewriteMarkdownText(value, remapText);
      if (mapping.has(value)) return mapping.get(value);
      if (attachmentIds.has(value)) return attachmentIds.get(value);
      if (notebooks.has(value)) return notebooks.get(value);
      if (settingIds.has(value)) return settingIds.get(value);
      if (course.sourceIds.has(value)) return course.sourceIds.get(value);
      return remapText(value);
    }
    if (field === "blockIdAliases") return value;
    if (Array.isArray(value)) return value.map(item => remap(item, field, block, literal));
    if (value && typeof value==="object") return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,block && key === "id" ? item : remap(item,key,key === "blocks" || block && key === "children",
      literal || key === "content" && value.type === "codeBlock" || key === "text" && value.styles?.code)]));
    return value;
  }
  const rewriteContent = (owner, content) => {
    if (unchanged && !sourceOrigins.size) return content;
    const copied = copiedBlocks.rewrite(owner, content);
    return unchanged ? copied : remap(copied);
  };
  function rewriteJson(owner, value) {
    const content = JSON.parse(value), rewritten = rewriteContent(owner, content);
    return isDeepStrictEqual(content, rewritten) ? value : JSON.stringify(rewritten);
  }
  function restoredState(key, owner, original, content) {
    if (mapping.get(owner) !== owner || !has(key)) return null;
    const state = Buffer.from(entries[key]);
    if (isDeepStrictEqual(original, content)) return state;
    // On a clean restore only source-origin URLs changed. Apply the same edit
    // to the archived document so reopening it cannot bring the old links back.
    if (!unchanged) return null;
    const doc = new Y.Doc();
    try {
      Y.applyUpdate(doc, state);
      ctx.writeContent(owner, doc, structuredClone(content));
      return Buffer.from(Y.encodeStateAsUpdate(doc));
    } finally { doc.destroy(); }
  }
  const restoredContent = new Map(manifest.notes.map(note => [note.id, rewriteContent(note.id, note.content)]));
  const graphLayoutPrefix = "graphLayout:";
  const folderId = id => notebooks.get(id) || (typeof id === "string" && id.startsWith("page-folder-")
    ? "page-folder-" + (mapping.get(id.slice(12)) || id.slice(12)) : id);
  function graphNodeId(id) {
    if (typeof id !== "string") return id;
    if (mapping.has(id)) return mapping.get(id);
    for (const prefix of ["graph:folder:", "folder-"])
      if (id.startsWith(prefix)) return prefix + folderId(id.slice(prefix.length));
    if (id.startsWith("coursehub:lesson:")) {
      const sourceId = id.slice("coursehub:lesson:".length);
      return "coursehub:lesson:" + (course.sourceIds.get(sourceId) || sourceId);
    }
    const range = /^graph:range:(.*):(\d+):(\d+)$/.exec(id);
    if (range) return "graph:range:" + folderId(range[1]) + ":" + range[2] + ":" + range[3];
    if (id.startsWith("range-")) return "range-" + graphNodeId(id.slice(6));
    const nearby = /^nearby-(-?\d+)-(.*)$/.exec(id);
    return nearby ? "nearby-" + nearby[1] + "-" + graphNodeId(nearby[2]) : id;
  }
  function graphLayoutKey(key) {
    let scope;
    try { scope = JSON.parse(key.slice(graphLayoutPrefix.length)); }
    catch { return key; }
    if (!Array.isArray(scope) || !["global", "nearby"].includes(scope[0])) return key;
    const next = scope.map((value, index) => index === 1 && scope[0] === "nearby" ? graphNodeId(value)
      : index === 3 && Array.isArray(value) ? value.map(item => ({
        ...item,
        ...(Object.hasOwn(item, "folder") && { folder: folderId(item.folder) }),
        ...(Object.hasOwn(item, "folderId") && { folderId: folderId(item.folderId) }),
        ...(Array.isArray(item.members) && { members: item.members.map(graphNodeId) }),
      })) : value);
    return isDeepStrictEqual(scope, next) ? key : graphLayoutPrefix + JSON.stringify(next);
  }
  try {
    ctx.db.transaction(() => {
      const workspaceInsert = ctx.db.prepare(freshWorkspace
        ? "INSERT INTO workspaces(id,name) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name"
        : "INSERT OR IGNORE INTO workspaces(id,name) VALUES (?,?)");
      for (const workspace of manifest.workspaces || []) workspaceInsert.run(workspace.id,workspace.name);
      for (const notebook of manifest.notebooks) {
        if (notebook.id==="inbox") {
          if (freshWorkspace) ctx.db.prepare("UPDATE notebooks SET workspace_id=?,name=?,icon=?,position=? WHERE id='inbox'")
            .run(notebook.workspace_id || "personal",notebook.name,notebook.icon === undefined ? "" : notebook.icon,notebook.position ?? 0);
          continue;
        }
        const exists=existingNotebooks.has(notebook.id);
        ctx.createNotebook({...notebook,id:notebooks.get(notebook.id),name:notebook.name+(exists ? "（匯入）":""),parent_id:null}, { restoring: true });
      }
      for (const notebook of manifest.notebooks)
        if (notebook.parent_id && notebooks.has(notebook.id))
          ctx.updateNotebook(notebooks.get(notebook.id),{parent_id:notebooks.get(notebook.parent_id)||null}, { restoring: true });
      for (const item of manifest.notes) created.push(ctx.createNote({...item,id:mapping.get(item.id),notebook_id:notebooks.get(item.notebook_id)||"inbox",parentPageId:null,parent_page_id:null,content:restoredContent.get(item.id),icon:remap(item.icon),cover:remap(item.cover)}, { restoring: true }));
      for (const item of manifest.notes) {
        const parent = item.parentPageId || item.parent_page_id;
        if(parent && mapping.has(parent)) ctx.db.prepare("UPDATE notes SET parent_page_id=? WHERE id=?").run(mapping.get(parent),mapping.get(item.id));
      }
      for (const file of manifest.attachments || []) {
        const entry="attachments/"+file.path;
        const saved=saveAttachment({...(diskFiles[entry] ? {path:diskFiles[entry]} : {buffer:Buffer.from(entries[entry])}),originalname:file.name,mimetype:file.mime},mapping.get(file.note_id),attachmentIds.get(file.id));
        writtenAttachments.push(path.join(ctx.dataDir,"attachments",saved.path));
        queries.attachmentMetadata.run(file.mime ?? saved.mime,file.extracted_text ?? null,file.extracted_at ?? null,file.extracted_locations ?? null,file.created_at ?? saved.created_at,saved.id);
      }
      for (const alias of aliases) if (mapping.has(alias.note_id))
        queries.alias.run(alias.title,mapping.get(alias.note_id));
      if (!Array.isArray(manifest.aliases)) for (const note of created) queries.alias.run(note.title, note.id);
      for (const original of manifest.notes) {
        const noteId=mapping.get(original.id);
        const key="documents/"+original.id+".bin";
        const state = restoredState(key, original.id, original.content, restoredContent.get(original.id));
        if (state) queries.document.run(noteId,state);
        if (Array.isArray(manifest.versions)) queries.deleteVersions.run(noteId);
        queries.stamp.run(original.trashed?1:0,original.created_at||new Date().toISOString(),original.updated_at||new Date().toISOString(),mapping.get(original.trashed_by_parent)||null,noteId);
        ctx.indexNote(noteId);
      }
      if (manifest.notionImports?.length) {
        const saveImport = ctx.db.prepare("INSERT OR REPLACE INTO notion_import_versions(note_id,source_id,source,local,block_ids) VALUES(?,?,?,?,?)");
        for (const row of manifest.notionImports) if (mapping.has(row.note_id))
          saveImport.run(mapping.get(row.note_id), row.source_id,
            rewriteJson(row.note_id,row.source),
            rewriteJson(row.note_id,row.local),
            JSON.stringify(JSON.parse(row.block_ids || "[]").map(id => copiedBlocks.blockId(row.note_id,id))));
      }
      for (const version of manifest.versions || []) {
        const noteId=mapping.get(version.note_id); if (!noteId) continue;
        const versionId=queries.occupiedVersion.get(version.id) ? randomUUID() : version.id;
        const original = versionContent.get(version.id), content = rewriteContent(version.note_id, original);
        const preserved = isDeepStrictEqual(original, content);
        const key="versions/"+version.id+".bin", state=restoredState(key,version.note_id,original,content);
        queries.version.run(versionId,noteId,version.title,preserved && typeof version.content === "string" ? version.content : JSON.stringify(content),state?Buffer.from(state):null,version.created_at,version.label ?? "");
      }
      if (manifest.htmlAssets && ctx.db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='html_assets'").get()) {
        const insert=ctx.db.prepare("INSERT OR REPLACE INTO html_assets(note_id,path,mime,data) VALUES (?,?,?,?)");
        for (const asset of manifest.htmlAssets) if (mapping.has(asset.note_id))
          insert.run(mapping.get(asset.note_id),asset.path,asset.mime,Buffer.from(entries["html-assets/"+asset.note_id+"/"+asset.path]));
      }
      for (const key of settingKeys) if (Object.hasOwn(manifest.settings||{},key)) {
        const value = rewriteContent("",manifest.settings[key]);
        if (key === "workspaceTreeOrder") {
          const order = { ...(ctx.settings().workspaceTreeOrder || {}) };
          for (const [parent, items] of Object.entries(manifest.settings[key] || {})) {
            const nextParent = folderId(parent);
            const nextItems = items.map(item => item.startsWith("note:") ? "note:" + (mapping.get(item.slice(5)) || item.slice(5))
              : item.startsWith("book:") ? "book:" + folderId(item.slice(5)) : item);
            order[nextParent] = [...new Set([...(order[nextParent] || []), ...nextItems])];
          }
          ctx.setSetting(key, order);
        } else if(key==="noteListOrder"){
          const order={...(ctx.settings().noteListOrder||{})};
          for(const [scope,ids] of Object.entries(manifest.settings[key]||{})){
            const suffix=scope.startsWith("notebook:")?scope.slice(9):"";
            const destination=suffix? "notebook:"+(notebooks.get(suffix)||(suffix.startsWith("page-folder-")&&mapping.has(suffix.slice(12))?"page-folder-"+mapping.get(suffix.slice(12)):suffix)):scope;
            order[destination]=[...new Set([...(order[destination]||[]),...ids.map(id=>mapping.get(id)).filter(Boolean)])];
          }
          ctx.setSetting(key,order);
        } else if(key==="archivedNotebookIds"){
          ctx.setSetting(key,[...new Set([...(ctx.settings()[key]||[]),...value])]);
        } else if (key === "workspaceTreeShortcuts") {
          const shortcuts = [...(ctx.settings()[key] || [])];
          for (const entry of value) if (!shortcuts.some(item => item.id === entry.id && item.viewId === entry.viewId)) shortcuts.push(entry);
          ctx.setSetting(key, shortcuts);
        } else ctx.setSetting(key,collectionKeys.has(key) ? [...(ctx.settings()[key] || []),...value] : value);
      }
      const readGraphLayout = ctx.db.prepare("SELECT value FROM settings WHERE key=?");
      for (const [key, positions] of Object.entries(manifest.settings || {})) if (key.startsWith(graphLayoutPrefix)) {
        const target = graphLayoutKey(key), existing = readGraphLayout.get(target)?.value;
        const imported = Object.fromEntries(Object.entries(positions).map(([id, point]) => [graphNodeId(id), point]));
        // Imported copies keep their coordinates; existing nodes keep the target workspace's layout.
        ctx.setSetting(target, { ...imported, ...(existing ? JSON.parse(existing) : {}) });
      }
      importAgentData(ctx,manifest.agent||{},new Map([...mapping,...attachmentIds,...course.sourceIds]));
      course.commit();
      importPersonalTasks(ctx,manifest.personalTasks || {},
        value => rewriteContent(value?.noteId || value?.note_id || "", value),
        id=>entries["documents/"+id+".bin"]);
      const remapGraphKey = key => typeof key !== "string" ? null
        : key.startsWith("note:") && mapping.has(key.slice(5)) ? "note:" + mapping.get(key.slice(5))
        : key.startsWith("course:") && course.sourceIds.has(key.slice(7)) ? "course:" + course.sourceIds.get(key.slice(7))
        : null;
      const dismiss = ctx.db.prepare("INSERT OR IGNORE INTO graph_suggestion_dismissals(source,target,created_at) VALUES(?,?,?)");
      for (const row of manifest.graphDismissals || []) {
        const source = remapGraphKey(row?.source), target = remapGraphKey(row?.target);
        if (source && target && source !== target) dismiss.run(...[source,target].sort(), row.created_at || new Date().toISOString());
      }
      for (let index=0;index<created.length;index++) {
        if (!Array.isArray(manifest.links)) ctx.refreshLinks(created[index].id);
        created[index]=ctx.getNote(created[index].id);
      }
      // The archive owns historical aliases and links; importing is not an edit.
      for (const link of manifest.links || []) if (mapping.has(link.source) && mapping.has(link.target)) {
        const relation=ctx.createLink({...link,id:link.id && !queries.occupiedRelation.get(link.id) ? link.id : undefined,source:mapping.get(link.source),target:mapping.get(link.target),
          source_block:copiedBlocks.blockId(link.source,link.source_block),target_block:copiedBlocks.blockId(link.target,link.target_block)}, { restoring: true });
        if (link.created_at) queries.relationStamp.run(link.created_at,relation.id);
      }
    })();
  } catch(error) {
    course.cleanup();
    for (const file of writtenAttachments) if (existsSync(file)) unlinkSync(file);
    throw error;
  }
  created.importSummary = { attachments: writtenAttachments.length };
  ctx.broadcast("workspace-restored", { count: created.length });
  return created;
}
