import { courseGraphProjection, graphRevision } from "./course-graph.mjs";
import { graphTerms, graphStatement } from "./graph-index.mjs";
import { graphConcepts, graphExcerpt, graphPlainText, graphNoteText, graphNotePassages } from "./graph-concepts.mjs";
import { semanticIndex, semanticSuggestions, semanticReview, semanticReviewContext, semanticSourceCurrent, initializeSemanticIndex } from "./graph-semantic.mjs";
import { courseStore } from "./courses.mjs";
import { shortSearchToken } from "./short-search.mjs";
const snapshots = new WeakMap();
const collator = new Intl.Collator("zh-Hant");
// Time and routine planning words describe the act of taking notes, not their subject.
const genericSuggestionWords = new Set([
  "今天", "昨天", "明天", "本週", "這週", "下週", "週末", "下次",
  "想到", "想法", "問題", "記錄", "紀錄", "整理", "計畫", "回顧", "檢查",
]);
const parse = (value, fallback = {}) => { try { return JSON.parse(value); } catch { return fallback; } };
export function initializeGraphViews(ctx) {
  initializeSemanticIndex(ctx);
  overview(ctx);
  snapshot(ctx);
}
function snapshot(ctx) {
  const version = graphRevision(ctx), old = snapshots.get(ctx);
  if (old?.version === version) return old;
  const rows = graphStatement(ctx.db, "SELECT id,title,kind,notebook_id,tags,source_url FROM notes INDEXED BY notes_graph_listing WHERE trashed=0").all();
  const placeholders = new Map(graphStatement(ctx.db, "SELECT note_id,placeholder FROM notion_nav_pages WHERE placeholder IS NOT NULL").all().map((row) => [row.note_id, row.placeholder]));
  const byId = new Map(rows.map((row) => [row.id, { ...row, title: row.title === "Untitled" ? placeholders.get(row.id) || row.title : row.title, tags: parse(row.tags, []) }]));
  const edges = graphStatement(ctx.db, "SELECT r.* FROM relations r JOIN notes a ON a.id=r.source JOIN notes b ON b.id=r.target WHERE a.trashed=0 AND b.trashed=0").all();
  const projection = courseGraphProjection(ctx);
  for (const node of projection.nodes) {
    const existing = byId.get(node.id);
    byId.set(node.id, existing ? { ...node, ...existing, title: node.title, course: node.course, virtual: false } : node);
  }
  const keys = new Set(edges.map((edge) => edge.source + "\0" + edge.target + "\0" + edge.type));
  for (const edge of projection.edges) if (!keys.has(edge.source + "\0" + edge.target + "\0" + edge.type)) edges.push(edge);
  const nodes = [...byId.values()].sort((a, b) => collator.compare(a.title, b.title) || a.id.localeCompare(b.id));
  const graph = { nodes, edges, relationTypes: [...new Set(["related", "references", "prerequisite", "explains", "example_of", "depends_on", ...edges.map((edge) => edge.type)])] };
  const metadata = { total: nodes.length, tags: [...new Set(nodes.flatMap((node) => node.tags || []))].sort(),
    hasCourses: nodes.some((node) => node.course), relationTypes: graph.relationTypes };
  const value = { version, graph, byId, metadata };
  snapshots.set(ctx, value);
  return value;
}
// Search the existing full-text indexes and saved titles, returning identities. The graph
// stays small even when a match occurs near the end of a long document.
function graphTextMatches(ctx, query) {
  const q = String(query || "").trim().toLocaleLowerCase();
  if (!q) return null;
  const short = shortSearchToken(q), db = ctx.db;
  if (short) ctx.prepareShortSearch();
  const phrase = '"' + q.replaceAll('"', '""') + '"';
  const notes = short
    ? graphStatement(db, "SELECT n.id FROM notes_short_fts f JOIN notes n ON n.rowid=f.rowid WHERE notes_short_fts MATCH ? AND n.trashed=0 AND (instr(lower(n.title),?) OR instr(lower(n.search_text),?))").all(short, q, q)
    : graphStatement(db, "SELECT note_id AS id FROM notes_fts WHERE notes_fts MATCH ?").all(phrase);
  const sources = short
    ? graphStatement(db, "SELECT c.id FROM course_short_fts f JOIN course_sources c ON c.rowid=f.rowid WHERE course_short_fts MATCH ? AND (instr(lower(c.title),?) OR instr(lower(c.content),?))").all(short, q, q)
    : graphStatement(db, "SELECT id FROM course_sources_fts WHERE course_sources_fts MATCH ?").all(phrase);
  const aliases = graphStatement(db,
    "SELECT a.note_id AS id FROM note_aliases a JOIN notes n ON n.id=a.note_id WHERE n.trashed=0 AND instr(lower(a.title),?)").all(q);
  return { notes: new Set([...notes, ...aliases].map(row => row.id)), sources: new Set(sources.map(row => row.id)) };
}
function filtered(ctx, graph, query) {
  const q = String(query.q || "").trim().toLocaleLowerCase(), matches = graphTextMatches(ctx, q);
  return graph.nodes.filter((node) => (!q || node.title.toLocaleLowerCase().includes(q) || matches.notes.has(node.id) || matches.sources.has(node.course?.sourceId)) &&
    (!query.kind || (query.kind === "coursehub" ? Boolean(node.course) : node.kind === query.kind)) &&
    (!query.notebook_id || node.notebook_id === query.notebook_id) &&
    (!query.tag || node.tags?.includes(query.tag)));
}

const summaries = new WeakMap();
function overview(ctx) {
  const revision = graphRevision(ctx), previous = summaries.get(ctx);
  if (previous?.revision === revision) return previous.value;
  const db = ctx.db;
  const counts = graphStatement(db, "SELECT notebook_id,count(*) AS count FROM notes INDEXED BY notes_graph_listing WHERE trashed=0 GROUP BY notebook_id").all();
  const projection = courseGraphProjection(ctx);
  const books = new Map(graphStatement(db, "SELECT id,name,parent_id FROM notebooks").all().map((book) => [book.id, book]));
  for (const node of projection.nodes) if (!books.has(node.notebook_id))
    books.set(node.notebook_id, { id: node.notebook_id, name: node.course.title, parent_id: node.course.id ? "coursehub-library" : null });
  const roots = new Map();
  function root(id) {
    if (roots.has(id)) return roots.get(id);
    let book = books.get(id);
    const seen = new Set();
    while (book?.parent_id && !seen.has(book.parent_id) && books.has(book.parent_id)) {
      seen.add(book.id); book = books.get(book.parent_id);
    }
    roots.set(id, book);
    return book;
  }
  const buckets = new Map();
  function bucket(id) {
    const book = root(id);
    if (!book) return;
    let value = buckets.get(book.id);
    if (!value) { value = { book, count: 0, notebooks: [], virtual: [] }; buckets.set(book.id, value); }
    return value;
  }
  for (const row of counts) {
    const group = bucket(row.notebook_id);
    if (!group) return;
    group.count += row.count; group.notebooks.push(row.notebook_id);
  }
  for (const node of projection.nodes) if (node.virtual) {
    const group = bucket(node.notebook_id);
    if (!group) return;
    group.count++; group.virtual.push(node);
  }
  const total = [...buckets.values()].reduce((sum, group) => sum + group.count, 0);
  if (total <= 24) return;
  const courseNodes = new Map(projection.nodes.map((node) => [node.id, node]));
  const nodes = [], groupIds = new Map();
  const single = graphStatement(db, "SELECT id,title,kind,notebook_id,tags,source_url FROM notes WHERE trashed=0 AND notebook_id IN (SELECT value FROM json_each(?)) LIMIT 1");
  for (const { book, count, notebooks, virtual } of buckets.values()) {
    if (count > 1) {
      const id = "graph:folder:" + book.id;
      nodes.push({ id, title: book.name, kind: "document", tags: [], notebook_id: book.id, virtual: true, cluster: { folder: book.id, count } });
      groupIds.set(book.id, id);
    } else {
      const raw = virtual[0] || single.get(JSON.stringify(notebooks));
      if (!raw) continue;
      const note = virtual[0] || { ...raw, tags: parse(raw.tags, []) };
      const course = courseNodes.get(note.id);
      nodes.push(course ? { ...note, title: course.title, course: course.course } : note);
      groupIds.set(book.id, note.id);
    }
  }
  nodes.sort((a,b) => collator.compare(a.title,b.title));
  const edges = new Map(), relationTypes = new Set(["related", "references", "prerequisite", "explains", "example_of", "depends_on"]);
  const visibleById = new Map(nodes.map((node) => [node.id,node]));
  let relationCount = 0;
  const relationCounts = {};
  function add(sourceBook, targetBook, type, count = 1, original) {
    relationTypes.add(type);
    relationCount += count;
    relationCounts[type] = (relationCounts[type] || 0) + count;
    const source = groupIds.get(root(sourceBook)?.id), target = groupIds.get(root(targetBook)?.id);
    if (!source || !target || source === target) return;
    if (!visibleById.get(source)?.cluster && !visibleById.get(target)?.cluster) {
      if (original) edges.set(original.id,original);
      return;
    }
    const key = source + "\0" + target + "\0" + type, old = edges.get(key);
    if (old) old.count += count;
    else edges.set(key, { id: "graph:bundle:" + edges.size, source, target, type, label: "", derived: true, count });
  }
  for (const edge of graphStatement(db, "SELECT a.notebook_id AS source,b.notebook_id AS target,r.type,count(*) AS count FROM relations r JOIN notes a INDEXED BY notes_graph_identity ON a.id=r.source JOIN notes b INDEXED BY notes_graph_identity ON b.id=r.target WHERE a.trashed=0 AND b.trashed=0 GROUP BY a.notebook_id,b.notebook_id,r.type").all())
    add(edge.source,edge.target,edge.type,edge.count);
  const singles = nodes.filter((node) => !node.cluster).map((node) => node.id);
  if (singles.length > 1) {
    const picked = JSON.stringify(singles);
    for (const edge of graphStatement(db, "SELECT * FROM relations WHERE source IN (SELECT value FROM json_each(?)) AND target IN (SELECT value FROM json_each(?))").all(picked,picked))
      edges.set(edge.id,edge);
  }
  const ids = [...new Set(projection.edges.flatMap((edge) => [edge.source,edge.target]))];
  const notebookById = new Map(graphStatement(db, "SELECT n.id,n.notebook_id FROM json_each(?) item JOIN notes n INDEXED BY notes_graph_identity ON n.id=item.value AND n.trashed=0").all(JSON.stringify(ids)).map((row) => [row.id,row.notebook_id]));
  for (const node of projection.nodes) if (!notebookById.has(node.id)) notebookById.set(node.id,node.notebook_id);
  const stored = graphStatement(db, "SELECT 1 FROM relations WHERE source=? AND target=? AND type=? LIMIT 1");
  for (const edge of projection.edges) if (!stored.get(edge.source,edge.target,edge.type))
    add(notebookById.get(edge.source),notebookById.get(edge.target),edge.type,1,edge);
  const tags = new Set(graphStatement(db, "SELECT DISTINCT item.value AS tag FROM notes n INDEXED BY notes_graph_listing,json_each(n.tags) item WHERE n.trashed=0").all().map((row) => row.tag));
  for (const node of projection.nodes) if (node.virtual) for (const tag of node.tags) tags.add(tag);
  const value = { total, tags: [...tags].sort(), hasCourses: Boolean(projection.nodes.length), relationTypes: [...relationTypes],
    scoped: true, visibleCount: total, relationCount, relationCounts, nodes, edges: [...edges.values()] };
  summaries.set(ctx, { revision, value });
  return value;
}

/** Small graph responses for the visible folder; full exports retain the original graph API. */
export function graphView(ctx, query = {}) {
  if (!["q", "kind", "notebook_id", "tag", "root", "folder", "direct", "limit", "offset"].some((key) => query[key])) {
    const summary = overview(ctx);
    if (summary) return summary;
  }
  const { graph, metadata } = snapshot(ctx);
  let picked = filtered(ctx, graph, query);
  if (query.root) {
    const levels = new Map([[String(query.root), 0]]), neighbors = new Map();
    for (const edge of graph.edges) for (const [a, b, direction] of [[edge.source, edge.target, 1], [edge.target, edge.source, -1]]) {
      const rows = neighbors.get(a) || []; rows.push({ id: b, direction }); neighbors.set(a, rows);
    }
    let frontier = [...levels.keys()];
    for (let hop = 1; hop <= Math.max(1, Math.min(3, Number(query.depth) || 1)); hop++) {
      const next = [];
      for (const id of frontier) for (const neighbor of neighbors.get(id) || []) if (!levels.has(neighbor.id)) {
        levels.set(neighbor.id, (Math.sign(levels.get(id)) || neighbor.direction) * hop);
        next.push(neighbor.id);
      }
      frontier = next;
    }
    picked = picked.filter((node) => levels.has(node.id));
    const ids = new Set(picked.map((node) => node.id));
    const edges = graph.edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target));
    const relationCounts = {};
    for (const edge of edges) relationCounts[edge.type] = (relationCounts[edge.type] || 0) + 1;
    return { ...metadata, searchFiltered: true, levels: Object.fromEntries(picked.map(node => [node.id, levels.get(node.id)])), scoped: false, visibleCount: picked.length, relationCount: edges.length, relationCounts, nodes: picked, edges };
  }
  const books = new Map(graphStatement(ctx.db, "SELECT id,name,parent_id FROM notebooks").all().map((book) => [book.id, book]));
  for (const node of graph.nodes) if (node.course && !books.has(node.notebook_id)) books.set(node.notebook_id,
    { id: node.notebook_id, name: node.course.title, parent_id: node.course.id ? "coursehub-library" : null });
  if (!books.has("coursehub-library")) books.set("coursehub-library", { id: "coursehub-library", name: "Course Hub" });
  const lineage = (node) => {
    const result = [], seen = new Set();
    let book = books.get(node.notebook_id);
    while (book && !seen.has(book.id)) { seen.add(book.id); result.push(book); book = books.get(book.parent_id); }
    return result;
  };
  const folder = String(query.folder || "");
  if (folder) picked = picked.filter((node) => lineage(node).some((book) => book.id === folder));
  const direct = query.direct === "true" || query.direct === true;
  if (direct) picked = picked.filter((node) => folder ? node.notebook_id === folder : !lineage(node).length);
  const offset = Math.max(0, Number(query.offset) || 0), limit = Math.max(0, Number(query.limit) || 0);
  if (limit) picked = picked.slice(offset, offset + limit);
  const visibleCount = picked.length;
  let nodes = picked;
  const memberGroup = new Map();
  if (picked.length > 24) {
    nodes = [];
    const buckets = new Map();
    for (const node of picked) {
      const path = lineage(node);
      const index = folder ? path.findIndex((book) => book.id === folder) : path.length;
      const group = index > 0 ? path[index - 1] : undefined;
      const id = !limit ? group?.id || "" : "";
      const bucket = buckets.get(id) || { book: group, rows: [] }; bucket.rows.push(node); buckets.set(id, bucket);
    }
    const addGroup = (id, title, rows, scope) => {
      nodes.push({ id, title, kind: "document", tags: [], notebook_id: scope.folder || "", virtual: true,
        cluster: { ...scope, count: rows.length } });
      for (const row of rows) memberGroup.set(row.id, id);
    };
    for (const [id, { book, rows }] of buckets) {
      if (id && rows.length > 1) {
        addGroup("graph:folder:" + id, book.name, rows, { folder: id });
      } else if (rows.length <= 24) {
        nodes.push(...rows);
      } else {
        const size = Math.max(20, Math.ceil(rows.length / 20));
        for (let at = 0; at < rows.length; at += size) {
          const batch = rows.slice(at, at + size);
          const first = batch[0].title || "未命名", last = batch.at(-1).title || "未命名";
          addGroup("graph:range:" + folder + ":" + (offset + at) + ":" + size,
            first === last ? first : first.slice(0, 28) + " — " + last.slice(0, 28), batch,
            { folder, direct: direct || !limit, offset: offset + at, limit: size });
        }
      }
    }
  }
  const pickedIds = new Set(picked.map((node) => node.id));
  const includedEdges = graph.edges.filter((edge) => pickedIds.has(edge.source) && pickedIds.has(edge.target));
  const relationCount = includedEdges.length, relationCounts = {};
  for (const edge of includedEdges) relationCounts[edge.type] = (relationCounts[edge.type] || 0) + 1;
  const ids = new Set(nodes.map((node) => node.id)), bundled = new Map();
  for (const edge of graph.edges) {
    const source = memberGroup.get(edge.source) || edge.source, target = memberGroup.get(edge.target) || edge.target;
    if (!ids.has(source) || !ids.has(target) || source === target) continue;
    if (source === edge.source && target === edge.target) { bundled.set(edge.id, edge); continue; }
    const key = source + "\0" + target + "\0" + edge.type;
    const old = bundled.get(key);
    if (old) old.count++;
    else bundled.set(key, { id: "graph:bundle:" + bundled.size, source, target, type: edge.type, label: "", derived: true, count: 1 });
  }
  return { ...metadata, searchFiltered: true, scoped: true, visibleCount, relationCount, relationCounts, nodes, edges: [...bundled.values()] };
}

export function searchGraph(ctx, query = {}) {
  const { graph, byId } = snapshot(ctx);
  const q = String(query.q || "").trim().toLocaleLowerCase();
  const exactAliases = new Set(q ? graphStatement(ctx.db,
    "SELECT note_id FROM note_aliases WHERE lower(title)=?").all(q).map(row => row.note_id) : []);
  const rank = node => node.title.toLocaleLowerCase() === q ? 0 : exactAliases.has(node.id) ? 1 : 2;
  const nodes = filtered(ctx, graph, { q }).filter((node) => !node.virtual || node.course?.sourceId)
    .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title, "zh-Hant"))
    .slice(0, 30);
  const current = byId.get(String(query.include || ""));
  if (current && !nodes.some((node) => node.id === current.id)) nodes.unshift(current);
  return { nodes };
}

export function graphSuggestions(ctx, id) {
  const state = snapshot(ctx), source = state.byId.get(String(id));
  if (!source || (source.virtual && !source.course?.sourceId)) return { nodes: [] };
  const db = ctx.db, sourceId = source.course?.sourceId || "";
  const own = graphStatement(db, "SELECT title,body FROM graph_search WHERE rowid IN (SELECT rowid*2 FROM notes WHERE id=? UNION ALL SELECT rowid*2+1 FROM course_sources WHERE id=?)").all(source.id, sourceId);
  const noteText = graphStatement(db, "SELECT kind,CASE WHEN kind IN ('html','document','database') THEN content ELSE NULL END AS content,substr(search_text,1,12000) AS text FROM notes WHERE id=?");
  const courseText = graphStatement(db, "SELECT substr(content,1,12000) AS text FROM course_sources WHERE id=?");
  const readMaterial = (kind, id) => {
    const row = (kind === "source" ? courseText : noteText).get(id);
    const content = row?.content ? parse(row.content) : {};
    const text = row?.content ? graphNoteText(row.kind, content, row.text) : graphPlainText(row?.text);
    const passages = graphNotePassages(row?.kind, content);
    return { text, passages };
  };
  const modelCandidates = semanticSuggestions(ctx, state, source);
  const modelAvailable = semanticSourceCurrent(ctx, source);
  const sourceMaterial = readMaterial(sourceId ? "source" : "note", sourceId || source.id);
  // A newly created note's placeholder has no subject to recommend.
  const sourceTitle = /^(?:未命名(?:筆記)?|untitled)$/i.test(source.title.trim()) ? "" : source.title;
  const sourceText = [sourceTitle, sourceMaterial.text].filter(Boolean).join(" · ");
  const sourceConcepts = graphConcepts(sourceText);
  const titleConcepts = graphConcepts(sourceTitle);
  const titleSubjects = titleConcepts.filter(concept => concept.weight === 1);
  const titleSpecifics = titleConcepts.filter(concept => concept.weight >= 3);
  const titleWords = new Set(graphTerms(sourceTitle));
  const topic = graphTerms(sourceTitle.match(/^(?:\d+\s*[-–—.]\s*)?([^:：]{2,24})[:：]/)?.[1] || "");
  const focus = topic.length ? topic : [...titleWords].slice(0, 1);
  const courseContext = new Map();
  for (const edge of state.graph.edges) {
    if (!["同一影片", "來源影片"].includes(edge.label)) continue;
    const parent = state.byId.get(edge.target);
    if (parent?.course) courseContext.set(edge.source, { title: parent.title, terms: new Set(graphTerms(parent.title)) });
  }
  const words = new Set([...titleWords, ...own.flatMap((row) => (row.body || "").split(" ").filter(Boolean))]);
  if (!words.size) return { nodes: modelCandidates };
  const count = graphStatement(db, "SELECT count(*) AS n FROM graph_search").get().n;
  const occurrences = graphStatement(db, "SELECT count(*) AS n FROM graph_search WHERE graph_search MATCH ?");
  const quote = (word) => '"' + word.replaceAll('"', '""') + '"';
  const weighted = [...words].filter(word => !genericSuggestionWords.has(word)).slice(0, 100).map((word) => ({ word, count: occurrences.get(quote(word)).n }))
    .filter((item) => item.count > 1).map((item) => ({ ...item, weight: Math.log(1 + count / item.count) }))
    .sort((a, b) => Number(titleWords.has(b.word)) - Number(titleWords.has(a.word)) || b.weight - a.weight).slice(0, 24);
  if (!weighted.length) return { nodes: modelCandidates };
  const existing = new Set([source.id]);
  for (const edge of state.graph.edges) {
    if (edge.source === source.id) existing.add(edge.target);
    if (edge.target === source.id) existing.add(edge.source);
  }
  const sourceKey = suggestionKey(source);
  const dismissed = new Set(graphStatement(db, "SELECT CASE WHEN source=? THEN target ELSE source END AS target FROM graph_suggestion_dismissals WHERE source=? OR target=?").all(sourceKey, sourceKey, sourceKey).map(row => row.target));
  const sources = new Map(state.graph.nodes.filter((node) => node.course?.sourceId).map((node) => [node.course.sourceId, node]));
  const expression = weighted.map(({ word }) => quote(word)).join(" OR ");
  const found = graphStatement(db, "SELECT owner_kind,owner_id,title,body FROM graph_search WHERE graph_search MATCH ? ORDER BY bm25(graph_search,0,0,5,1) LIMIT 160").all(expression);
  // Search the other collection as well so a large course cannot crowd personal notes out of retrieval.
  const crossQuery = source.course
    ? "SELECT owner_kind,owner_id,title,body FROM graph_search WHERE graph_search MATCH ? AND owner_kind='note' AND owner_id NOT IN (SELECT note_id FROM course_material_notes) ORDER BY bm25(graph_search,0,0,5,1) LIMIT 80"
    : "SELECT owner_kind,owner_id,title,body FROM graph_search WHERE graph_search MATCH ? AND owner_kind='source' ORDER BY bm25(graph_search,0,0,5,1) LIMIT 80";
  found.push(...graphStatement(db, crossQuery).all(expression));
  const candidates = new Map();
  for (const row of found) {
    const node = row.owner_kind === "source" ? sources.get(row.owner_id) : state.byId.get(row.owner_id);
    if (!node || existing.has(node.id) || dismissed.has(suggestionKey(node)) || (node.virtual && !node.course?.sourceId)) continue;
    const targetWords = new Set((row.title + " " + row.body).split(" ").filter(Boolean));
    const common = weighted.filter(({ word }) => targetWords.has(word));
    const shared = sourceConcepts.filter(concept => targetWords.has(concept.label));
    const specific = shared.some(concept => concept.weight >= 3);
    const semantic = specific || shared.length >= 2 && shared.reduce((sum, concept) => sum + concept.weight, 0) >= 3;
    if (!semantic && common.length < 2 && (common[0]?.weight || 0) < 4.5) continue;
    if (modelAvailable && Boolean(node.course) !== Boolean(source.course) && !semantic && semanticSourceCurrent(ctx, node)) continue;
    const targetTitle = new Set(row.title.split(" ").filter(Boolean));
    const anchors = common.filter(({ word }) => titleWords.has(word));
    const subject = anchors.reduce((sum, item) => sum + item.weight * (targetTitle.has(item.word) ? 6 : 3), 0);
    const detail = common.filter(({ word }) => !titleWords.has(word)).slice(0, 5).reduce((sum,item) => sum + item.weight, 0) * 0.5;
    const context = courseContext.get(node.id);
    const targetTitleConcepts = graphConcepts(node.title + " " + (context?.title || ""));
    if (titleSpecifics.length && !titleSpecifics.some(concept => targetWords.has(concept.label) || context?.terms.has(concept.label))) continue;
    const targetSubjects = targetTitleConcepts.filter(concept => concept.weight === 1);
    if (titleSubjects.length && targetSubjects.length && !titleSubjects.some(concept => targetSubjects.some(target => target.label === concept.label)) &&
      !titleSpecifics.some(concept => targetTitleConcepts.some(target => target.label === concept.label))) continue;
    const topicInText = topic.some((word) => targetWords.has(word));
    const topicInTitle = topic.some((word) => targetTitle.has(word));
    const topicInContext = topic.some((word) => context?.terms.has(word));
    const subjectDetails = anchors.filter(({ word }) => !topic.includes(word))
      .filter(({ word }, _, items) => !items.some((item) => item.word !== word && item.word.includes(word)));
    if (!semantic && topic.length && common.length < 3 && !topicInText && !topicInContext) continue;
    if (!semantic && topic.length && !topicInTitle && !topicInContext && subjectDetails.length < 2) continue;
    const focusInTitle = focus.some((word) => targetTitle.has(word));
    const focusInContext = focus.some((word) => context?.terms.has(word));
    const conceptScore = semantic ? shared.reduce((sum, concept) => sum + concept.weight * (titleWords.has(concept.label) ? 5 : 2), 0) : 0;
    const score = (subject + detail + conceptScore) / Math.sqrt(Math.max(4, Math.min(24, targetWords.size))) *
      ((!topic.length && focusInTitle) || focusInContext ? 2 : 1);
    const previous = candidates.get(node.id);
    if (!previous || score > previous.score) candidates.set(node.id, { node, row, common, score, shared: semantic ? shared : [],
      contextTitle: topicInContext && !topicInText ? context.title : "" });
  }
  const matches = [...candidates.values()].sort((a, b) => b.score - a.score || collator.compare(a.node.title, b.node.title));
  const crossMatches = matches.filter(({ node }) => Boolean(node.course) !== Boolean(source.course));
  const cross = crossMatches.filter((item) => item.score >= crossMatches[0].score * 0.65).slice(0, 3);
  const chosen = new Set(modelCandidates.map(node => node.id));
  const remainingCross = cross.filter(({ node }) => !chosen.has(node.id)).slice(0, Math.max(0, 4 - modelCandidates.length));
  const selected = [...remainingCross, ...matches.filter(({ node }) => !chosen.has(node.id) && Boolean(node.course) === Boolean(source.course)).slice(0, Math.max(0, 6 - modelCandidates.length - remainingCross.length))];
  const lexical = selected.map(({ node, row, common, shared, contextTitle }) => {
    const material = readMaterial(row.owner_kind, row.owner_id);
    const text = node.title + " · " + material.text;
    const targetConcepts = graphConcepts(text);
    const concepts = shared.filter(concept => targetConcepts.some(target => target.label === concept.label))
      .sort((a, b) => b.weight - a.weight || Number(titleWords.has(b.label)) - Number(titleWords.has(a.label))).slice(0, 3);
    const words = common.slice(0, 3).map(({ word }) => word);
    const terms = concepts.length ? concepts.map(concept => targetConcepts.find(target => target.label === concept.label).term) : words;
    const evidence = graphExcerpt(text, terms, material.passages);
    const sourceEvidence = graphExcerpt(sourceText, concepts.length ? concepts.map(concept => concept.term) : words, sourceMaterial.passages);
    if (!evidence || !sourceEvidence) return null;
    return { ...node, reason: (concepts.length ? concepts.map(concept => concept.label) : words).join("、"),
      relationType: concepts.length ? "concept" : "related", concepts: concepts.map(concept => concept.label),
      sourceEvidence, evidence: contextTitle ? contextTitle + " · " + evidence : evidence };
  }).filter(Boolean);
  return { nodes: [...modelCandidates, ...lexical].slice(0, 6) };
}

export function graphSemanticReview(ctx, query) { return semanticReview(ctx, snapshot(ctx), query); }

export async function reviewSemanticPairs(ctx, input) {
  const pairs = input?.pairs;
  if (!Array.isArray(pairs) || !pairs.length || pairs.length > 50 || !["accept", "dismiss"].includes(input.action))
    throw Object.assign(new Error("請選擇 1 至 50 組關聯"), { status: 400 });
  const index = semanticIndex(ctx);
  if (!index) throw Object.assign(new Error("尚無語義關聯建議"), { status: 404 });
  const results = [], seen = new Set(), materialized = new Map();
  const state = snapshot(ctx), review = semanticReviewContext(ctx, state);
  for (const item of pairs) {
    const note = String(item?.note || ""), course = String(item?.course || "");
    const key = note + "\0" + course;
    const pair = index.byPair.get(key);
    const match = pair && !seen.has(key) && review.resolve(pair);
    if (!match) { results.push({ note, course, status: "changed" }); continue; }
    seen.add(key);
    try {
      if (input.action === "dismiss") {
        const [a, b] = ["note:" + note, "course:" + course].sort();
        graphStatement(ctx.db, "INSERT INTO graph_suggestion_dismissals(source,target,created_at) VALUES(?,?,?) ON CONFLICT(source,target) DO NOTHING").run(a, b, new Date().toISOString());
        ctx.broadcast?.("graph", { source: note, target: match.course.id });
      } else {
        let target = materialized.get(course);
        if (!target) {
          target = match.course.virtual ? (await courseStore(ctx).importNote(course)).id : match.course.id;
          materialized.set(course, target);
        }
        ctx.createLink({ source: note, target, type: "related", label: "語義關聯", evidence: { source: pair.noteEvidence, target: pair.courseEvidence, concepts: [] } });
      }
      results.push({ note, course, status: "done" });
    } catch (error) {
      results.push({ note, course, status: "error", error: error.message });
    }
  }
  return { results };
}

function suggestionKey(node) {
  return node.course?.sourceId ? "course:" + node.course.sourceId : "note:" + node.id;
}
export function dismissGraphSuggestion(ctx, sourceId, targetId, undo = false) {
  const state = snapshot(ctx), source = state.byId.get(String(sourceId)), target = state.byId.get(String(targetId));
  if (!source || !target || source.id === target.id || [source, target].some(node => node.virtual && !node.course?.sourceId))
    throw Object.assign(new Error("找不到這組筆記"), { status: 404 });
  const [a, b] = [suggestionKey(source), suggestionKey(target)].sort();
  if (undo) graphStatement(ctx.db, "DELETE FROM graph_suggestion_dismissals WHERE source=? AND target=?").run(a, b);
  else graphStatement(ctx.db, "INSERT INTO graph_suggestion_dismissals(source,target,created_at) VALUES(?,?,?) ON CONFLICT(source,target) DO NOTHING").run(a, b, new Date().toISOString());
  ctx.broadcast?.("graph", { source: source.id, target: target.id });
  return { dismissed: !undo };
}
