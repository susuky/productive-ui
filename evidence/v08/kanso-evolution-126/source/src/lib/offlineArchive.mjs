// Browser-side serialization uses the existing native transfer format.
// The block/Markdown/YAML/database serializers below follow server/transfer.mjs,
// server/obsidian-vault.mjs and server/portable-database.mjs.
import { markdownLanguage } from "@codemirror/lang-markdown";
import { parseFragment } from "parse5";
import { isMap, parseDocument } from "yaml";
import { strToU8 } from "fflate";
const list = value => !value ? [] : Array.isArray(value) ? value : [value];
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const filename = name => String(name || "筆記").replace(/[\\/:*?"<>|]/g, "_");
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
const frontMatter = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/;
const key = (name) => name.replace(/\.(md|markdown)$/i, "").normalize("NFC").toLowerCase();
const strings = (value) => (Array.isArray(value) ? value : value == null ? [] : [value])
  .filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean);

function vaultDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(?:[Tt ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:[Zz]|[+-]\d{2}:?\d{2}))?$/.test(value)) return;
  const day = value.slice(0, 10), calendar = new Date(day + "T00:00:00Z");
  if (!Number.isFinite(calendar.valueOf()) || calendar.toISOString().slice(0, 10) !== day) return;
  const parsed = new Date(value);
  return Number.isFinite(parsed.valueOf()) ? parsed.toISOString() : undefined;
}

export function vaultMarkdown(source, note, aliases = []) {
  const match = frontMatter.exec(source);
  const doc = parseDocument(match ? match[1] : "", { schema: "core" });
  // Keep malformed or non-mapping front matter verbatim.
  if (doc.errors.length || (doc.contents && !isMap(doc.contents))) return source;
  doc.set("title", note.title);
  doc.set("created", note.created_at);
  doc.set("updated", note.updated_at);
  doc.set("tags", note.tags || []);
  const names = [...new Set([...vaultMetadata(source).aliases, ...aliases])].filter(name => name !== note.title);
  if (names.length) doc.set("aliases", names);
  if (note.source_url) doc.set("source_url", note.source_url);
  return "---\n" + doc.toString() + "---\n" + (match ? source.slice(match[0].length) : "\n" + source);
}

export function vaultMetadata(source) {
  const match = frontMatter.exec(source);
  if (!match) return { tags: [], aliases: [], end: 0 };
  const doc = parseDocument(match[1], { schema: "core" });
  if (doc.errors.length) return { tags: [], aliases: [], end: match[0].length };
  let values;
  try { values = doc.toJS({ maxAliasCount: 100 }); }
  catch { return { tags: [], aliases: [], end: match[0].length }; }
  const tags = strings(values?.tags ?? values?.tag).map((tag) => tag.replace(/^#/, "")).filter(Boolean);
  return {
    tags: [...new Set(tags)], aliases: strings(values?.aliases ?? values?.alias), end: match[0].length,
    ...(typeof values?.title === "string" && values.title.trim() && { title: values.title.trim() }),
    ...(typeof values?.source_url === "string" && { source_url: values.source_url }),
    created_at: vaultDate(values?.created ?? values?.created_at),
    updated_at: vaultDate(values?.updated ?? values?.updated_at ?? values?.modified),
  };
}

const scalar = value => value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
const csvCell = value => /[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
const markdownCell = value => scalar(value).replace(/[&<>|\\`*_\[\]~]/g, char => "&#" + char.codePointAt(0) + ";")
  .replaceAll("\r", "&#13;").replaceAll("\n", "<br>");

export function databasePortable(note, references = {}) {
  const content = note.content || {}, properties = content.properties || [], rows = content.rows || [];
  const ids = new Set(properties.map(property => property.id));
  const metadata = {
    format: "kanso-database", version: 1, title: note.title, properties,
    ...(Object.keys(references).length && { references }),
    rows: rows.map(row => ({
      title: scalar(row.title),
      extra: Object.fromEntries(Object.entries(row).filter(([key]) => !ids.has(key))),
      values: Object.fromEntries(properties.filter(property => Object.hasOwn(row, property.id) && typeof row[property.id] !== "string")
        .map(property => [property.id, row[property.id] === null ? "null" : typeof row[property.id]])),
    })),
  };
  const lines = [properties.map(property => property.name), ...rows.map(row => properties.map(property => scalar(row[property.id])))];
  const csv = lines.map(row => row.map(value => csvCell(String(value))).join(",")).join("\r\n") + "\r\n";
  const table = [lines[0].map(markdownCell), properties.map(() => "---"), ...lines.slice(1).map(row => row.map(markdownCell))]
    .map(row => "| " + row.join(" | ") + " |").join("\n");
  // The table/CSV contains the values; metadata supplies field types and row links.
  // Escaping '<' keeps user titles and field names from ending the HTML comment.
  const encoded = JSON.stringify(metadata).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
  return { csv, markdown: "<!-- kanso-database\n" + encoded + "\n-->\n\n# " + markdownCell(note.title) + "\n\n" + table + "\n" };
}


const portableName = value => {
 const sanitized = filename(value).replace(/^[.\s]+|[.\s]+$/g, "");
 let result = "", bytes = 0;
 for (const character of sanitized) {
  const size = new TextEncoder().encode(character).length;
  if (bytes + size > 200) break;
  result += character; bytes += size;
 }
 return result.replace(/[.\s]+$/g, "") || "未命名";
};
const relative = (file, target) => {
 const from = file.split("/").slice(0, -1), to = target.split("/");
 while (from.length && to.length && from[0] === to[0]) { from.shift(); to.shift(); }
 return [...from.map(() => ".."), ...to].map(encodeURIComponent).join("/");
};
export function nativeNotePaths(manifest) {
 const books = new Map(manifest.notebooks.map(book => [book.id, book])), folders = new Map(), siblings = new Map();
 for (const book of manifest.notebooks) {
  const name = portableName(book.name), group = book.parent_id || "";
  if (!siblings.has(group)) siblings.set(group, new Set());
  const used = siblings.get(group);
  let unique = name;
  for (let copy = 2; used.has(unique.toLowerCase()); copy++) unique = name + " (" + copy + ")";
  used.add(unique.toLowerCase()); folders.set(book.id, unique);
 }
 const folderPath = id => {
  const parts = [], seen = new Set();
  for (let book = books.get(id); book && !seen.has(book.id); book = books.get(book.parent_id)) {
   seen.add(book.id); parts.unshift(folders.get(book.id));
  }
  return parts;
 };
 const paths = new Map(), used = new Set();
 for (const note of manifest.notes) {
  const stem = [note.trashed ? "trash" : "notes", ...folderPath(note.notebook_id), portableName(note.title)].join("/");
  let file = stem + ".md";
  for (let copy = 2; used.has(file.toLowerCase()); copy++) file = stem + " (" + copy + ").md";
  used.add(file.toLowerCase()); paths.set(note.id, file);
 }
 return paths;
}
export function writeNativeNoteFiles(entries, manifest, previous) {
 const paths = nativeNotePaths(manifest), oldPaths = nativeNotePaths(previous);
 const notes = new Map(manifest.notes.map(note => [note.id, note]));
 const origins = new Set([...manifest.sourceOrigins, location.origin]);
 const attachments = new Map(manifest.attachments.map(file => [file.id, "attachments/" + file.path]));
 for (const [id, file] of oldPaths) {
  if (file !== paths.get(id)) { delete entries[file]; delete entries[file.slice(0, -3) + ".csv"]; }
 }
 const usedProjectNames = new Set();
 for (const note of manifest.notes) {
  const file = paths.get(note.id);
  let markdown;
  const content = note.content || {};
  if (note.kind === "database") {
   const source = content.databaseSourceId && notes.get(content.databaseSourceId);
   const materialized = source ? {...note,content:{...content,properties:source.content.properties,rows:source.content.rows}} : note;
   const portable = databasePortable(materialized, Object.fromEntries([...paths].map(([id,target]) => [id,relative(file,target)])));
   markdown = portable.markdown;
   entries[file.slice(0,-3)+".csv"] = strToU8(portable.csv);
  } else if (note.kind === "document") markdown = blockMarkdown(content.blocks);
  else if (note.kind === "markdown") markdown = content.markdown || "";
  else if (note.kind === "canvas") markdown = "# " + note.title + "\n\n" + (content.elements || []).filter(element => !element.isDeleted && element.type === "text")
   .map(element => (element.customData?.noteCardPart === "title" ? "## " : "") + (element.originalText || element.text || "")).join("\n\n") + "\n";
  else if (note.kind === "html") markdown = content.files?.[content.entry || "index.html"] || "";
  else markdown = "~~~json\n" + JSON.stringify(content,null,2) + "\n~~~";
  if (markdown.includes("/attachments/") || markdown.includes("note=") || markdown.includes("[["))
   markdown = rewriteMarkdownUrls(markdown,address => {
    let url; try { url = new URL(address,location.origin); } catch { return; }
    if (!origins.has(url.origin)) return;
    if (!(url.pathname === "/" && url.searchParams.get("note")) && !url.pathname.startsWith("/attachments/")) return;
    const target = url.pathname === "/" ? paths.get(url.searchParams.get("note")) : attachments.get(url.pathname.split("/")[2]);
    if (!target) return;
    let fragment = url.hash;
    if (url.pathname === "/") {
     const destination = notes.get(url.searchParams.get("note"));
     let block = fragment.slice(1) || url.searchParams.get("block");
     if (fragment) { try { block = decodeURIComponent(block); } catch {} }
     if (block) fragment = "#" + encodeURIComponent(destination?.kind === "document" && containsBlock(destination.content.blocks,block) ? portableBlockAnchor(block) : block);
    }
    return relative(file,target) + fragment;
   },undefined,reference => {
    const [name,...sections] = reference.split("#"), target = name.trim();
    const destination = target ? notes.get(target) || manifest.notes.filter(item => !item.trashed && (item.title === target || manifest.aliases.some(alias => alias.note_id === item.id && alias.title === target)))
     .sort((a,b) => a.created_at.localeCompare(b.created_at))[0] : note;
    if (!destination || !paths.has(destination.id)) return;
    const params = new URLSearchParams({note:destination.id});
    if (sections.length) params.set("block",sections.join("#").trim());
    return {title:destination.title,url:"/?"+params};
   });
  if (note.kind === "document" || note.kind === "markdown")
   markdown = vaultMarkdown(markdown,note,manifest.aliases.filter(alias => alias.note_id === note.id).map(alias => alias.title));
  entries[file] = strToU8(markdown);
  const prefix = portableName(note.title) + "-" + filename(note.id.slice(0,8));
  let name = prefix;
  for (let copy = 2; usedProjectNames.has(name.toLowerCase()); copy++) name = prefix + "-" + copy;
  usedProjectNames.add(name.toLowerCase());
  if (note.kind === "html") {
   for (const [path,value] of Object.entries(content.files || {})) entries["projects/"+name+"/"+path] = strToU8(String(value));
   for (const asset of manifest.htmlAssets.filter(asset => asset.note_id === note.id)) entries["projects/"+name+"/"+asset.path] = entries["html-assets/"+note.id+"/"+asset.path];
  }
 }
}

function blocksText(blocks) {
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
export function contentPreview(kind, content = {}) {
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
  const preview = kind === "document" ? blocksText(content.blocks || []) : content.markdown || "";
  // Empty anchors in portable Markdown carry navigation, not preview text.
  return (kind === "markdown" ? preview.replace(/<a\s+id="kanso-block-[^"]*"><\/a>/g, "") : preview)
    .replace(/\[\[([^\]]+)\]\]/g, (_, link) => {
      const [destination, ...label] = link.split("|");
      return label.join("|").trim() || destination.split("#")[0].trim();
    })
    .slice(0, 180);
}
