import { installRenderedEvents } from "./html-rendered-events.mjs";
import { parse, parseFragment } from "parse5";
import { linkedFile, pageAssets, finishAssets, prepareAssetImports } from "./html-structure-assets.mjs";
import { nativeInteraction } from "./html-interaction-source.mjs";
import { childrenOf, contains, textOf, argsOf, memberName, syntaxNodes, scriptStructure } from "./html-script-syntax.mjs";
import { blockSelectors, sourceSelector } from "./html-structure-selectors.mjs";
import { cssLanguage } from "@codemirror/lang-css";

export function prepareSourceAsset(source, filename) {
  const kind = /\.css$/i.test(filename) ? "css" : "js";
  if (prepareAssetImports(source, kind) === "js") scriptStructure(source, /\.[cm]?tsx?$/i.test(filename));
}

const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);
const HIDDEN = new Set([
  "script",
  "style",
  "meta",
  "link",
  "head",
  "title",
  "base",
]);


const INLINE = new Set(["a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "del", "em", "i", "ins", "kbd", "mark", "q", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var", "wbr"]);
const TEXT_CONTAINERS = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "td", "th", "blockquote", "figcaption", "summary", "legend", "label", "button", "pre", "div", ...INLINE]);
const UNSAFE_TEXT_CHILDREN = new Set(["script", "style", "input", "select", "textarea", "iframe", "canvas", "svg", "video", "audio", "table", "object", "embed"]);
const descendants = (node) => (node.childNodes || []).flatMap((child) => [child, ...descendants(child)]);
const plainText = (node) => node.nodeName === "#text" ? node.value : HIDDEN.has(node.tagName) ? "" : (node.childNodes || []).map(plainText).join("");
const isTextEditable = (node) => TEXT_CONTAINERS.has(node.tagName) && !VOID.has(node.tagName) && !(node.childNodes || []).some((child) => child.tagName && !INLINE.has(child.tagName) && child.tagName !== "img") && !descendants(node).some((child) => UNSAFE_TEXT_CHILDREN.has(child.tagName)) && (!descendants(node).some(child => child.tagName === "img") || Boolean(plainText(node).trim()));

const sourceTrees = new Map();
export function sourceTree(source) {
  if (sourceTrees.has(source)) return sourceTrees.get(source);
  const document = parse(source, { sourceCodeLocationInfo: true });
  const nodes = [];
  const raw = new Map();
  const visit = (node, parent = null, depth = 0) => {
    const loc = node.sourceCodeLocation;
    let nextParent = parent;
    let nextDepth = depth;
    if (node.tagName && loc?.startTag) {
      const id = `n${loc.startOffset}`;
      const attrs = Object.fromEntries(
        (node.attrs || []).map((a) => [a.name, a.value]),
      );
      const textNodes = (node.childNodes || []).filter(
        (n) => n.nodeName === "#text" && n.sourceCodeLocation,
      );
      const parts = textNodes.filter((n) => n.value.trim());
      if (!parts.length && textNodes.length) parts.push(textNodes[0]);
      const direct = parts[0];
      const info = {
        id,
        tag: node.tagName,
        start: loc.startOffset,
        end: loc.endOffset,
        openEnd: loc.startTag.endOffset,
        closeStart: loc.endTag?.startOffset ?? loc.endOffset,
        parent,
        depth,
        attrs,
        text: direct?.value || "",
        textContent: plainText(node),
        editable: isTextEditable(node),
        ...(parts.length > 1 && { textParts: parts.map((part) => part.value) }),
        label: `${node.tagName}${attrs.id ? `#${attrs.id}` : ""}${attrs.class ? `.${attrs.class.trim().split(/\s+/).slice(0, 2).join(".")}` : ""}`,
        hidden: HIDDEN.has(node.tagName),
      };
      nodes.push(info);
      raw.set(id, { node, loc, parts, info });
      nextParent = id;
      nextDepth = depth + 1;
    }
    for (const child of node.childNodes || [])
      visit(child, nextParent, nextDepth);
    if (node.content) visit(node.content, nextParent, nextDepth);
  };
  visit(document);
  const result = { nodes, raw };
  sourceTrees.set(source, result);
  if (sourceTrees.size > 6) sourceTrees.delete(sourceTrees.keys().next().value);
  return result;
}

export function applyEdits(source, edits) {
  let result = source;
  for (const { from, to, insert } of [...edits].sort(
    (a, b) => b.from - a.from,
  )) {
    result = result.slice(0, from) + insert + result.slice(to);
  }
  return result;
}

export const escapeText = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
const escapeAttribute = (value) => escapeText(value).replace(/"/g, "&quot;");

function attributeEdit(source, raw, name, value) {
  if (!/^[a-zA-Z_:][a-zA-Z0-9_.:\-]*$/.test(name))
    throw new Error("屬性名稱無效");
  const old = raw.loc.attrs?.[name.toLowerCase()];
  if (old)
    return {
      from: old.startOffset,
      to: old.endOffset,
      insert: value === null ? "" : `${name}="${escapeAttribute(value)}"`,
    };
  const open = source.slice(
    raw.loc.startTag.startOffset,
    raw.loc.startTag.endOffset,
  );
  const at = raw.loc.startTag.endOffset - (open.endsWith("/>") ? 2 : 1);
  return {
    from: at,
    to: at,
    insert: value === null ? "" : ` ${name}="${escapeAttribute(value)}"`,
  };
}

function checkInputRange(attrs) {
  if (!["range", "number"].includes(attrs.type)) return;
  const number = value => value != null && String(value).trim() !== "" ? Number(value) : null;
  const min = number(attrs.min) ?? (attrs.type === "range" ? 0 : null);
  const max = number(attrs.max) ?? (attrs.type === "range" ? 100 : null);
  const value = number(attrs.value), step = attrs.step === "any" ? null : number(attrs.step);
  if ([min, max, value, step].some(value => value != null && !Number.isFinite(value))) throw new Error("範圍請填入數字。");
  if (min != null && max != null && min > max) throw new Error("最大值須大於或等於最小值。");
  if (value != null && (min != null && value < min || max != null && value > max)) throw new Error("預設值須介於最小值與最大值之間。");
  if (step != null && step <= 0) throw new Error("每次增減須大於 0。");
}


function cleanEditedMarkup(value) {
  const markup = String(value ?? "");
  const fragment = parseFragment(markup, { sourceCodeLocationInfo: true });
  const edits = [];
  const visit = (node) => {
    for (const attr of node.attrs || []) {
      if (["data-kanso-node", "data-kanso-editable", "data-kanso-empty", "data-kanso-editing", "data-kanso-source", "data-kanso-visual-key", "data-kanso-visual-created"].includes(attr.name)) {
        const loc = node.sourceCodeLocation?.attrs?.[attr.name];
        if (loc) edits.push({ from: loc.startOffset, to: loc.endOffset, insert: "" });
      }
    }
    for (const child of node.childNodes || []) visit(child);
  };
  visit(fragment);
  return applyEdits(markup, edits);
}

export function newBlock(operation) {
  const text = escapeText(operation.text ?? "");
  const withBreaks = text.replace(/\r?\n/g, "<br>");
  switch (operation.block) {
    case "html": return cleanEditedMarkup(operation.html ?? "");
    case "paragraph": return `<p>${withBreaks || "新段落"}</p>`;
    case "heading": {
      const level = Math.max(1, Math.min(6, Number(operation.level) || 2));
      return `<h${level}>${text || "新標題"}</h${level}>`;
    }
    case "list": {
      const tag = operation.ordered ? "ol" : "ul";
      const items = Array.isArray(operation.items) ? operation.items : String(operation.text || "新項目").split(/\r?\n/);
      return `<${tag}>${items.map((item) => `<li>${escapeText(item)}</li>`).join("")}</${tag}>`;
    }
    case "image": return `<figure><img src="${escapeAttribute(operation.src || "")}" alt="${escapeAttribute(operation.alt || "")}" style="max-width: 100%; height: auto;">${operation.caption ? `<figcaption>${escapeText(operation.caption)}</figcaption>` : ""}</figure>`;
    case "quote": return `<blockquote><p>${withBreaks || "引用內容"}</p></blockquote>`;
    case "divider": return "<hr>";
    case "table": {
      const rows = Math.max(1, Math.min(30, Number(operation.rows) || 3));
      const columns = Math.max(1, Math.min(12, Number(operation.columns) || 2));
      const heading = `<thead><tr>${Array.from({ length: columns }, (_, index) => `<th scope="col">欄位 ${index + 1}</th>`).join("")}</tr></thead>`;
      const body = `<tbody>${Array.from({ length: rows - 1 }, () => `<tr>${"<td>內容</td>".repeat(columns)}</tr>`).join("")}</tbody>`;
      return `<table>${heading}${body}</table>`;
    }
    case "link": return `<p><a href="${escapeAttribute(operation.href || "")}"${operation.noteId ? ' data-kanso-note="' + escapeAttribute(operation.noteId) + '"' : ""}>${text || "連結"}</a></p>`;
    case "callout": return `<aside style="padding: 16px 20px; border-inline-start: 4px solid currentColor; background: color-mix(in srgb, currentColor 5%, transparent);"><p>${withBreaks || "重點筆記"}</p></aside>`;
    case "details": return `<details open><summary>${escapeText(operation.title || "展開閱讀")}</summary><p>${withBreaks || "補充內容"}</p></details>`;
    default: throw new Error("請選擇要新增的內容");
  }
}

function blockTarget(target, raw) {
  let result = target;
  while (result.info.parent) {
    const parent = raw.get(result.info.parent);
    if (!parent) break;
    if (INLINE.has(result.node.tagName) || ["td", "th", "tr", "tbody", "thead", "tfoot", "caption", "li"].includes(result.node.tagName) || (result.node.tagName === "img" && parent.node.tagName === "figure"))
      result = parent;
    else break;
  }
  return result;
}


function mappedPosition(position, edits, beforeInsertions = false) {
  let shift = 0;
  for (const edit of edits) {
    if (edit.from < edit.to && edit.from <= position && position < edit.to) return null;
    if (edit.to < position || (edit.to === position && (edit.from < edit.to || !beforeInsertions)))
      shift += edit.insert.length - (edit.to - edit.from);
  }
  return position + shift;
}

function nodeMapping(before, after, edits, relocations = [], retained = new Map()) {
  const next = sourceTree(after).raw;
  return Object.fromEntries(sourceTree(before).nodes.map((node) => {
    const moved = relocations.find((range) => node.start >= range.from && node.end <= range.to);
    const position = retained.has(node.id) ? retained.get(node.id)
      : moved ? (moved.start ?? mappedPosition(moved.at, edits, true) + (moved.offset || 0)) + (mappedPosition(node.start - moved.from, moved.edits || []) ?? 0) : mappedPosition(node.start, edits);
    const candidate = position == null ? null : next.get("n" + position);
    const sameKind = candidate && (candidate.info.tag === node.tag || retained.has(node.id));
    return [node.id, sameKind ? candidate.info.id : null];
  }));
}

export function mapSourceNodes(before, after, edits) {
  return nodeMapping(before, after, edits);
}

export function rebaseNodeId(oldSource, newSource, id, edits) {
  if (!id) return null;
  const original = sourceTree(oldSource);
  const previous = original.raw.get(id)?.info;
  if (!previous) return null;
  if (oldSource === newSource) return id;
  if (edits) return nodeMapping(oldSource, newSource, edits)[id] ?? null;
  if (!previous.attrs.id || original.nodes.filter((node) => node.attrs.id === previous.attrs.id).length !== 1) return null;
  const candidates = sourceTree(newSource).nodes.filter((node) => node.attrs.id === previous.attrs.id && node.tag === previous.tag);
  return candidates.length === 1 ? candidates[0].id : null;
}

function lessonData(raw) {
  const script = [...raw.values()].find((item) => item.node.tagName === "script" && item.info.attrs.id === "lesson-data");
  if (!script) return null;
  try {
    const data = JSON.parse(script.info.text);
    return Array.isArray(data.exercises) ? { script, data } : null;
  } catch { return null; }
}

function lessonDataEdit(script, data) {
  return {
    from: script.loc.startTag.endOffset,
    to: script.loc.endTag?.startOffset ?? script.loc.endOffset,
    insert: JSON.stringify(data).replaceAll("<", "\\u003c"),
  };
}

function syncExerciseText(source, target, raw, edits) {
  const lesson = lessonData(raw);
  if (!lesson) return;
  let container = target;
  while (container) {
    for (const exercise of lesson.data.exercises) {
      const prompt = container.info.attrs.id === "prompt-" + exercise.id;
      const label = container.node.tagName === "label" ? container.info.attrs.for : "";
      const suffix = label?.startsWith(exercise.id + "-") ? label.slice(exercise.id.length + 1) : "";
      const index = /^\d+$/.test(suffix) ? Number(suffix) : -1;
      if (!prompt && !(index >= 0 && index < (exercise.options?.length || 0))) continue;
      const start = container.loc.startTag.endOffset;
      const end = container.loc.endTag?.startOffset ?? container.loc.endOffset;
      const inside = edits.filter((edit) => edit.from >= start && edit.to <= end)
        .map((edit) => ({ ...edit, from: edit.from - start, to: edit.to - start }));
      const html = applyEdits(source.slice(start, end), inside);
      const readable = (node) => node.tagName === "br" ? "\n" : node.nodeName === "#text" ? node.value : (node.childNodes || []).map(readable).join("");
      const text = readable(parseFragment(html));
      if (prompt) exercise.prompt = text;
      else exercise.options[index] = text;
      edits.push(lessonDataEdit(lesson.script, lesson.data));
      return;
    }
    container = raw.get(container.info.parent);
  }
}

const PHRASING = new Set([...INLINE, "img", "input", "button", "select", "textarea", "output", "picture", "svg", "canvas", "audio", "video"]);
const RESTRICTED_CHILDREN = {
  ul: new Set(["li", "script", "template"]), ol: new Set(["li", "script", "template"]), menu: new Set(["li", "script", "template"]),
  dl: new Set(["dt", "dd", "div", "script", "template"]),
  table: new Set(["caption", "colgroup", "thead", "tbody", "tfoot", "tr", "script", "template"]),
  thead: new Set(["tr", "script", "template"]), tbody: new Set(["tr", "script", "template"]), tfoot: new Set(["tr", "script", "template"]),
  tr: new Set(["td", "th", "script", "template"]), colgroup: new Set(["col", "template"]),
  select: new Set(["option", "optgroup"]), optgroup: new Set(["option"]),
  picture: new Set(["source", "img"]), head: HIDDEN, html: new Set(["head", "body"]),
};
const REQUIRED_PARENT = { li: new Set(["ul", "ol", "menu"]), dt: new Set(["dl"]), dd: new Set(["dl"]), tr: new Set(["table", "thead", "tbody", "tfoot"]), td: new Set(["tr"]), th: new Set(["tr"]), thead: new Set(["table"]), tbody: new Set(["table"]), tfoot: new Set(["table"]), colgroup: new Set(["table"]), col: new Set(["colgroup"]), option: new Set(["select", "optgroup"]), optgroup: new Set(["select"]) };
function acceptsChild(parent, child) {
  const tag = parent?.node.tagName;
  if (REQUIRED_PARENT[child] && !REQUIRED_PARENT[child].has(tag)) return false;
  if (!tag) return true;
  if (VOID.has(tag)) return false;
  if (RESTRICTED_CHILDREN[tag]) return RESTRICTED_CHILDREN[tag].has(child);
  if (INLINE.has(tag) || /^(p|h[1-6]|pre|summary|legend)$/.test(tag)) return PHRASING.has(child);
  return !["html", "head", "body"].includes(child);
}

function moveDestination(target, destination, position, raw) {
  let moving = target, anchor = destination;
  let placement = position || "before";
  let parent = placement === "inside" ? anchor : raw.get(anchor.info.parent);
  while (!acceptsChild(parent, moving.node.tagName)) {
    if (REQUIRED_PARENT[moving.node.tagName]) {
      const next = raw.get(moving.info.parent);
      if (!next) throw new Error("請把這項內容移到同類型的區域");
      moving = next;
    } else {
      if (placement === "inside") placement = "after";
      else {
        const next = raw.get(anchor.info.parent);
        if (!next) throw new Error("請選擇可放入內容的位置");
        anchor = next;
      }
    }
    parent = placement === "inside" ? anchor : raw.get(anchor.info.parent);
  }
  return { moving, anchor, placement };
}


function tableStructure(target, raw) {
  const entries = [...raw.values()];
  const nearestTable = (entry) => {
    for (let item = entry; item; item = raw.get(item.info.parent))
      if (item.node.tagName === "table") return item;
    return null;
  };
  const table = nearestTable(target);
  if (!table) throw new Error("請選取表格或儲存格");
  const rows = entries.filter((entry) => entry.node.tagName === "tr" && nearestTable(entry) === table);
  const grid = rows.map(() => []), cells = [];
  for (let row = 0; row < rows.length; row++) {
    const group = rows[row].node.parentNode;
    let groupEnd = row + 1;
    while (groupEnd < rows.length && rows[groupEnd].node.parentNode === group) groupEnd++;
    let column = 0;
    for (const entry of entries.filter((item) => ["th", "td"].includes(item.node.tagName) && item.info.parent === rows[row].info.id)) {
      while (grid[row][column]) column++;
      const colspan = Math.max(1, Math.min(1000, Number(entry.info.attrs.colspan) || 1));
      const rawSpan = entry.info.attrs.rowspan;
      const toEnd = rawSpan != null && Number(rawSpan) === 0;
      const rowspan = toEnd ? groupEnd - row : Math.max(1, Math.min(groupEnd - row, Number(rawSpan) || 1));
      const cell = { entry, row, column, colspan, rowspan, toEnd, group };
      cells.push(cell);
      for (let r = row; r < row + rowspan; r++)
        for (let c = column; c < column + colspan; c++) grid[r][c] = cell;
      column += colspan;
    }
  }
  return { table, rows, grid, cells, width: Math.max(0, ...grid.map((row) => row.length)) };
}

function tableEdits(source, target, raw, operation) {
  const { table, rows, grid, cells, width } = tableStructure(target, raw);
  const edits = [], relocations = [];
  const spanEdit = (cell, name, size) => attributeEdit(source, cell.entry, name, size > 1 ? String(size) : null);
  const containing = rows.findIndex((row) => row.loc.startOffset <= target.loc.startOffset && row.loc.endOffset >= target.loc.endOffset);
  const bodyRows = rows.map((row, index) => ({ row, index })).filter(({ row }) => row.node.parentNode?.tagName !== "thead" && row.node.parentNode?.tagName !== "tfoot");
  const rowIndex = containing >= 0 ? containing : bodyRows.at(-1)?.index ?? rows.length - 1;
  const selectedCell = cells.find((cell) => cell.entry.loc.startOffset <= target.loc.startOffset && cell.entry.loc.endOffset >= target.loc.endOffset);
  if (operation.kind === "add-column" || operation.kind === "delete-column") {
    if (!rows.length) throw new Error("先新增一列，再調整欄位");
    const requested = Number.isInteger(operation.index) ? operation.index
      : selectedCell ? selectedCell.column + (operation.kind === "add-column" ? selectedCell.colspan - 1 : 0) : width - 1;
    const index = Math.max(0, Math.min(Math.max(0, width - 1), requested));
    const boundary = index + 1;
    const changed = new Set();
    for (let r = 0; r < rows.length; r++) {
      if (operation.kind === "delete-column") {
        const cell = grid[r][index];
        if (!cell || changed.has(cell)) continue;
        changed.add(cell);
        edits.push(cell.colspan > 1 ? spanEdit(cell, "colspan", cell.colspan - 1)
          : { from: cell.entry.loc.startOffset, to: cell.entry.loc.endOffset, insert: "" });
      } else {
        const cell = grid[r][boundary - 1];
        if (cell && cell === grid[r][boundary]) {
          if (!changed.has(cell)) { changed.add(cell); edits.push(spanEdit(cell, "colspan", cell.colspan + 1)); }
          continue;
        }
        const following = cells.find((item) => item.row === r && item.column >= boundary);
        const at = following?.entry.loc.startOffset ?? rows[r].loc.endTag?.startOffset ?? rows[r].loc.endOffset;
        const header = rows[r].node.parentNode?.tagName === "thead" || cells.filter((item) => item.row === r).every((item) => item.entry.node.tagName === "th");
        edits.push({ from: at, to: at, insert: header ? '<th scope="col">欄位</th>' : "<td>內容</td>" });
      }
    }
  } else if (operation.kind === "delete-row") {
    if (rowIndex < 0) return { edits, relocations, table };
    const row = rows[rowIndex], next = rows[rowIndex + 1];
    const moved = new Map();
    for (const cell of new Set(grid[rowIndex])) {
      if (!cell) continue;
      if (cell.row < rowIndex) {
        if (!cell.toEnd) edits.push(spanEdit(cell, "rowspan", cell.rowspan - 1));
      } else if (cell.rowspan > 1 && next?.node.parentNode === cell.group) {
        const innerEdits = cell.toEnd ? [] : [spanEdit(cell, "rowspan", cell.rowspan - 1)].map((edit) => ({
          ...edit, from: edit.from - cell.entry.loc.startOffset, to: edit.to - cell.entry.loc.startOffset,
        }));
        const markup = applyEdits(source.slice(cell.entry.loc.startOffset, cell.entry.loc.endOffset), innerEdits);
        const following = cells.find((item) => item.row === rowIndex + 1 && item.column > cell.column);
        const at = following?.entry.loc.startOffset ?? next.loc.endTag?.startOffset ?? next.loc.endOffset;
        const insertion = moved.get(at) || { from: at, to: at, insert: "" };
        relocations.push({ from: cell.entry.loc.startOffset, to: cell.entry.loc.endOffset, at, offset: insertion.insert.length, edits: innerEdits });
        insertion.insert += markup;
        moved.set(at, insertion);
      }
    }
    edits.push({ from: row.loc.startOffset, to: row.loc.endOffset, insert: "" }, ...moved.values());
  } else {
    const explicitBody = [...raw.values()].find((entry) => entry.node.tagName === "tbody" && entry.info.parent === table.info.id);
    const tableSelected = target === table;
    const row = rows[rowIndex];
    const needsBody = tableSelected && !explicitBody && (!row || ["thead", "tfoot"].includes(row.node.parentNode?.tagName));
    const group = tableSelected && explicitBody && !bodyRows.length ? explicitBody.node : row?.node.parentNode;
    const at = needsBody ? [...raw.values()].find((entry) => entry.node.tagName === "tfoot" && entry.info.parent === table.info.id)?.loc.startOffset ?? table.loc.endTag?.startOffset ?? table.loc.endOffset
      : tableSelected && explicitBody && !bodyRows.length ? explicitBody.loc.endTag?.startOffset ?? explicitBody.loc.endOffset
      : row?.loc.endOffset ?? table.loc.endTag?.startOffset ?? table.loc.endOffset;
    const insertRow = rowIndex + 1, covered = new Set();
    if (!needsBody)
      for (const cell of cells) {
        if (cell.group !== group || cell.row >= insertRow || !(cell.row + cell.rowspan > insertRow || cell.toEnd)) continue;
        if (!cell.toEnd) edits.push(spanEdit(cell, "rowspan", cell.rowspan + 1));
        for (let column = cell.column; column < cell.column + cell.colspan; column++) covered.add(column);
      }
    const header = !needsBody && group?.tagName === "thead";
    let content = "";
    for (let column = 0; column < Math.max(1, width); column++)
      if (!covered.has(column)) content += header ? '<th scope="col"></th>' : "<td></td>";
    const markup = "<tr>" + content + "</tr>";
    edits.push({ from: at, to: at, insert: "\n" + (needsBody ? "<tbody>" + markup + "</tbody>" : markup) + "\n" });
  }
  return { edits, relocations, table };
}


const rangeText = (code, node, edits) => applyEdits(textOf(code, node), edits.filter((edit) => contains(node, edit)).map((edit) => ({
  ...edit, from: edit.from - node.from, to: edit.to - node.from,
})));

function cssIdentifier(value) {
  return Array.from(value, (char, index) => {
    const point = char.codePointAt(0);
    if (point >= 128 || /[a-zA-Z_-]/.test(char) || /\d/.test(char) && index > 0 && !(index === 1 && value[0] === "-")) return char;
    return "\\" + point.toString(16) + " ";
  }).join("");
}
const unescapeCss = (value) => value.replace(/\\(?:([0-9a-f]{1,6})\s?|([^\r\n]))/gi, (_, digits, char) => digits ? String.fromCodePoint(parseInt(digits, 16) || 65533) : char);

function mappedSelectorEdit(css, node, ids, exerciseIds) {
  if (node.name === "IdName") {
    const id = unescapeCss(textOf(css, node).slice(1));
    if (ids.has(id)) return { from: node.from, to: node.to, insert: "#" + cssIdentifier(ids.get(id)) };
  }
  if (node.name === "AttributeSelector") {
    const bracket = node.getChild("[");
    if (!bracket) return null;
    const match = css.slice(bracket.from, node.to).match(/^\[\s*(id|for|href|data-exercise|aria-controls|aria-labelledby)\s*([~]?=)\s*(["']?)([^"'\s\]]+)\3\s*\]$/i);
    if (!match) return null;
    const [, name, operator, , raw] = match;
    const hash = name.toLowerCase() === "href" && raw.startsWith("#");
    const map = name.toLowerCase() === "data-exercise" ? exerciseIds : ids;
    const key = unescapeCss(hash ? raw.slice(1) : raw);
    if (map.has(key)) return { from: bracket.from, to: node.to, insert: "[" + name + operator + JSON.stringify((hash ? "#" : "") + map.get(key)) + "]" };
  }
  return null;
}
function cssUrlEdits(css, nodes, ids) {
  const edits = [];
  for (const node of nodes) {
    if (node.name !== "CallLiteral" || textOf(css, node.firstChild).toLowerCase() !== "url") continue;
    const original = textOf(css, node);
    const value = original.replace(/^(url\(\s*['"]?#)([^)'"]+?)(['"]?\s*\))$/i, (whole, before, id, after) => ids.has(id) ? before + ids.get(id) + after : whole);
    if (value !== original) edits.push({ from: node.from, to: node.to, insert: value });
  }
  return edits;
}

function remappedStyle(css, ids, exerciseIds) {
  const nodes = syntaxNodes(cssLanguage.parser.parse(css).topNode);
  const edits = cssUrlEdits(css, nodes, ids);
  for (const node of nodes) {
    const mapped = mappedSelectorEdit(css, node, ids, exerciseIds);
    if (mapped && mapped.insert !== textOf(css, mapped)) edits.push(mapped);
  }
  return applyEdits(css, edits);
}

// Extend each selector at its original position in the cascade. :is also preserves
// specificity and the meaning of selectors such as :not(#selected).
export function duplicateStyleEdits(css, ids, exerciseIds = new Map()) {
  if (!ids.size && !exerciseIds.size) return [];
  const nodes = syntaxNodes(cssLanguage.parser.parse(css).topNode);
  const selectorEdits = nodes.map((node) => mappedSelectorEdit(css, node, ids, exerciseIds)).filter((edit) => edit && edit.insert !== textOf(css, edit));
  const edits = selectorEdits.map((edit) => ({ ...edit, insert: ":is(" + textOf(css, edit) + ", " + edit.insert + ")" }));
  // A copy with its own SVG filter/gradient must also use the copied resource.
  const urls = cssUrlEdits(css, nodes, ids);
  if (urls.length) for (const rule of nodes.filter((node) => node.name === "RuleSet")) {
    const block = rule.getChild("Block");
    if (!block) continue;
    const declarations = childrenOf(block).filter((node) => node.name === "Declaration" && urls.some((edit) => contains(node, edit)));
    if (!declarations.length) continue;
    const selectors = childrenOf(rule).filter((node) => node.to <= block.from && node.name !== "," && selectorEdits.some((edit) => contains(node, edit)));
    if (!selectors.length) continue;
    const copy = selectors.map((node) => rangeText(css, node, selectorEdits)).join(", ") + " { " +
      declarations.map((node) => rangeText(css, node, urls) + ";").join(" ") + " }";
    edits.push({ from: rule.to, to: rule.to, insert: "\n" + copy });
  }
  return edits;
}

function selectorReferences(value, ids, exerciseIds, onlyMatching = false) {
  if (!value.includes("#") && !value.includes("[")) return null;
  const css = value + "{}", rule = cssLanguage.parser.parse(css).topNode.getChild("RuleSet");
  if (!rule) return null;
  const selectors = childrenOf(rule).filter((node) => node.from < value.length && node.name !== ",");
  const selected = [], edits = [];
  for (const selector of selectors) {
    let match = false;
    for (const node of syntaxNodes(selector)) {
      const mapped = mappedSelectorEdit(css, node, ids, exerciseIds);
      if (!mapped) continue;
      match = true;
      if (mapped.insert !== textOf(css, mapped)) edits.push(mapped);
    }
    if (match) selected.push(selector);
  }
  if (!selected.length) return null;
  return onlyMatching && selected.length < selectors.length
    ? selected.map((node) => rangeText(css, node, edits)).join(", ")
    : applyEdits(value, edits);
}

const DOM_METHODS = new Map([["getElementById", "id"], ["querySelector", "selector"], ["querySelectorAll", "collection"], ["matches", "selector"], ["closest", "selector"]]);
const FUNCTION_TYPES = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunction", "MethodDeclaration"]);
function scriptBindings(code, typescript, roles = new Map()) {
  const structure = scriptStructure(code, typescript);
  const { nodes, bindings, bindingAt } = structure;
  const calls = nodes.filter((node) => node.name === "CallExpression").map((node) => {
    const callee = node.firstChild.name === "InstantiationExpression" ? node.firstChild.firstChild : node.firstChild;
    const method = memberName(code, callee);
    return { node, callee, method, args: argsOf(node.getChild("ArgList")), target: callee.name === "VariableName" ? bindingAt(callee) : null };
  });
  const functions = new Map();
  const assigned = new Map(bindings.filter((binding) => binding.expression).map((binding) => [binding.expression.from, binding.node]));
  for (const fn of nodes.filter((node) => FUNCTION_TYPES.has(node.name))) {
    const name = fn.name === "FunctionDeclaration" ? fn.getChild("VariableDefinition") : assigned.get(fn.from);
    if (name?.name === "VariableDefinition") {
      const params = childrenOf(fn.getChild("ParamList")).filter((node) => node.name === "VariableDefinition");
      functions.set(name.from, params.map((node) => structure.definitionAt.get(node.from)));
    }
  }
  // Propagate DOM argument roles through named helpers and their aliases. Ordinary
  // strings (e.g. titles and messages) never acquire an ID role just by their value.
  const imported = new Map();
  const addRole = (argument, role, seen = new Set()) => {
    if (argument?.name !== "VariableName") return false;
    const binding = bindingAt(argument);
    if (!binding || seen.has(binding)) return false;
    const known = roles.get(binding) || new Set();
    if (known.has(role)) return false;
    known.add(role);
    roles.set(binding, known);
    if (binding.constant && binding.expression?.name === "VariableName") addRole(binding.expression, role, new Set([...seen, binding]));
    return true;
  };
  const resolveAlias = (node, seen = new Set()) => {
    const binding = node?.name === "VariableName" && bindingAt(node);
    return binding?.constant && binding.expression && !seen.has(binding) ? resolveAlias(binding.expression, new Set([...seen, binding])) : node;
  };
  const callRoles = (call) => {
    if (DOM_METHODS.has(call.method)) return [[0, DOM_METHODS.get(call.method)]];
    const definition = resolveAlias(call.callee);
    if (definition?.name === "CallExpression" && memberName(code, definition.firstChild) === "bind") {
      const bound = DOM_METHODS.get(memberName(code, definition.firstChild.firstChild));
      if (bound && argsOf(definition.getChild("ArgList")).length === 1) return [[0, bound]];
    }
    const receiver = definition?.name === "MemberExpression" ? definition.firstChild : definition;
    const local = receiver?.name === "VariableName" ? bindingAt(receiver) : null;
    const link = imported.get(local?.node.from);
    const params = (link && link(memberName(code, definition))) ||
      functions.get(assigned.get(definition?.from)?.from ?? local?.node.from ?? call.target?.node.from) || [];
    return params.flatMap((binding, index) => [...(roles.get(binding) || [])].map((role) => [index, role]));
  };
  function propagate() {
    let changed = false;
    for (const call of calls) for (const [index, role] of callRoles(call))
      if (addRole(call.args[index], role)) changed = true;
    return changed;
  }
  return { structure, calls, functions, imported, roles, resolveAlias, callRoles, propagate };
}

function scriptDetails(code, ids, exerciseIds, typescript = false, includeMappedIdentities = false, selectors, analysis) {
  const scope = analysis || scriptBindings(code, typescript);
  if (!analysis) while (scope.propagate()) { /* Follow helper chains to their DOM use. */ }
  const { structure, calls, roles, resolveAlias, callRoles } = scope;
  const { nodes, bindingAt, valueOf } = structure;
  const mappedValue = (value, role, onlyMatching = false) => value == null ? null
    : role === "id" ? ids.get(value) ?? null : selectorReferences(value, ids, exerciseIds, onlyMatching);
  const replacements = [], originalSelectors = [], lookups = [], loops = [], directions = [];
  const observe = (arg, role, global, delegated = false, condition = null) => {
    if (!arg) return;
    const value = valueOf(arg);
    if (value == null) return;
    let mapped = mappedValue(value, role, role === "collection");
    if (selectors && role !== "id" && (global || delegated)) {
      const selection = selectors.project(value, role === "collection" || delegated, mapped);
      mapped = selection.copy;
      if (selection.original) originalSelectors.push({ from: arg.from, to: arg.to, insert: JSON.stringify(selection.original) });
    }
    const selected = mapped != null && (includeMappedIdentities || value !== mapped);
    const record = { from: arg.from, to: arg.to, role, changed: selected, foreign: global && !selected, delegated, condition };
    lookups.push(record);
    if (selected && mapped !== value) replacements.push({ from: arg.from, to: arg.to, insert: JSON.stringify(mapped) });
    if (delegated) directions.push(record);
  };
  for (const call of calls) {
    for (const [index, role] of callRoles(call)) {
      const global = !call.method || /^(?:(?:window|globalThis)\.)?document\./.test(textOf(code, call.callee).replace(/\s/g, "")) || role === "id";
      observe(call.args[index], role, global, ["matches", "closest"].includes(call.method), call.node);
    }
  }
  for (const node of nodes) {
    if (node.name === "BinaryExpression" && ["==", "==="].includes(textOf(code, node.firstChild.nextSibling))) {
      const targetId = (part) => {
        const value = resolveAlias(part);
        return memberName(code, value) === "id" && ["target", "currentTarget"].includes(memberName(code, resolveAlias(value.firstChild)));
      };
      if (targetId(node.firstChild)) observe(node.lastChild, "id", true, true, node);
      else if (targetId(node.lastChild)) observe(node.firstChild, "id", true, true, node);
    }
    if (typescript && (node.name === "TypeAnnotation" || node.name === "TypeArgList" ||
      node.name === "LogicOp" && textOf(code, node) === "!" && node.parent?.name === "PostfixExpression"))
      replacements.push({ from: node.from, to: node.to, insert: "" });
  }
  const remainingIndexes = [];
  if (selectors) for (const member of nodes) {
    let collection, index;
    if (member.name === "MemberExpression" && member.getChild("[")) {
      collection = resolveAlias(member.firstChild);
      index = member.getChild("[")?.nextSibling;
    } else if (member.name === "CallExpression" && memberName(code, member.firstChild) === "item") {
      collection = resolveAlias(member.firstChild.firstChild);
      [index] = argsOf(member.getChild("ArgList"));
    }
    if (collection?.name !== "CallExpression" || memberName(code, collection.firstChild) !== "querySelectorAll" ||
      !/^(?:(?:window|globalThis)\.)?document$/.test(textOf(code, collection.firstChild.firstChild)) ||
      index?.name !== "Number" || !/^\d+$/.test(textOf(code, index))) continue;
    const value = valueOf(argsOf(collection.getChild("ArgList"))[0]);
    if (value == null) continue;
    const position = Number(textOf(code, index)), selected = selectors.indexed(value, position);
    if (!selected) continue;
    lookups.push({ from: member.from, to: member.to, role: "element", changed: selected.owned, foreign: !selected.owned });
    if (selected.copy) {
      // For a direct querySelectorAll(...)[i], the whole expression replaces the mapped selector inside it.
      for (let i = replacements.length - 1; i >= 0; i--) if (contains(member, replacements[i])) replacements.splice(i, 1);
      replacements.push({ from: member.from, to: member.to, insert: "document.querySelector(" + JSON.stringify(selected.copy) + ")" });
    } else if (!selected.owned && selected.remainingIndex !== position) {
      remainingIndexes.push({ from: index.from, to: index.to, insert: String(selected.remainingIndex) });
    }
  }
  const arrayLoop = (parameter, sequence) => {
    const kinds = roles.get(parameter && structure.definitionAt.get(parameter.from));
    if (!kinds?.size || !sequence) return;
    const array = sequence.name === "VariableName" ? bindingAt(sequence)?.expression : sequence;
    if (array?.name !== "ArrayExpression") return;
    const elements = childrenOf(array).filter((node) => !["[", "]", ",", "LineComment", "BlockComment"].includes(node.name));
    const mapped = elements.map((node) => {
      const value = valueOf(node);
      for (const kind of kinds) {
        const legacy = mappedValue(value, kind, true);
        const valueForCopy = selectors && kind !== "id" && value != null ? selectors.project(value, kind === "collection", legacy).copy : legacy;
        if (valueForCopy != null && (includeMappedIdentities || valueForCopy !== value)) return valueForCopy;
      }
      return null;
    });
    if (!mapped.some((value) => value != null)) return;
    const literal = (values) => "[" + values.join(", ") + "]";
    const copy = literal(mapped.filter((value) => value != null).map((value) => JSON.stringify(value)));
    const keep = literal(elements.filter((_, index) => mapped[index] == null).map((node) => textOf(code, node)));
    loops.push({ from: sequence.from, to: sequence.to, insert: copy, keep });
  };
  for (const spec of nodes.filter((node) => node.name === "ForOfSpec")) {
    const of = spec.getChild("of");
    arrayLoop(spec.getChild("VariableDefinition"), of?.nextSibling);
  }
  for (const call of calls.filter((call) => call.method === "forEach")) {
    const callback = call.args[0];
    const param = callback?.getChild("ParamList")?.getChild("VariableDefinition");
    arrayLoop(param, call.callee.firstChild);
  }
  return { ...structure, replacements, originalSelectors, remainingIndexes, lookups, loops, directions };
}
export function removedInitializers(code, ids, exerciseIds = new Map(), typescript = false, selectors, analysis) {
  if (!ids.size && !exerciseIds.size && !selectors) return [];
  const { nodes, declarations, bindingAt, lookups, loops, remainingIndexes } = scriptDetails(code, ids, exerciseIds, typescript, true, selectors, analysis);
  if (!lookups.some((lookup) => lookup.changed && !lookup.delegated && lookup.role !== "collection") && !loops.length) return remainingIndexes;
  const units = [
    ...declarations.flatMap((item) => item.parts),
    ...nodes.filter((node) => node.name === "ExpressionStatement").map((node) => ({ from: node.from, to: node.to, node, removed: false })),
  ].sort((a, b) => a.to - a.from - (b.to - b.from));
  const removed = new Set();
  const functions = nodes.filter((node) => ["FunctionDeclaration", "FunctionExpression", "ArrowFunction", "MethodDeclaration"].includes(node.name))
    .sort((a, b) => a.to - a.from - (b.to - b.from));
  const owner = (node) => {
    const scope = functions.find((item) => item.from <= node.from && item.to >= node.to);
    return units.find((unit) => unit.from <= node.from && unit.to >= node.to && (!scope || unit.from >= scope.from && unit.to <= scope.to));
  };
  for (const lookup of lookups) {
    // Collections still initialize surviving matches after a child is removed.
    if (!lookup.changed || lookup.role === "collection" || lookup.delegated) continue;
    const unit = owner(lookup);
    if (unit) removed.add(unit);
  }
  const uses = nodes.filter((node) => node.name === "VariableName").map((node) => ({ unit: owner(node), binding: bindingAt(node) }));
  let changed = true;
  while (changed) {
    changed = false;
    for (const { unit, binding } of uses) {
      if (!unit || removed.has(unit) || !removed.has(binding?.part)) continue;
      removed.add(unit); changed = true;
    }
  }
  const edits = units.filter((unit) => removed.has(unit) && !unit.declaration).map((unit) => ({ from: unit.from, to: unit.to, insert: ";" }));
  edits.push(...remainingIndexes, ...loops.map((loop) => ({ from: loop.from, to: loop.to, insert: loop.keep })));
  for (const { parts } of declarations)
    for (const part of parts.filter((item) => removed.has(item))) {
      // Keep bindings available to existence checks such as if (button).
      const insert = part.definitions.map((definition) => code.slice(definition.from, definition.to) + " = null").join(", ");
      edits.push({ from: part.from, to: part.to, insert });
    }
  return edits.filter((edit, index) => !edits.some((other, otherIndex) => otherIndex !== index && other.from <= edit.from && other.to >= edit.to &&
    (other.from < edit.from || other.to > edit.to || otherIndex < index)));
}
export function clonedInitializers(code, ids, exerciseIds = new Map(), typescript = false, includeMappedIdentities = false) {
  if (!ids.size && !exerciseIds.size) return "";
  return sliceInitializers(code, scriptDetails(code, ids, exerciseIds, typescript, includeMappedIdentities));
}
function sliceInitializers(code, details, moduleEdits) {
  const { tree, nodes, declarations, bindingAt, definitionAt, lookups, replacements, loops, directions } = details;
  if (!lookups.some((item) => item.changed) && !loops.length) return "";
  const edits = [...replacements, ...loops];
  const mapped = (node) => rangeText(code, node, edits);
  const variables = nodes.filter((node) => node.name === "VariableName").map((node) => ({ node, binding: bindingAt(node) })).filter((item) => item.binding);
  const usesOf = (node, except) => new Set(variables.filter((item) => contains(node, item.node) && (!except || !contains(except, item.node))).map((item) => item.binding));
  const byDeclaration = new Map(declarations.map((declaration) => [declaration.node.from, declaration]));
  const listeners = nodes.flatMap(node => {
    if (node.name === "AssignmentExpression" && /^on[a-z]+$/.test(memberName(code, node.firstChild) || ""))
      return [{receiver: node.firstChild.firstChild, callback: node.lastChild}];
    if (node.name === "CallExpression" && memberName(code, node.firstChild) === "addEventListener") {
      const callback = argsOf(node.getChild("ArgList"))[1];
      return callback ? [{receiver: node.firstChild.firstChild, callback}] : [];
    }
    return [];
  }).map(listener => ({...listener, bindings: [...usesOf(listener.receiver)]}));
  let callbackOwnerCount = -1, ownedCallbacks = [];
  const ownership = (node) => {
    // A copied button may write to a shared output. Its callback's reads do
    // not change which DOM element owns the event registration.
    if (callbackOwnerCount !== owned.size) {
      callbackOwnerCount = owned.size;
      ownedCallbacks = listeners.filter(listener => listener.bindings.some(binding => owned.has(binding))).map(listener => listener.callback);
    }
    const refs = lookups.filter((item) => contains(node, item) && !ownedCallbacks.some(callback => contains(callback, item)));
    const list = loops.some((loop) => contains(node, loop));
    const foreign = !list && refs.some((item) => item.foreign);
    return { selected: list || !foreign && refs.some((item) => item.changed), foreign };
  };
  const owned = new Set();
  // Bindings remain distinct when a callback shadows a top-level name.
  const aliases = declarations.flatMap((declaration) => declaration.parts).filter((part) => !FUNCTION_TYPES.has(part.expression?.name));
  let progress = true;
  while (progress) {
    progress = false;
    for (const part of aliases) {
      const info = ownership(part);
      if (info.foreign || !(info.selected || [...usesOf(part)].some((binding) => owned.has(binding)))) continue;
      for (const definition of part.definitions) {
        const binding = definitionAt.get(definition.from);
        if (binding && !owned.has(binding)) { owned.add(binding); progress = true; }
      }
    }
  }

  // Select just the matching arms of a delegated listener. Its other arms and
  // unconditional analytics continue to run only in the author's original listener.
  function selectArm(node) {
    const condition = node.getChild("ParenthesizedExpression"), body = condition?.nextSibling;
    if (!body) return null;
    const checks = directions.filter((item) => contains(condition, item));
    const alternate = body.nextSibling?.name === "else" ? body.nextSibling.nextSibling : null;
    const rest = alternate?.name === "IfStatement" ? selectArm(alternate) : null;
    if (!checks.some((item) => item.changed)) return rest;
    const ignored = checks.filter((item) => !item.changed && item.condition);
    const conditionEdits = edits.filter((edit) => !ignored.some((item) => contains(item.condition, edit))).concat(
      ignored.map((item) => ({ from: item.condition.from, to: item.condition.to, insert: "false" })));
    const uses = new Set([...usesOf(condition), ...usesOf(body), ...(rest?.uses || [])]);
    return { text: "if " + rangeText(code, condition, conditionEdits) + " " + mapped(body) + (rest ? " else " + rest.text : ""), uses };
  }

  function functionBody(node, part) {
    let fn = node.name === "FunctionDeclaration" ? node : part?.expression;
    if (!FUNCTION_TYPES.has(fn?.name)) {
      const call = node.name === "ExpressionStatement" ? node.firstChild : null;
      if (call?.name === "AssignmentExpression" && /^on[a-z]+$/.test(memberName(code, call.firstChild) || "") && directions.some((item) => contains(call.lastChild, item)))
        return call.lastChild.getChild("Block");
      if (call?.name !== "CallExpression") return null;
      let callee = call.firstChild;
      while (callee?.name === "ParenthesizedExpression") callee = callee.firstChild.nextSibling;
      if (FUNCTION_TYPES.has(callee?.name)) fn = callee;
      else {
        const args = argsOf(call.getChild("ArgList"));
        const event = args[0] && textOf(code, args[0]);
        if (memberName(code, callee) !== "addEventListener" || !args[1] ||
          !(/^(["'])(?:DOMContentLoaded|load)\1$/.test(event) || directions.some((item) => contains(args[1], item)))) return null;
        fn = args[1];
      }
    }
    return fn.getChild("Block");
  }

  const exported = new Set();
  if (moduleEdits) for (const declaration of tree.topNode.getChildren("ExportDeclaration")) {
    if (declaration.getChild("from")) continue;
    // In `export { local as name }` only the local binding owns this implementation.
    for (const item of childrenOf(declaration.getChild("ExportGroup"))) {
      if (item.name === "VariableName" && item.prevSibling?.name !== "as") exported.add(textOf(code, item));
    }
  }
  function sliceScope(scope) {
    const units = [];
    for (const statement of childrenOf(scope)) {
      const node = statement.name === "ExportDeclaration"
        ? statement.getChild("VariableDeclaration") || statement.getChild("FunctionDeclaration") || statement.getChild("ArrowFunction")
        : statement;
      if (!node || ["{", "}", "LineComment", "BlockComment", "ImportDeclaration"].includes(node.name)) continue;
      const declaration = byDeclaration.get(node.from);
      for (const part of declaration?.parts || [node]) {
        const definitions = declaration ? part.definitions : node.name === "FunctionDeclaration" ? [node.getChild("VariableDefinition")].filter(Boolean) : [];
        let body = mapped(part), uses = usesOf(part);
        let { selected, foreign } = ownership(part);
        const inner = node.name === "ArrowFunction" ? node.getChild("Block") : functionBody(node, declaration && part);
        let exportBody;
        if (inner) {
          const nested = sliceScope(inner);
          if (moduleEdits && nested.text && scope.name === "Script" &&
            (statement.name === "ExportDeclaration" || definitions.some(def => exported.has(textOf(code, def))))) {
            const last = inner.lastChild?.prevSibling;
            const at = last?.name === "ReturnStatement" ? last.from : inner.to - 1;
            const fn = declaration ? part.expression : node;
            exportBody = { at, text: nested.text, async: Boolean(fn?.getChild("async")) };
          }
          if (nested.text) {
            const before = { from: part.from, to: inner.from }, after = { from: inner.to, to: part.to };
            const assignment = node.name === "ExpressionStatement" && node.firstChild;
            if (assignment?.name === "AssignmentExpression") {
              // A second assignment to body.onclick would replace the author's listener.
              const target = assignment.firstChild, callback = assignment.lastChild;
              const handler = mapped({ from: callback.from, to: inner.from }) + "{\n" + nested.text + "\n}" + mapped({ from: inner.to, to: callback.to });
              body = mapped(target.firstChild) + ".addEventListener(" + JSON.stringify(memberName(code, target).slice(2)) + ", " + handler + ");";
            } else body = mapped(before) + "{\n" + nested.text + "\n}" + mapped(after);
            uses = new Set([...usesOf(part, inner), ...nested.uses]);
            selected = true; foreign = false;
          } else if (directions.some((item) => contains(inner, item) && !item.changed)) {
            // A listener for another ID can reference shared counters too.
            selected = false; foreign = true;
          }
        }
        if (node.name === "IfStatement" && directions.some((item) => contains(node, item))) {
          const arm = selectArm(node);
          if (arm) { body = arm.text; uses = arm.uses; selected = true; foreign = false; }
          else { selected = false; foreign = true; }
        }
        const text = declaration ? textOf(code, node.firstChild) + " " + body + ";" : body;
        // The event container can live outside the copied section. Reading that
        // node is necessary even when none of its own listeners belong to the copy.
        const sharedLookup = part.expression?.name === "CallExpression" &&
          DOM_METHODS.has(memberName(code, part.expression.firstChild));
        const assignment = node.name === "ExpressionStatement" && node.firstChild;
        const assignedHelper = assignment?.name === "AssignmentExpression" &&
          FUNCTION_TYPES.has(assignment.lastChild?.name) &&
          !/^on[a-z]+$/.test(memberName(code, assignment.firstChild) || "");
        units.push({ sharedLookup, exportBody, definitionOnly: node.name === "FunctionDeclaration" || FUNCTION_TYPES.has(part.expression?.name) || assignedHelper, selected: !foreign && (selected || [...uses].some((binding) => owned.has(binding))), foreign,
          bindings: definitions.map((definition) => definitionAt.get(definition.from)), uses, text });
      }
    }
    // First follow users of target-owned bindings, then add the declarations
    // required by that slice. A shared state variable alone does not own a sibling.
    const declared = new Map(units.flatMap((unit) => unit.bindings.map((binding) => [binding, unit])));
    const includeDependencies = selected => {
      for (const unit of selected) for (const binding of unit.uses) {
        const dependency = declared.get(binding);
        if (dependency && !dependency.exportBody && (!dependency.foreign || dependency.sharedLookup)) selected.add(dependency);
      }
      return selected;
    };
    for (const unit of units.filter(item => item.exportBody)) {
      const deps = includeDependencies(new Set([unit]));
      const code = units.filter(item => item !== unit && deps.has(item)).map(item => item.text);
      const { at, text, async } = unit.exportBody;
      code.push(text);
      moduleEdits.push({ from: at, to: at, insert: "\n;(" + (async ? "async " : "") + "()=>{\n" + code.join("\n") + "\n})();\n" });
      unit.selected = false;
    }
    let changed = true;
    while (changed) {
      changed = false;
      for (const unit of units) if (!unit.selected && !unit.exportBody && !unit.foreign && [...unit.uses].some((binding) => declared.get(binding)?.selected)) {
        unit.selected = true; changed = true;
      }
    }
    const selected = includeDependencies(new Set(units.filter((unit) => unit.selected && !unit.exportBody && !unit.definitionOnly)));
    const retained = units.filter((unit) => selected.has(unit));
    return { text: retained.map((unit) => unit.text).join("\n"), uses: new Set(retained.flatMap((unit) => [...unit.uses])) };
  }
  return sliceScope(tree.topNode).text;
}
const isTypescript = path => /\.[cm]?tsx?$/i.test(path || "");

// Link DOM-argument roles across ES module bindings. Calling an imported helper
// with "a" belongs to a block only if that exported function actually uses
// the argument as a DOM ID (or selector).
function structuralAssets(entries, operation) {
  const graph = pageAssets(entries, operation);
  const parts = [...graph.files.values(), ...graph.roots.filter(root => !root.file)];
  const roles = new Map();
  for (const part of parts.filter(item => item.kind === "js"))
    part.analysis = scriptBindings(part.source, isTypescript(part.path), roles);
  const symbols = new Map();
  for (const part of parts.filter(item => item.module && item.analysis)) {
    const { structure } = part.analysis;
    const locals = new Map(structure.bindings.filter(binding => binding.scope?.startsWith("Script:")).map(binding => [binding.name, binding]));
    const exports = new Map(), stars = [], imports = [];
    symbols.set(part, { locals, exports, stars, imports });
    const name = node => textOf(part.source, node);
    for (const statement of childrenOf(structure.tree.topNode)) {
      if (!["ImportDeclaration", "ExportDeclaration"].includes(statement.name)) continue;
      const specifier = statement.getChild("String");
      const target = specifier && part.refs.find(ref => ref.from === specifier.from)?.file;
      if (statement.name === "ImportDeclaration") {
        if (!target) continue;
        const direct = statement.getChild("VariableDefinition"), group = statement.getChild("ImportGroup");
        if (direct) imports.push({ local: direct.from, target, member: statement.getChild("Star") ? "*" : "default" });
        for (const local of group?.getChildren("VariableDefinition") || []) {
          const member = local.prevSibling?.name === "as" ? local.prevSibling.prevSibling : local;
          imports.push({ local: local.from, target, member: name(member) });
        }
      } else {
        const fn = statement.getChild("FunctionDeclaration") || statement.getChild("ArrowFunction");
        if (fn) {
          const local = fn.getChild("VariableDefinition");
          const exportedName = statement.getChild("default") ? "default" : local && name(local);
          if (exportedName) exports.set(exportedName, {
            params: (fn.getChild("ParamList")?.getChildren("VariableDefinition") || []).map(def => structure.definitionAt.get(def.from)),
          });
        }
        for (const def of statement.getChild("VariableDeclaration")?.getChildren("VariableDefinition") || [])
          exports.set(name(def), { local: name(def) });
        for (const member of statement.getChild("ExportGroup")?.getChildren("VariableName") || []) {
          if (member.prevSibling?.name === "as") continue;
          const alias = member.nextSibling?.name === "as" ? member.nextSibling.nextSibling : member;
          exports.set(name(alias), { local: name(member), target });
        }
        if (target && statement.getChild("Star")) stars.push(target);
        const defaultName = statement.getChild("default") && statement.getChild("VariableName");
        if (defaultName) exports.set("default", { local: name(defaultName) });
      }
    }
  }
  function parameters(part, name, visited = new Set()) {
    const table = symbols.get(part);
    const key = (part.path || "") + ":" + name;
    if (!table || visited.has(key)) return null;
    const seen = new Set(visited).add(key), field = table.exports.get(name);
    if (!field) {
      for (const target of table.stars) {
        const params = parameters(target, name, seen);
        if (params) return params;
      }
      return null;
    }
    if (field.params) return field.params;
    if (field.target) return parameters(field.target, field.local, seen);
    const local = table.locals.get(field.local), imported = table.imports.find(item => item.local === local?.node.from);
    return imported ? parameters(imported.target, imported.member, seen) : part.analysis.functions.get(local?.node.from);
  }
  for (const [part, { imports }] of symbols) for (const entry of imports) {
    part.analysis.imported.set(entry.local, member => parameters(entry.target, entry.member === "*" ? member : entry.member));
  }
  const scopes = parts.flatMap(part => part.analysis ? [part.analysis] : []);
  let changed;
  do {
    changed = false;
    for (const scope of scopes) if (scope.propagate()) changed = true;
  } while (changed);
  return { ...graph, parts };
}

function sharedAssetPaths(graph, operation) {
  if (![...graph.files.values()].some(file => file.edits.length)) return new Set();
  if (operation.sharedAssets) return new Set(graph.files.keys());
  const shared = new Set();
  for (const [filename, source] of Object.entries(operation.pages || {})) {
    if (filename === operation.filename) continue;
    const other = pageAssets(sourceTree(source).raw.values(), { ...operation, filename, source });
    for (const path of other.files.keys()) shared.add(path);
  }
  return shared;
}

export function scopePageEdits(files, filename, changes, shared = false) {
  if (shared) return {changes, createdFiles: {}, redirectedPaths: {}};
  const operation = {filename, source: files[filename], scripts: files, styles: files, pages: Object.fromEntries(Object.entries(files).filter(([path]) => /\.html?$/i.test(path)))};
  const graph = pageAssets(sourceTree(operation.source).raw.values(), operation);
  const html = [], detached = [];
  for (const change of changes) {
    if (change.path === filename) html.push(change);
    else if (graph.files.has(change.path)) graph.files.get(change.path).edits.push(change);
    else detached.push(change);
  }
  const result = finishAssets(graph, operation, sharedAssetPaths(graph, operation), html, attributeEdit, applyEdits);
  return {...result, changes: [...html.map(edit => ({...edit, path: filename})), ...detached,
    ...Object.entries({...result.scriptEdits, ...result.styleEdits}).flatMap(([path, edits]) => edits.map(edit => ({...edit, path})))]};
}

function preserveControlOrder(source, raw, target, operation) {
  const entries = [...raw.values()], select = sourceSelector(entries);
  const byNode = new Map(entries.map(entry => [entry.node, entry]));
  const owned = entries.filter(entry => entry.info.start >= target.info.start && entry.info.end <= target.info.end);
  const graph = pageAssets(entries, {...operation, source});
  const html = [], used = new Set(entries.flatMap(entry => Object.keys(entry.info.attrs)));
  for (const part of [...graph.files.values(), ...graph.roots.filter(root => !root.file)]) {
    if (part.kind !== "js") continue;
    const syntax = scriptStructure(part.source), code = part.source;
    const collections = new Map();
    const text = node => textOf(code, node), member = node => memberName(code, node);
    const resolve = (node, seen = new Set()) => {
      if (node?.name !== "VariableName") return node;
      const binding = syntax.bindingAt(node);
      return binding?.expression && !seen.has(binding.node.from)
        ? resolve(binding.expression, new Set([...seen, binding.node.from])) : node;
    };
    const scopeOf = expression => {
      const node = resolve(expression);
      if (!node) return null;
      if (/^(?:(?:window|globalThis)\\.)?document$/.test(text(node))) return undefined;
      if (node.name === "VariableName" && !syntax.bindingAt(node)) return entries.find(entry => entry.info.attrs.id === text(node))?.node || null;
      if (node.name !== "CallExpression") return null;
      const method = member(node.firstChild), value = syntax.valueOf(argsOf(node.getChild("ArgList"))[0]);
      if (method === "getElementById") return entries.find(entry => entry.info.attrs.id === value)?.node || null;
      if (method === "querySelector") { const scope = scopeOf(node.firstChild.firstChild); return scope === null ? null : select(value, scope)[0] || null; }
      return null;
    };
    const collection = expression => {
      const list = resolve(expression);
      if (list?.name === "CallExpression" && text(list.firstChild) === "Array.from") return collection(argsOf(list.getChild("ArgList"))[0]);
      if (list?.name !== "CallExpression" || member(list.firstChild) !== "querySelectorAll") return null;
      if (collections.has(list.from)) return collections.get(list.from);
      const selector = syntax.valueOf(argsOf(list.getChild("ArgList"))[0]);
      const scope = scopeOf(list.firstChild.firstChild);
      const found = selector && scope !== null && select(selector, scope).map(node => byNode.get(node)).filter(Boolean);
      const selected = found?.some(entry => owned.includes(entry)) ? {list, found} : null;
      collections.set(list.from, selected);
      return selected;
    };
    if (!syntax.nodes.some(node => node.name === "CallExpression" && member(node.firstChild) === "querySelectorAll" && collection(node))) continue;
    const preserve = (found, refs, element) => {
      if (!refs.length) return;
      let attribute = "data-kanso-order";
      for (let i = 2; used.has(attribute); i++) attribute = "data-kanso-order-" + i;
      used.add(attribute);
      found.forEach((entry, index) => html.push(attributeEdit(source, entry, attribute, index)));
      for (const ref of refs) part.edits.push({from: ref.from, to: ref.to,
        insert: "Number(" + element + ".getAttribute(" + JSON.stringify(attribute) + "))"});
    };
    for (const call of syntax.nodes.filter(node => node.name === "CallExpression" && ["forEach", "map"].includes(member(node.firstChild)))) {
      const selected = collection(call.firstChild.firstChild);
      if (!selected) continue;
      const fn = argsOf(call.getChild("ArgList"))[0];
      if (!["ArrowFunction", "FunctionExpression"].includes(fn?.name)) continue;
      const params = childrenOf(fn.getChild("ParamList")).filter(node => node.name === "VariableDefinition");
      if (params.length < 2) continue;
      const refs = syntax.nodes.filter(node => node.name === "VariableName" && syntax.bindingAt(node)?.node.from === params[1].from);
      preserve(selected.found, refs, text(params[0]));
    }
    for (const loop of syntax.nodes.filter(node => node.name === "ForStatement")) {
      const body = loop.lastChild, spec = loop.getChild("ForSpec");
      const index = spec && syntax.nodes.find(node => node.name === "VariableDefinition" && contains(spec, node));
      if (!index) continue;
      const refs = syntax.nodes.filter(node => node.name === "VariableName" && contains(body, node) && syntax.bindingAt(node)?.node.from === index.from);
      const accesses = refs.map(ref => ref.parent).filter(node => node.name === "MemberExpression" && node.getChild("[") && collection(node.firstChild));
      const access = accesses[0];
      if (!access) continue;
      const selected = collection(access.firstChild);
      if (accesses.some(node => collection(node.firstChild).list.from !== selected.list.from)) continue;
      // The loop still indexes its current DOM collection. Only the values
      // attached to each element retain their original data index.
      preserve(selected.found, refs.filter(ref => !accesses.some(node => contains(node, ref))), text(access));
    }
  }
  if (!html.length) return null;
  return {edits: html, ...finishAssets(graph, {...operation, source}, sharedAssetPaths(graph, operation), html, attributeEdit, applyEdits)};
}

function removeEdits(source, target, raw, operation) {
  const entries = [...raw.values()];
  const within = (entry) => entry.loc.startOffset >= target.loc.startOffset && entry.loc.endOffset <= target.loc.endOffset;
  const removed = entries.filter(within), surviving = entries.filter(entry => !within(entry));
  const ids = new Map(removed.filter((entry) => entry.info.attrs.id).map((entry) => [entry.info.attrs.id, entry.info.attrs.id + "-removed"]));
  const exerciseIds = new Map(removed.filter((entry) => entry.info.attrs["data-exercise"]).map((entry) => [entry.info.attrs["data-exercise"], entry.info.attrs["data-exercise"] + "-removed"]));
  const selectors = blockSelectors(entries, removed, ids);
  const edits = [{ from: target.loc.startOffset, to: target.loc.endOffset, insert: "" }];
  const graph = structuralAssets(surviving, { ...operation, source });
  for (const part of graph.parts) {
    if (part.kind === "js") part.edits.push(...removedInitializers(part.source, ids, exerciseIds, isTypescript(part.path), selectors, part.analysis));
  }
  const assets = finishAssets(graph, { ...operation, source }, sharedAssetPaths(graph, operation), edits, attributeEdit, applyEdits);
  for (const entry of surviving) for (const attr of entry.node.attrs || []) {
    if (!attr.name.startsWith("on")) continue;
    const changes = removedInitializers(attr.value, ids, exerciseIds, false, selectors);
    if (changes.length) edits.push(attributeEdit(source, entry, attr.name, applyEdits(attr.value, changes).trim() || null));
  }
  const lesson = lessonData(raw);
  if (lesson && !within(lesson.script) && exerciseIds.size) {
    lesson.data.exercises = lesson.data.exercises.filter((exercise) => !exerciseIds.has(exercise.id));
    edits.push(lessonDataEdit(lesson.script, lesson.data));
  }
  const removedKeys = (map) => Object.fromEntries([...map.keys()].map((key) => [key, key]));
  return { edits, ...assets, structure: { ids: removedKeys(ids), exerciseIds: removedKeys(exerciseIds) } };
}

function copyNames(entries, used, exerciseIds, ids) {
  const unique = (id) => {
    let next = id + "-copy", number = 2;
    while (used.has(next)) next = id + "-copy-" + number++;
    used.add(next);
    return next;
  };
  for (const entry of entries) {
    const id = entry.info.attrs["data-exercise"];
    if (id && !exerciseIds.has(id)) exerciseIds.set(id, unique(id));
  }
  for (const entry of entries) {
    const id = entry.info.attrs.id;
    if (!id || ids.has(id)) continue;
    let next = "";
    for (const [exercise, copy] of exerciseIds) {
      if (id.endsWith("-" + exercise)) next = id.slice(0, -exercise.length) + copy;
      else if (id.startsWith(exercise + "-") && /^\d+$/.test(id.slice(exercise.length + 1))) next = copy + id.slice(exercise.length);
      if (next) break;
    }
    if (!next || used.has(next)) next = unique(id);
    else used.add(next);
    ids.set(id, next);
  }
  return unique;
}

const IDREF_ATTRS = new Set(["for", "form", "list", "headers", "aria-labelledby", "aria-describedby", "aria-controls", "aria-owns", "aria-activedescendant", "aria-details", "aria-errormessage", "aria-flowto", "popovertarget", "commandfor"]);
function copyMarkup(source, span, within, raw, ids, exerciseIds, unique, operation, selectors, graphManaged = false) {
  const radioNames = new Map(), edits = [], initializers = [];
  for (const entry of within) {
    for (const attr of entry.node.attrs || []) {
      const name = attr.prefix ? attr.prefix + ":" + attr.name : attr.name;
      let value = attr.value;
      if (name === "id") value = ids.get(value) || value;
      else if (IDREF_ATTRS.has(name)) value = value.split(/(\s+)/).map((part) => ids.get(part) || part).join("");
      else if (name === "data-exercise") value = exerciseIds.get(value) || value;
      else if (["href", "xlink:href", "action"].includes(name) && value.startsWith("#")) value = "#" + (ids.get(value.slice(1)) || value.slice(1));
      else if (name === "name" && entry.info.attrs.type === "radio") {
        let form = raw.get(entry.info.parent);
        while (form && form.node.tagName !== "form") form = raw.get(form.info.parent);
        if (!form || !within.includes(form)) {
          if (!radioNames.has(value)) radioNames.set(value, unique(value));
          value = radioNames.get(value);
        }
      } else if (name.startsWith("on")) {
        const details = scriptDetails(value, ids, exerciseIds, false, false, selectors);
        value = applyEdits(value, [...details.replacements, ...details.loops]);
      } else if (name === "style" || /^(fill|stroke|filter|clip-path|mask|marker-start|marker-mid|marker-end)$/.test(name))
        value = value.replace(/url\(\s*(['"]?)#([^)'"]+)\1\s*\)/g, (_, quote, id) => "url(" + quote + "#" + (ids.get(id) || id) + quote + ")");
      if (value !== attr.value) edits.push(attributeEdit(source, entry, name, value));
    }
    const from = entry.info.openEnd, to = entry.info.closeStart;
    if (entry.node.tagName === "style")
      edits.push({ from, to, insert: remappedStyle(source.slice(from, to), ids, exerciseIds) });
    if (entry.node.tagName !== "script" || entry.info.attrs.type?.includes("json")) continue;
    const src = entry.info.attrs.src;
    if (src || graphManaged && entry.info.attrs.type === "module") {
      if (src && operation.preserveExternalScripts) continue;
      const file = !graphManaged && linkedFile(src, operation.scripts, operation.filename);
      if (file) {
        const initial = sliceInitializers(file.source, scriptDetails(file.source, ids, exerciseIds, isTypescript(file.path), false, selectors));
        if (initial) initializers.push(initial);
      }
      for (let i = edits.length - 1; i >= 0; i--) if (edits[i].from >= entry.info.start && edits[i].to <= entry.info.end) edits.splice(i, 1);
      edits.push({ from: entry.info.start, to: entry.info.end, insert: "" });
    } else {
      const code = source.slice(from, to);
      const details = scriptDetails(code, ids, exerciseIds, false, false, selectors);
      edits.push({ from, to, insert: "(()=>{\n" + applyEdits(code, [...details.replacements, ...details.loops]) + "\n})();" });
    }
  }
  for (const [entry, id] of selectors.addedIds) edits.push(attributeEdit(source, entry, "id", id));
  return { markup: rangeText(source, span, edits), initializers };
}
const copyScripts = (scripts) => scripts.length ? "\n<script>\n" + scripts.map((script) => "(()=>{\n" + script + "\n})();").join("\n").replace(/<\/script/gi, "<\\/script") + "\n</script>" : "";
const usedNames = (entries) => entries.flatMap((entry) => [entry.info.attrs.id, entry.info.attrs["data-exercise"], entry.info.attrs.type === "radio" && entry.info.attrs.name]).filter(Boolean);

export function duplicateHtmlFragment(html, options = {}) {
  const { raw } = sourceTree(html), entries = [...raw.values()];
  const ids = new Map(Object.entries(options.idMap || {})), exerciseIds = new Map(Object.entries(options.exerciseIds || {}));
  const used = new Set([...usedNames(entries), ...(options.reservedIds || []), ...ids.values(), ...exerciseIds.values()]);
  const unique = copyNames(entries, used, exerciseIds, ids);
  const selectors = blockSelectors(entries, entries, ids, unique, cssIdentifier);
  const copy = copyMarkup(html, { from: 0, to: html.length }, entries, raw, ids, exerciseIds, unique, options, selectors);
  return { html: copy.markup + copyScripts(copy.initializers), ids: Object.fromEntries(ids), exerciseIds: Object.fromEntries(exerciseIds) };
}

function duplicateEdits(source, target, raw, operation) {
  const entries = [...raw.values()];
  const within = entries.filter((entry) => entry.info.start >= target.info.start && entry.info.end <= target.info.end);
  const lesson = lessonData(raw), exerciseIds = new Map(), ids = new Map();
  const used = new Set([...usedNames(entries), ...(operation.reservedIds || []), ...(lesson?.data.exercises || []).map((exercise) => exercise.id)]);
  const unique = copyNames(within, used, exerciseIds, ids);
  const selectors = blockSelectors(entries, within, ids, unique, cssIdentifier);
  const edits = [], initializers = [];
  const graph = structuralAssets(entries, { ...operation, source });
  for (const part of graph.parts) {
    if (part.kind === "data") continue;
    if (part.kind === "css") {
      if (!part.entry || !within.includes(part.entry)) part.edits.push(...duplicateStyleEdits(part.source, ids, exerciseIds));
      continue;
    }
    const details = scriptDetails(part.source, ids, exerciseIds, isTypescript(part.path), false, selectors, part.analysis);
    if (part.entry && within.includes(part.entry) && !part.module) {
      part.edits.push(...details.originalSelectors); continue;
    }
    const previousEdits = part.edits.length;
    const initial = sliceInitializers(part.source, details, part.module ? part.edits : undefined);
    // A reader or focus helper can mention the selected heading without
    // initializing it. Keep that script unchanged when no behavior is copied.
    if (initial || part.edits.length > previousEdits) part.edits.push(...details.originalSelectors);
    if (!initial) continue;
    if (part.module) {
      // Evaluate in the module that owns the imported bindings and its lexical state.
      part.edits.push({ from: part.source.length, to: part.source.length, insert: "\n;(()=>{\n" + initial + "\n})();" });
    } else part.initial = initial;
  }
  for (const root of graph.roots) {
    const initial = (root.file || root).initial;
    if (!initial) continue;
    const { entry } = root;
    if (entry.info.end > target.info.end)
      edits.push({ from: entry.info.end, to: entry.info.end, insert: copyScripts([initial]) });
    else initializers.push(initial);
  }
  const assets = finishAssets(graph, { ...operation, source }, sharedAssetPaths(graph, operation), edits, attributeEdit, applyEdits);
  const { markup } = copyMarkup(source, { from: target.info.start, to: target.info.end }, within, raw, ids, exerciseIds, unique, operation, selectors, true);
  edits.push({ from: target.info.end, to: target.info.end, insert: "\n" + markup + copyScripts(initializers) });
  if (lesson && exerciseIds.size) {
    lesson.data.exercises = lesson.data.exercises.flatMap((exercise) => {
      const id = exerciseIds.get(exercise.id);
      return id ? [exercise, { ...exercise, id, section: ids.get(exercise.section) || exercise.section }] : [exercise];
    });
    edits.push(lessonDataEdit(lesson.script, lesson.data));
  }
  return { edits, ...assets, selectedStart: mappedPosition(target.info.end, edits, true) + 1,
    structure: { ids: Object.fromEntries(ids), exerciseIds: Object.fromEntries(exerciseIds) } };
}

function interactionAnalysis(source, raw, target, operation) {
  const markup = operation.resourceMarkup ? source + "\n" + operation.resourceMarkup : source;
  const entries = [...raw.values()];
  // Section editors store shared script tags in the surrounding lesson shell.
  if (markup !== source) entries.push(...[...sourceTree(markup).raw.values()].filter(entry => entry.info.start > source.length));
  const graph = pageAssets(entries, { ...operation, source: markup });
  const byNode = new Map(entries.map(entry => [entry.node, entry]));
  const select = sourceSelector(entries);
  const fields = nativeInteraction(graph, entries, target, value => select(value).map(node => byNode.get(node)), source.length);
  return { graph, ...fields };
}

export function inspectInteraction(source, id, operation = {}) {
  const { raw } = sourceTree(source);
  const target = raw.get(id);
  if (!target || !["input", "canvas"].includes(target.info.tag)) return [];
  return interactionAnalysis(source, raw, target, operation).fields.map(({ write, ...field }) => field);
}

export function editElement(source, operation) {
  const { nodes, raw } = sourceTree(source);
  const target = raw.get(operation.id);
  if (!target && operation.kind === "insert" && !operation.id) {
    const container = nodes.find((item) => item.tag === "body") || nodes.find((item) => item.tag === "html");
    const at = container?.closeStart ?? source.length;
    const edits = [{ from: at, to: at, insert: "\n" + newBlock(operation) + "\n" }];
    const next = applyEdits(source, edits);
    return { source: next, edits, selectedId: "n" + (at + 1), nodeMap: nodeMapping(source, next, edits) };
  }
  if (!target) throw new Error("原始碼已更新，請重新選取元素");
  if (!operation.orderPreserved && ["move", "move-up", "move-down", "remove", "duplicate"].includes(operation.kind)) {
    const stable = preserveControlOrder(source, raw, target, operation);
    if (stable) {
      const normalized = applyEdits(source, stable.edits);
      const ids = nodeMapping(source, normalized, stable.edits);
      const scripts = {...operation.scripts, ...stable.createdFiles}, styles = {...operation.styles};
      for (const [path, edits] of Object.entries(stable.scriptEdits || {})) scripts[path] = applyEdits(scripts[path], edits);
      for (const [path, edits] of Object.entries(stable.styleEdits || {})) styles[path] = applyEdits(styles[path], edits);
      const moved = editElement(normalized, {...operation, scripts, styles,
        pages: {...operation.pages, ...(operation.filename && {[operation.filename]: normalized})},
        orderPreserved: true, id: ids[operation.id], target: operation.target ? ids[operation.target] : undefined});
      const createdFiles = {...stable.createdFiles, ...moved.createdFiles};
      const combineAssets = (base, current, changes) => {
        const edits = {};
        for (const [path, list] of Object.entries(changes || {})) current[path] = applyEdits(current[path], list);
        for (const [path, value] of Object.entries(current)) {
          if (Object.hasOwn(createdFiles, path)) createdFiles[path] = value;
          else if (base?.[path] !== undefined && value !== base[path]) edits[path] = [{from: 0, to: base[path].length, insert: value}];
        }
        return edits;
      };
      const scriptEdits = combineAssets(operation.scripts, scripts, moved.scriptEdits);
      const styleEdits = combineAssets(operation.styles, styles, moved.styleEdits);
      return {...moved, edits: [{from: 0, to: source.length, insert: moved.source}], nodeMap: Object.fromEntries(Object.entries(ids).map(([id, next]) => [id, moved.nodeMap[next] ?? null])),
        scriptEdits, styleEdits, createdFiles};
    }
  }
  const { loc, node } = target;
  let edits, scriptEdits, styleEdits, createdFiles, structure;
  const previewIds = {};
  let selectedStart = loc.startOffset;
  let selectedFromOriginal = true;
  const relocations = [];
  const retained = new Map();
  switch (operation.kind) {
    case "unlink": {
      if (node.tagName !== "a") throw new Error("請選取連結。");
      edits = [{from: loc.startOffset, to: loc.startTag.endOffset, insert: ""}, {from: loc.endTag?.startOffset ?? loc.endOffset, to: loc.endOffset, insert: ""}];
      selectedStart = null;
      break;
    }
    case "text": {
      if (VOID.has(node.tagName)) throw new Error("這個元素沒有文字內容");
      const direct = target.parts[operation.part ?? 0];
      if (operation.part !== undefined && !direct) throw new Error("這段文字已變更，請重新選取元素");
      const from = direct?.sourceCodeLocation.startOffset ?? loc.startTag.endOffset;
      const to = direct?.sourceCodeLocation.endOffset ?? from;
      edits = [{ from, to, insert: escapeText(operation.value ?? "") }];
      break;
    }
    case "rich-text": {
      if (VOID.has(node.tagName) || HIDDEN.has(node.tagName))
        throw new Error("請選取要修改的文字");
      edits = [{
        from: loc.startTag.endOffset,
        to: loc.endTag?.startOffset ?? loc.endOffset,
        insert: cleanEditedMarkup(operation.value),
      }];
      break;
    }
    case "text-range": {
      const members=(operation.ids || [operation.id]).map(id => raw.get(id));
      if (!members.length || members.some(item => !item || item.info.parent !== target.info.parent) || members[0] !== target)
        throw new Error("請選取同一區域內的文字。");
      const end=members.at(-1).loc.endOffset;
      const siblings=[...raw.values()].filter(item => item.info.parent===target.info.parent && item.loc.startOffset>=loc.startOffset && item.loc.endOffset<=end);
      if (siblings.length!==members.length || siblings.some((item,index) => item!==members[index])) throw new Error("文字區域已更新，請重新選取。");
      // HTML comments between editable siblings are invisible to the text
      // editor but may carry authored documentation. Keep them beside the
      // nearest retained block (or at the beginning if all preceding blocks
      // were removed).
      const blocks = operation.blocks || [], gaps = new Map();
      for (let index=0; index<members.length-1; index++) {
        const gap=source.slice(members[index].loc.endOffset,members[index+1].loc.startOffset);
        if (!gap.trim()) continue;
        const previous=new Set(members.slice(0,index+1).map(item=>item.info.id));
        let at=-1;
        for(let i=0;i<blocks.length;i++)if(previous.has(blocks[i].nodeIds?.[0]))at=i;
        gaps.set(at,(gaps.get(at)||"")+gap);
      }
      let html=gaps.get(-1)||"";
      for (const [index,block] of blocks.entries()) {
        const value=cleanEditedMarkup(block.html), fragment=parseFragment(value,{sourceCodeLocationInfo:true});
        const elements=[];
        const visit=node=>{if(node.tagName&&node.sourceCodeLocation)elements.push(node);for(const child of node.childNodes||[])visit(child);};
        visit(fragment);
        elements.forEach((element,index)=>{
          const start=loc.startOffset+html.length+element.sourceCodeLocation.startOffset;
          const old=raw.get(block.nodeIds?.[index]);
          if(old && old.loc.startOffset>=loc.startOffset && old.loc.endOffset<=end)retained.set(old.info.id,start);
          if(block.liveIds?.[index])previewIds[block.liveIds[index]]="n"+start;
          if(block.liveIds?.[index]===operation.selection) {selectedStart=start;selectedFromOriginal=false;}
        });
        html+=value+(gaps.get(index)||"")+"\n";
      }
      edits=[{from:loc.startOffset,to:end,insert:html.trimEnd()}];
      if(selectedFromOriginal && operation.blocks?.length){selectedStart=loc.startOffset;selectedFromOriginal=false;}
      break;
    }
    case "split": {
      if (!/^(p|h[1-6]|blockquote|li)$/.test(node.tagName)) throw new Error("請選取要分段的文字");
      const first = cleanEditedMarkup(operation.value);
      const second = cleanEditedMarkup(operation.after);
      const tag = node.tagName === "li" ? "li" : "p";
      const attrs = node.attrs.filter(attr => ["class", "style", "lang", "dir"].includes(attr.name))
        .map(attr => ` ${attr.name}="${escapeAttribute(attr.value)}"`).join("");
      const firstHtml = source.slice(loc.startOffset, loc.startTag.endOffset) + first + `</${node.tagName}>`;
      edits = [{ from: loc.startOffset, to: loc.endOffset, insert: firstHtml + `\n<${tag}${attrs}>${second}</${tag}>` }];
      retained.set(operation.id, loc.startOffset);
      selectedStart = loc.startOffset + firstHtml.length + 1;
      selectedFromOriginal = false;
      break;
    }
    case "replace": {
      const markup = cleanEditedMarkup(operation.value);
      const fragment = parseFragment(markup, { sourceCodeLocationInfo: true });
      const children = fragment.childNodes.filter((child) => child.tagName || child.nodeName === "#text" && child.value.trim());
      if (children.length !== 1 || !children[0].tagName || !children[0].sourceCodeLocation)
        throw new Error("請提供一個完整的內容區塊");
      retained.set(operation.id, loc.startOffset + children[0].sourceCodeLocation.startOffset);
      selectedStart = retained.get(operation.id);
      selectedFromOriginal = false;
      edits = [{ from: loc.startOffset, to: loc.endOffset, insert: markup }];
      break;
    }
    case "tag": {
      const tag = String(operation.value || "").toLowerCase();
      if (!/^(p|h[1-6]|blockquote|pre|div)$/.test(tag) || VOID.has(node.tagName) || HIDDEN.has(node.tagName))
        throw new Error("請選擇段落或標題");
      retained.set(operation.id, loc.startOffset);
      const open = source.slice(loc.startOffset, loc.startTag.endOffset);
      edits = [{ from: loc.startOffset, to: loc.startTag.endOffset, insert: open.replace(/^<[a-z][^\s/>]*/i, "<" + tag) }];
      if (loc.endTag)
        edits.push({ from: loc.endTag.startOffset, to: loc.endTag.endOffset, insert: `</${tag}>` });
      else
        edits.push({ from: loc.endOffset, to: loc.endOffset, insert: `</${tag}>` });
      break;
    }
    case "insert": {
      const destination = blockTarget(target, raw);
      const position = operation.position || (["html", "body", "main", "article", "section"].includes(destination.node.tagName) ? "inside" : "after");
      const at = position === "inside" ? destination.loc.endTag?.startOffset : position === "before" ? destination.loc.startOffset : destination.loc.endOffset;
      if (at == null || (position === "inside" && VOID.has(destination.node.tagName)))
        throw new Error("請選取要插入內容的位置");
      const markup = newBlock(operation);
      edits = [{ from: at, to: at, insert: "\n" + markup + "\n" }];
      selectedStart = at + 1;
      selectedFromOriginal = false;
      break;
    }
    case "interaction-default":
    case "interaction-range":
    case "interaction-field": {
      const analysis = interactionAnalysis(source, raw, target, operation);
      edits = [];
      if (operation.kind === "interaction-default" || operation.kind === "interaction-range") {
        if (target.info.tag !== "input" || !["range", "number"].includes(target.info.attrs.type)) throw new Error("請選取數值欄位。");
        const values = operation.kind === "interaction-range" ? operation.values : {value: operation.value};
        checkInputRange({...target.info.attrs, ...values});
        const value = String(values.value ?? target.info.attrs.value ?? "").trim();
        if (value && !Number.isFinite(Number(value))) throw new Error("請填入數字。");
        edits.push(attributeEdit(source, target, "value", value || null));
        if (operation.kind === "interaction-range") for (const name of ["min", "max", "step"]) if (Object.hasOwn(values, name)) edits.push(attributeEdit(source, target, name, String(values[name]).trim() || null));
        for (const reset of analysis.resets) reset();
      } else {
        const field = analysis.fields.find(item => item.key === operation.key && item.original === operation.original);
        if (!field) throw new Error("這個設定已更新，請重新選取後再修改。");
        field.write(operation);
      }
      for (const part of analysis.attributes) if (part.edits.length) {
        edits.push(attributeEdit(source, part.entry, part.attribute, applyEdits(part.source, part.edits)));
      }
      ({ scriptEdits, createdFiles } = finishAssets(analysis.graph, { ...operation, source }, sharedAssetPaths(analysis.graph, operation), edits, attributeEdit, applyEdits));
      break;
    }
    case "attribute":
      if (target.info.tag === "input" && ["min", "max", "step", "value"].includes(operation.name)) checkInputRange({...target.info.attrs, [operation.name]: operation.value});
      edits = [attributeEdit(source, target, operation.name, operation.value)];
      break;
    case "attributes":
      if (target.info.tag === "input") checkInputRange({...target.info.attrs, ...operation.values});
      edits = Object.entries(operation.values || {}).map(([name, value]) => attributeEdit(source, target, name, value));
      break;
    case "style": {
      const current = target.info.attrs.style || "";
      const values = operation.values || {};
      let style = current;
      for (const [name, value] of Object.entries(values)) {
        if (!/^(--)?[a-zA-Z][a-zA-Z0-9-]*$/.test(name))
          throw new Error("CSS 屬性無效");
        const expression = new RegExp(
          `(^|;)\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:[^;]*(?=;|$)`,
          "gi",
        );
        style = style.replace(expression, (_, before) => before);
        if (value !== null && value !== "")
          style += `${style.trim().endsWith(";") || !style.trim() ? "" : ";"} ${name}: ${value};`;
      }
      edits = [attributeEdit(source, target, "style", style.trim())];
      break;
    }
    case "move": {
      const destination = raw.get(operation.target);
      if (!destination || destination === target) throw new Error("請選取另一個元素");
      const { moving, anchor, placement } = moveDestination(target, destination, operation.position, raw);
      const from = moving.loc.startOffset, to = moving.loc.endOffset;
      const at = placement === "inside" ? anchor.loc.endTag?.startOffset ?? anchor.loc.endOffset
        : placement === "after" ? anchor.loc.endOffset : anchor.loc.startOffset;
      if (at === from || at === to) return { source, edits: [], selectedId: operation.id, nodeMap: Object.fromEntries(nodes.map((item) => [item.id, item.id])) };
      if (at == null || (at > from && at < to)) throw new Error("無法移到自己的內容中");
      selectedStart = at > to ? at - (to - from) : at;
      selectedFromOriginal = false;
      relocations.push({ from, to, start: selectedStart });
      edits = [{ from, to, insert: "" }, { from: at, to: at, insert: source.slice(from, to) }];
      break;
    }
    case "move-up":
    case "move-down": {
      const siblings = nodes.filter(
        (n) => n.parent === target.info.parent && n.id !== operation.id,
      );
      const other =
        operation.kind === "move-up"
          ? siblings.filter((n) => n.end <= loc.startOffset).at(-1)
          : siblings.find((n) => n.start >= loc.endOffset);
      if (!other) return { source, edits: [], selectedId: operation.id, nodeMap: Object.fromEntries(nodes.map((item) => [item.id, item.id])) };
      return editElement(source, {
        ...operation,
        id: operation.id,
        kind: "move",
        target: other.id,
        position: operation.kind === "move-up" ? "before" : "after",
      });
    }

    case "exercise": {
      const script = [...raw.values()].find((item) => item.node.tagName === "script" && item.info.attrs.id === "lesson-data");
      if (!script) throw new Error("這份講義沒有題目資料");
      const data = JSON.parse(script.info.text);
      const exercise = data.exercises?.find((item) => item.id === operation.exerciseId);
      if (!exercise) throw new Error("請選擇要修改的題目");
      const values = operation.values || {};
      for (const key of ["prompt", "options", "answer", "feedback"])
        if (Object.hasOwn(values, key)) exercise[key] = values[key];
      if (exercise.kind === "choice") {
        if (!Array.isArray(exercise.options) || exercise.options.length < 2)
          throw new Error("選擇題至少需要兩個選項");
        exercise.options = exercise.options.map(String);
        exercise.answer = Number(exercise.answer);
        if (!Number.isInteger(exercise.answer) || exercise.answer < 0 || exercise.answer >= exercise.options.length)
          throw new Error("請選擇正確答案");
        exercise.feedback = exercise.options.map((_, index) => String(exercise.feedback?.[index] ?? ""));
      }
      edits = [];
      if (Object.hasOwn(values, "prompt")) {
        const prompt = [...raw.values()].find((item) => item.info.attrs.id === "prompt-" + exercise.id);
        if (prompt) edits.push({ from: prompt.loc.startTag.endOffset, to: prompt.loc.endTag?.startOffset ?? prompt.loc.endOffset, insert: escapeText(exercise.prompt) });
      }
      if (exercise.kind === "choice" && Object.hasOwn(values, "options")) {
        const form = [...raw.values()].find((item) => item.info.attrs["data-exercise"] === exercise.id);
        const labels = [...raw.values()].filter((item) => item.node.tagName === "label" && item.info.attrs.for?.startsWith(exercise.id + "-") && (!form || item.loc.startOffset > form.loc.startOffset && item.loc.endOffset < form.loc.endOffset));
        const inputs = [...raw.values()].filter((item) => item.node.tagName === "input" &&
          item.info.attrs.type === "radio" && labels.some(label => label.info.attrs.for === item.info.attrs.id));
        const wrappers = new Set();
        for (const label of labels) {
          const index = Number(label.info.attrs.for.slice(exercise.id.length + 1));
          if (!Number.isInteger(index)) continue;
          if (index < exercise.options.length)
            edits.push({ from: label.loc.startTag.endOffset, to: label.loc.endTag?.startOffset ?? label.loc.endOffset, insert: escapeText(exercise.options[index]) });
          else {
            const parent = raw.get(label.info.parent);
            if (parent && (parent.info.attrs.class || "").split(/\s+/).includes("option")) wrappers.add(parent);
            else {
              edits.push({ from: label.loc.startOffset, to: label.loc.endOffset, insert: "" });
              const input = inputs.find(item => item.info.attrs.id === label.info.attrs.for);
              if (input) edits.push({ from: input.loc.startOffset, to: input.loc.endOffset, insert: "" });
            }
          }
        }
        for (const wrapper of wrappers)
          edits.push({ from: wrapper.loc.startOffset, to: wrapper.loc.endOffset, insert: "" });
        const existingCount = labels.length;
        if (form && exercise.options.length > existingCount) {
          const lastLabel = labels.at(-1), parent = lastLabel && raw.get(lastLabel.info.parent);
          const wrapped = Boolean(parent && (parent.info.attrs.class || "").split(/\s+/).includes("option"));
          const anchor = wrapped ? parent : lastLabel;
          const fieldset = [...raw.values()].find((item) => item.node.tagName === "fieldset" && item.loc.startOffset > form.loc.startOffset && item.loc.endOffset < form.loc.endOffset);
          const at = anchor?.loc.endOffset ?? fieldset?.loc.endTag?.startOffset ?? form.loc.endTag?.startOffset;
          const name = escapeAttribute(inputs[0]?.info.attrs.name ?? "answer");
          if (at != null) {
            const insert = exercise.options.slice(existingCount).map((option, offset) => {
              const index = existingCount + offset;
              const id = escapeAttribute(exercise.id + "-" + index);
              const controls = '<input type="radio" name="' + name + '" id="' + id + '" value="' + index + '" required><label for="' + id + '">' + escapeText(option) + "</label>";
              return wrapped ? '<div class="option">' + controls + "</div>" : controls;
            }).join("");
            edits.push({ from: at, to: at, insert });
          }
        }
      }
      const serialized = JSON.stringify(data).replaceAll("<", "\\u003c");
      edits.push({ from: script.loc.startTag.endOffset, to: script.loc.endTag?.startOffset ?? script.loc.endOffset, insert: serialized });
      break;
    }

    case "image": {
      const image = node.tagName === "img" ? target : [...raw.values()].find((item) => item.node.tagName === "img" && item.loc.startOffset > loc.startOffset && item.loc.endOffset < loc.endOffset);
      if (!image) throw new Error("請選取圖片");
      edits = [attributeEdit(source, image, "src", operation.src ?? "")];
      for (const name of ["srcset", "sizes"])
        if (Object.hasOwn(image.info.attrs, name)) edits.push(attributeEdit(source, image, name, null));
      if (Object.hasOwn(operation, "alt")) edits.push(attributeEdit(source, image, "alt", operation.alt));
      const picture = raw.get(image.info.parent);
      if (picture?.node.tagName === "picture")
        for (const item of raw.values())
          if (item.node.tagName === "source" && item.info.parent === picture.info.id)
            edits.push({ from: item.loc.startOffset, to: item.loc.endOffset, insert: "" });
      break;
    }
    case "caption": {
      const figure = node.tagName === "figure" ? target : [...raw.values()].find((item) => item.node.tagName === "figure" && item.loc.startOffset < loc.startOffset && item.loc.endOffset > loc.endOffset);
      const value = String(operation.value ?? operation.text ?? "");
      const caption = figure && [...raw.values()].find((item) => item.node.tagName === "figcaption" && item.loc.startOffset > figure.loc.startOffset && item.loc.endOffset < figure.loc.endOffset);
      if (caption) {
        edits = value ? [{ from: caption.loc.startTag.endOffset, to: caption.loc.endTag?.startOffset ?? caption.loc.endOffset, insert: escapeText(value) }]
          : [{ from: caption.loc.startOffset, to: caption.loc.endOffset, insert: "" }];
      } else if (figure?.loc.endTag) {
        edits = value ? [{ from: figure.loc.endTag.startOffset, to: figure.loc.endTag.startOffset, insert: `<figcaption>${escapeText(value)}</figcaption>` }] : [];
      } else if (node.tagName === "img") {
        retained.set(operation.id, loc.startOffset + "<figure>".length);
        edits = [{ from: loc.startOffset, to: loc.endOffset, insert: `<figure>${source.slice(loc.startOffset, loc.endOffset)}${value ? `<figcaption>${escapeText(value)}</figcaption>` : ""}</figure>` }];
      } else throw new Error("請選取圖片");
      break;
    }
    case "add-column":
    case "delete-column":
    case "delete-row":
    case "add-row": {
      const result = tableEdits(source, target, raw, operation);
      edits = result.edits;
      relocations.push(...result.relocations);
      selectedStart = result.table.loc.startOffset;
      break;
    }
    case "duplicate": {
      const result = duplicateEdits(source, target, raw, operation);
      selectedStart = result.selectedStart;
      selectedFromOriginal = false;
      ({ edits, scriptEdits, styleEdits, createdFiles, structure } = result);
      break;
    }
    case "remove": {
      selectedStart = null;
      const result = removeEdits(source, target, raw, operation);
      ({ edits, scriptEdits, styleEdits, createdFiles, structure } = result);
      break;
    }
    default:
      throw new Error("未知的元素操作");
  }
  if (operation.kind === "text" || operation.kind === "rich-text") syncExerciseText(source, target, raw, edits);
  const next = applyEdits(source, edits);
  const nodeMap = nodeMapping(source, next, edits, relocations, retained);
  let selectedId = selectedStart == null ? null : selectedFromOriginal ? nodeMap["n" + selectedStart] : "n" + selectedStart;
  if (operation.nextSelection && Object.hasOwn(nodeMap, operation.nextSelection))
    selectedId = nodeMap[operation.nextSelection];
  return { source: next, edits, selectedId, nodeMap, ...(Object.keys(previewIds).length ? {previewIds} : {}), ...(structure && { structure }), ...(createdFiles && Object.keys(createdFiles).length ? { createdFiles } : {}), ...(scriptEdits && Object.keys(scriptEdits).length ? { scriptEdits } : {}), ...(styleEdits && Object.keys(styleEdits).length ? { styleEdits } : {}) };
}

const defaultTableStyles = `@layer kanso-table-defaults {
  :where(table) { width: 100%; max-width: 100%; margin-block: 1.25rem; border-collapse: collapse; text-align: start; }
  :where(th, td) { padding: .65em .85em; border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent); text-align: inherit; vertical-align: top; overflow-wrap: break-word; }
  :where(th) { background: color-mix(in srgb, currentColor 5%, transparent); }
  @media (max-width: 640px) {
    :where(table) { display: block; overflow-x: auto; overscroll-behavior-x: contain; }
    :where(th, td) { min-width: 8rem; max-width: 20rem; }
  }
}`;

function tableDefaultsInsertion(source, nodes) {
  if (nodes.some(node => node.tag === "style" && Object.hasOwn(node.attrs, "data-kanso-table-defaults"))) return null;
  const at = nodes.find(node => node.tag === "head")?.openEnd
    ?? nodes.find(node => node.tag === "html")?.openEnd
    ?? source.match(/^\s*<!doctype\b[^>]*>/i)?.[0].length ?? 0;
  return { at, insert: `<style data-kanso-table-defaults>${defaultTableStyles}</style>` };
}

export function withTableDefaults(source) {
  const insertion = tableDefaultsInsertion(source, sourceTree(source).nodes);
  return insertion ? source.slice(0, insertion.at) + insertion.insert + source.slice(insertion.at) : source;
}

export function instrumentHtml(source, bridge) {
  const { nodes } = sourceTree(source);
  const insertions = nodes
    .filter((n) => !n.hidden)
    .map((n) => {
      const tag = source.slice(n.start, n.openEnd);
      const at = n.openEnd - (tag.endsWith("/>") ? 2 : 1);
      return { at, insert: ` data-kanso-node="${n.id}"${n.editable ? ' data-kanso-editable="true" data-kanso-source="' + escapeAttribute(source.slice(n.openEnd, n.closeStart)) + '"' : ""}${n.editable && !n.textContent.trim() ? ' data-kanso-empty=""' : ""}` };
    });
  const defaults = tableDefaultsInsertion(source, nodes);
  if (defaults) insertions.push(defaults);
  const end =
    nodes.find((node) => node.tag === "body")?.closeStart ?? source.length;
  insertions.push({
    at: end,
    insert: `<script data-kanso-bridge>${bridge}</script>`,
  });
  const firstScript = nodes.find(node => node.tag === "script");
  if (firstScript) insertions.push({ at: firstScript.start, insert: `<script data-kanso-bridge>(${installRenderedEvents.toString()})();window.__kansoPreviewErrors=[];window.__kansoCaptureError=function(e){var item={type:"error",message:e.message||String(e.reason),filename:e.filename,line:e.lineno};window.__kansoPreviewErrors.push(item);if(window.__kansoReportError)window.__kansoReportError(item)};addEventListener("error",window.__kansoCaptureError);addEventListener("unhandledrejection",window.__kansoCaptureError);</script>` });
  // Walk right to left to retain insertion order at tied source positions.
  const chunks = [];
  let right = source.length;
  for (const { at, insert } of insertions.sort((a, b) => b.at - a.at)) {
    chunks.push(source.slice(at, right), insert);
    right = at;
  }
  chunks.push(source.slice(0, right));
  return chunks.reverse().join("");
}
