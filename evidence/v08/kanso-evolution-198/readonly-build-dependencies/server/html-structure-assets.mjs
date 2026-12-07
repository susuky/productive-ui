import { javascriptLanguage } from "@codemirror/lang-javascript";
import { cssLanguage } from "@codemirror/lang-css";
import { scriptStructure, argsOf } from "./html-script-syntax.mjs";

export function linkedFile(reference, files = {}, filename, absoluteKeys = filename?.startsWith("/")) {
  if (!reference || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(reference)) return null;
  try {
    const base = new URL(filename || "index.html", "https://kanso.invalid/");
    const url = new URL(reference, base);
    if (url.origin !== "https://kanso.invalid") return null;
    const absolute = decodeURIComponent(url.pathname), relative = absolute.slice(1);
    for (const path of absoluteKeys ? [absolute, relative] : [relative, absolute])
      if (Object.hasOwn(files, path)) return { path, source: files[path] };
  } catch { return null; }
  if (filename) return null;
  // Fragments passed without a source path can still refer to a single named asset.
  const suffix = reference.replace(/^(?:\.\.?\/)+/, "").split(/[?#]/)[0];
  const matches = Object.keys(files).filter(path => path === suffix || path.endsWith("/" + suffix));
  return matches.length === 1 ? { path: matches[0], source: files[matches[0]] } : null;
}

const literalDataScripts = new Map();
function isLiteralDataScript(source) {
  if (literalDataScripts.has(source)) return literalDataScripts.get(source);
  const assignment = /^\s*(?:(?:window|globalThis)\s*\.\s*[$\w]+|(?:const|let|var)\s+[$\w]+)\s*=\s*(?=[{[])/.exec(source);
  let data = false;
  if (assignment) {
    try { JSON.parse(source.slice(assignment[0].length).trim().replace(/;\s*$/, "")); data = true; } catch {}
  }
  literalDataScripts.set(source, data);
  if (literalDataScripts.size > 24) literalDataScripts.delete(literalDataScripts.keys().next().value);
  return data;
}

const importReferences = new Map();
function imports(code, kind) {
  if (kind === "data") return [];
  const key = kind + ":" + code;
  if (importReferences.has(key)) return importReferences.get(key);
  const refs = [];
  const tree = (kind === "css" ? cssLanguage : javascriptLanguage).parser.parse(code);
  let syntax;
  tree.iterate({ enter(cursor) {
    const node = cursor.node;
    if (kind === "css") {
      if (node.name !== "ImportStatement") return;
      const url = node.getChild("CallLiteral");
      const literal = node.getChild("StringLiteral") || url?.getChild("StringLiteral") || url?.getChild("ParenthesizedContent");
      if (literal) {
        const token = code.slice(literal.from, literal.to);
        const reference = token.trim().replace(/^(['"])([\s\S]*)\1$/, "$2");
        refs.push({ from: literal.from, to: literal.to, reference });
      }
      return false;
    }
    if (node.name === "CallExpression" && /^(?:fetch|(?:window|globalThis)\.fetch)$/.test(code.slice(node.firstChild.from, node.firstChild.to))) {
      let argument = argsOf(node.getChild("ArgList"))[0], documentRelative = true;
      syntax ||= scriptStructure(code);
      if (argument?.name === "NewExpression" && code.slice(argument.firstChild.from, argument.firstChild.to) === "new") {
        const constructor = argument.getChild("VariableName"), [reference, base] = argsOf(argument.getChild("ArgList"));
        if (!constructor || code.slice(constructor.from, constructor.to) !== "URL") return;
        const baseText = base && code.slice(base.from, base.to);
        if (baseText === "import.meta.url") documentRelative = false;
        else if (!["document.baseURI", "location.href", "window.location.href"].includes(baseText)) return;
        argument = reference;
      }
      const reference = syntax.valueOf(argument);
      if (typeof reference === "string") refs.push({from: argument.from, to: argument.to, reference, documentRelative, kind: "data"});
      return;
    }
    if (!["ImportDeclaration", "ExportDeclaration", "DynamicImport"].includes(node.name)) return;
    const literal = node.getChild("String");
    if (literal) {
      const reference = code.slice(literal.from + 1, literal.to - 1);
      if (/^(?:\.{1,2}\/|\/)/.test(reference)) refs.push({ from: literal.from, to: literal.to, reference });
    }
  } });
  importReferences.set(key, refs);
  if (importReferences.size > 32) importReferences.delete(importReferences.keys().next().value);
  return refs;
}

export function prepareAssetImports(source, kind) {
  if (kind === "js" && isLiteralDataScript(source)) return "data";
  imports(source, kind);
  return kind;
}

export function pageAssets(entries, operation) {
  const files = new Map(), roots = [], elements = [...entries];
  const baseHref = elements.find(entry => entry.info.tag === "base" && Object.hasOwn(entry.info.attrs, "href"))?.info.attrs.href;
  let documentBase = operation.filename;
  if (baseHref) {
    try { documentBase = new URL(baseHref, new URL(operation.filename || "index.html", "https://kanso.invalid/")).href; }
    catch { /* An invalid base leaves the page URL in effect. */ }
  }
  const load = (reference, from, kind, module = false) => {
    const asset = linkedFile(reference, kind === "css" ? operation.styles : operation.scripts, from, operation.filename?.startsWith("/"));
    if (!asset) return null;
    const existing = files.get(asset.path);
    if (existing) {
      if (module) existing.module = true;
      return existing;
    }
    if (kind === "js" && isLiteralDataScript(asset.source)) kind = "data";
    const file = { ...asset, kind, module, refs: [], edits: [] };
    files.set(file.path, file);
    file.refs = references(file.source, file.path, kind);
    return file;
  };
  function references(code, path, kind) {
    return imports(code, kind).flatMap(ref => {
      const file = load(ref.reference, ref.documentRelative ? documentBase : path, ref.kind || (/\.json(?:[?#]|$)/i.test(ref.reference) ? "data" : kind), kind === "js" && !ref.documentRelative);
      return file ? [{ ...ref, file }] : [];
    });
  }
  for (const entry of elements) {
    const { attrs, tag, openEnd, closeStart } = entry.info;
    const css = tag === "style" || (tag === "link" && attrs.rel?.toLowerCase().split(/\s+/).includes("stylesheet"));
    if (!css && (tag !== "script" || !/^(?:|module|(?:text|application)\/(?:java|ecma)script)$/i.test(attrs.type || ""))) continue;
    const kind = css ? "css" : "js", module = kind === "js" && attrs.type?.toLowerCase() === "module";
    const attribute = tag === "link" ? "href" : "src", reference = attrs[attribute];
    if (reference) {
      if (operation.preserveExternalScripts) continue;
      const file = load(reference, documentBase, kind, module);
      if (file) roots.push({ entry, kind, module, attribute, reference, file });
    } else if (tag !== "link") {
      const source = operation.source.slice(openEnd, closeStart);
      roots.push({ entry, kind, module, source, edits: [], refs: operation.preserveExternalScripts ? [] : references(source, documentBase, kind) });
    }
  }
  return { files, roots, documentBase };
}

const baseName = path => path.slice(path.lastIndexOf("/") + 1);
function forkPath(path, filename, taken) {
  const dot = path.lastIndexOf(".");
  const stem = dot > path.lastIndexOf("/") ? path.slice(0, dot) : path;
  const extension = path.slice(stem.length);
  const page = (filename || "index.html").replace(/^\/+|\.html?$/gi, "").replace(/[^a-z\d_\p{L}-]+/giu, "-") || "page";
  const prefix = stem + ".kanso-" + page;
  let next = prefix + extension;
  for (let i = 2; taken.has(next); i++) next = prefix + "-" + i + extension;
  taken.add(next);
  return next;
}

function replaceBasename(reference, next) {
  const suffix = reference.search(/[?#]/);
  const path = suffix < 0 ? reference : reference.slice(0, suffix);
  return path.slice(0, path.lastIndexOf("/") + 1) + encodeURIComponent(baseName(next)) + (suffix < 0 ? "" : reference.slice(suffix));
}

// Copy shared assets on write. A shared importer also needs a page-local copy when
// its child URL changes. Assign all paths first so diamonds and cycles keep one module instance.
export function finishAssets(graph, operation, shared, html, attributeEdit, applyEdits) {
  const forks = new Map(), createdFiles = {}, scriptEdits = {}, styleEdits = {};
  const taken = new Set([...Object.keys(operation.scripts || {}), ...Object.keys(operation.styles || {})]);
  const parents = new Map();
  for (const file of graph.files.values()) for (const ref of file.refs) {
    const incoming = parents.get(ref.file) || [];
    incoming.push(file);
    parents.set(ref.file, incoming);
  }
  function fork(file) {
    if (forks.has(file) || !shared.has(file.path)) return;
    forks.set(file, forkPath(file.path, operation.filename, taken));
    for (const parent of parents.get(file) || []) fork(parent);
  }
  for (const file of graph.files.values()) if (file.edits.length) fork(file);
  function redirect(part) {
    // Resolve references in the edited source. A whole-script replacement may
    // still read a data file that has just become local to this page.
    const updated = applyEdits(part.source, part.edits), redirects = [];
    for (const ref of imports(updated, part.kind)) {
      const asset = linkedFile(ref.reference, {...operation.scripts, ...operation.styles},
        ref.documentRelative ? graph.documentBase : part.path || graph.documentBase, operation.filename?.startsWith("/"));
      const file = asset && graph.files.get(asset.path);
      if (file && forks.has(file)) redirects.push({from: ref.from, to: ref.to,
        insert: JSON.stringify(replaceBasename(ref.reference, forks.get(file)))});
    }
    if (redirects.length) part.edits = [{from: 0, to: part.source.length, insert: applyEdits(updated, redirects)}];
  }
  for (const file of graph.files.values()) {
    redirect(file);
    if (forks.has(file)) createdFiles[forks.get(file)] = applyEdits(file.source, file.edits);
    else if (file.edits.length) (file.kind === "css" ? styleEdits : scriptEdits)[file.path] = file.edits;
  }
  for (const root of graph.roots) {
    if (root.file) {
      if (forks.has(root.file)) html.push(attributeEdit(operation.source, root.entry, root.attribute, replaceBasename(root.reference, forks.get(root.file))));
    } else {
      redirect(root);
      const start = root.entry.info.openEnd;
      for (const edit of root.edits) html.push({ ...edit, from: edit.from + start, to: edit.to + start });
    }
  }
  return { createdFiles, scriptEdits, styleEdits, redirectedPaths: Object.fromEntries([...forks].map(([file, path]) => [file.path, path])) };
}
