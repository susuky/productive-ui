import { javascriptLanguage } from "@codemirror/lang-javascript";
import { jsonLanguage } from "@codemirror/lang-json";
import { parseFragment } from "parse5";
import { sourceTree, applyEdits, scopePageEdits } from "./html-source.mjs";

const textOf = (node) => node.nodeName === "#text" ? node.value : (node.childNodes || []).map(textOf).join("");
const plainTextOf = (node) => {
  if (node.nodeName === "#text") return node.value;
  if (node.tagName === "br") return "\n";
  let text = "", previousBlock = false;
  for (const child of node.childNodes || []) {
    const block = /^(div|p|li|tr|blockquote|pre|h[1-6])$/.test(child.tagName || "");
    if ((block || previousBlock) && text && !text.endsWith("\n")) text += "\n";
    text += plainTextOf(child); previousBlock = block;
  }
  return text;
};
const stringEscapes = /\\(?:u\{([0-9a-f]+)\}|u([0-9a-f]{4})|x([0-9a-f]{2})|(\r\n|[\n\r])|([\s\S]))/gi;
const unescapeString = (raw) => {
  if (!["'", '"', "`"].includes(raw[0]) || raw.at(-1) !== raw[0]) return null;
  return raw.slice(1, -1).replace(stringEscapes,
    (_match, point, unicode, hex, newline, escaped) => {
      if (point || unicode || hex) return String.fromCodePoint(parseInt(point || unicode || hex, 16));
      if (newline) return "";
      return ({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", "0": "\0" })[escaped] ?? escaped;
    });
};
const children = (node) => {
  const result = [];
  for (let child = node.firstChild; child; child = child.nextSibling) result.push(child);
  return result;
};
const walk = (node, visit) => {
  visit(node);
  for (let child = node.firstChild; child; child = child.nextSibling) walk(child, visit);
};

// Keep each leaf's original range so editing one repeated label preserves the
// rest of the JSON document, including formatting and escaped property names.
function readJson(path, input) {
  const offset = input.startsWith("\uFEFF") ? 1 : 0;
  const source = input.slice(offset), file = { path, source, offset };
  const tree = jsonLanguage.parser.parse(source);
  let invalid = false;
  tree.iterate({ enter(node) { if (node.type.isError) invalid = true; } });
  if (invalid || !tree.topNode.firstChild) return null;
  function read(node) {
    const range = { file, from: node.from, to: node.to };
    if (node.name === "Object") {
      const members = new Map();
      for (const property of node.getChildren("Property")) {
        const key = property.firstChild;
        members.set(JSON.parse(source.slice(key.from, key.to)), read(property.lastChild));
      }
      return { ...range, members };
    }
    if (node.name === "Array") {
      const items = children(node).filter(child => !["[", ",", "]"].includes(child.name)).map(read);
      return { ...range, items };
    }
    return { ...range, value: JSON.parse(source.slice(node.from, node.to)) };
  }
  try { return read(tree.topNode.firstChild); } catch { return null; }
}

function scripts(files, previewPath, nodes) {
  const found = [], visited = new Set();
  const base = new URL("https://kanso.invalid/");
  const paths = new Map(Object.keys(files).map((path) => [new URL(path, base).pathname, path]));
  const pageURL = new URL(previewPath, base);
  let documentURL = pageURL;
  try { documentURL = new URL(nodes.find(node => node.tag === "base" && node.attrs.href)?.attrs.href || "", pageURL); } catch {}
  const resolve = (reference, from) => {
    try {
      const url = new URL(reference, new URL(from, base));
      return url.origin === base.origin ? paths.get(url.pathname) : undefined;
    } catch { return undefined; }
  };
  const documents = new Map();
  const fetchedJson = (reference, from = documentURL, site) => {
    const path = resolve(reference, from);
    if (!path || typeof files[path] !== "string") return null;
    // Each fetch parses a separate JS object, even when two fetches read the
    // same file. A property reassigned on one must not change the other.
    const instance = site + "\u0000" + path;
    if (!documents.has(instance)) documents.set(instance, readJson(path, files[path]));
    return documents.get(instance);
  };
  const add = (path, offset, source) => {
    const tree = javascriptLanguage.parser.parse(source);
    found.push({ path, offset, source, tree, fetchedJson, previewPath });
    walk(tree.topNode, (node) => {
      if (!["ImportDeclaration", "ExportDeclaration"].includes(node.name)) return;
      const literal = node.getChild("String");
      if (!literal) return;
      const reference = unescapeString(source.slice(literal.from, literal.to));
      if (reference && /^(\.{1,2}\/|\/)/.test(reference)) load(resolve(reference, path));
    });
  };
  const load = (path) => {
    if (!path || visited.has(path) || typeof files[path] !== "string") return;
    visited.add(path); add(path, 0, files[path]);
  };
  const html = files[previewPath];
  if (typeof html === "string") {
    for (const node of nodes) {
      if (node.tag !== "script" || !["", "module", "text/javascript", "application/javascript"].includes((node.attrs.type || "").toLowerCase())) continue;
      if (node.attrs.src) load(resolve(node.attrs.src, documentURL));
      else if (node.closeStart > node.openEnd) add(previewPath, node.openEnd, html.slice(node.openEnd, node.closeStart));
    }
  }
  return found;
}

const sourceText = (node, source) => source.slice(node.from, node.to);
const fields = (node) => children(node).filter(child => child.name !== "LineComment" && child.name !== "BlockComment");
const argsOf = (call) => {
  const args = call?.getChild("ArgList");
  return args ? fields(args).filter(child => !["(", ")", ","].includes(child.name)) : [];
};
const propertyKey = (node) => {
  const [, operator, key, optionalKey] = fields(node);
  return operator?.name === "?." && key?.name === "[" ? optionalKey : key;
};
const propertyName = (node, source) => {
  if (node?.name !== "MemberExpression") return undefined;
  const key = propertyKey(node);
  if (key?.name === "PropertyName" || key?.name === "Number") return sourceText(key, source);
  if (key?.name === "String") return unescapeString(sourceText(key, source));
};
const callName = (node, source) => node?.name === "CallExpression" && propertyName(node.firstChild, source);
const itemsOf = (node) => {
  if (node?.file) return node.items || null;
  if (node?.name !== "ArrayExpression") return null;
  const parts = fields(node).slice(1, -1);
  if (parts.some((part, i) => i % 2 ? part.name !== "," : [",", "Spread"].includes(part.name))) return null;
  return parts.filter((_, i) => i % 2 === 0);
};
const objectField = (object, key, source) => {
  if (object?.file) return object.members?.get(key) ?? (/^(0|[1-9]\d*)$/.test(key) ? object.items?.[key] : undefined);
  if (object?.name === "ArrayExpression") return itemsOf(object)?.[Number(key)];
  if (object?.name !== "ObjectExpression") return undefined;
  let result;
  for (const property of fields(object).slice(1, -1)) {
    if (property.name === ",") continue;
    const [name, colon, value] = fields(property);
    if (name?.name !== "PropertyDefinition" && name?.name !== "String") return undefined;
    const current = name.name === "String" ? unescapeString(sourceText(name, source)) : sourceText(name, source);
    if (current === key) result = colon?.name === ":" ? value : undefined;
  }
  return result;
};

const sourceKey = (script, range) => {
  const file = range.file || script;
  return file.path + ":" + (file.offset + range.from);
};
const isLiteral = origin => origin.file ? typeof origin.value === "string" : ["String", "TemplateString"].includes(origin.name);
const patternRoot = (def) => {
  let pattern = def;
  while (["PatternProperty", "ObjectPattern", "ArrayPattern"].includes(pattern.parent?.name)) pattern = pattern.parent;
  return pattern;
};
const parameters = (fn) => {
  const list = fn.getChild("ParamList");
  return list ? fields(list).filter(part => !["(", ",", ")"].includes(part.name)) : [];
};
function returnedExpression(fn) {
  const body = fn.lastChild;
  if (body.name !== "Block") return body;
  const statements = fields(body).slice(1, -1);
  const last = statements.pop();
  if (last?.name !== "ReturnStatement") return null;
  let conditionalReturn = false;
  for (const statement of statements) walk(statement, part => { if (part.name === "ReturnStatement") conditionalReturn = true; });
  return conditionalReturn ? null : fields(last)[1];
}

// Offsets in a projection refer to the rendered string. Each span remembers the
// source that supplies it, including the individual fields of a mapped row.
const combine = (pieces) => {
  if (pieces.some(piece => !piece)) return null;
  let value = "";
  const spans = [], rows = [];
  for (const piece of pieces) {
    for (const span of piece.spans) spans.push({ ...span, at: value.length + span.at });
    for (const row of piece.rows || []) rows.push({ ...row, at: value.length + row.at });
    value += piece.value;
  }
  return { value, spans, rows };
};
const literalSpan = (node, value, details = {}) => ({
  value,
  spans: [{ at: 0, from: node.from, to: node.to, value, kind: "string", ...details }],
});
const symbolic = (value) => ({ value, spans: [] });
const holePattern = /(\uE000\d+\uE001)/g;
const observed = (value, bindings) => value.replace(holePattern, hole => bindings.get(hole) ?? hole);
function matchesValue(value, actual, bindings) {
  const pieces = value.split(holePattern);
  if (pieces.length === 1) return value === actual;
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = pieces.map((part, i) => i % 2 ? "([\\s\\S]*?)" : escape(part)).join("");
  const match = new RegExp("^" + pattern + "$", "u").exec(actual);
  if (!match) return false;
  for (let i = 1; i < pieces.length; i += 2) {
    const hole = pieces[i], text = match[(i + 1) / 2];
    if (bindings.has(hole) && bindings.get(hole) !== text) return false;
    bindings.set(hole, text);
  }
  return true;
}

// A copied record needs a fresh DOM identity even when the source field is
// called "slug" or lives inside a nested object.
function rememberRowIds(row, rendered, script, from = 0, to = rendered?.value.length) {
  if (!row || !rendered) return;
  const item = row.items[row.index];
  for (const span of rendered.spans) {
    if (span.kind === "string" && (span.file || script) === row.file && span.from >= item.from && span.to <= item.to &&
      span.at >= from && span.at + span.value.length <= to) row.identifiers.set(span.from, span);
  }
}

function scriptWrites(script, authoredIds) {
  const { source } = script;
  const raw = node => sourceText(node, source);
  const defs = new Map(), idWrites = [], writes = [], references = [], insertions = [];
  const calls = [];
  const fieldWrites = new Map();
  const empty = new Map();
  const indexOptions = Symbol("runtime JSON index");
  const mappedRow = Symbol("mapped collection item");
  let nextHole = 0;
  walk(script.tree.topNode, node => {
    if (["VariableName", "MemberExpression"].includes(node.name)) references.push(node);
    if (node.name === "VariableDefinition") {
      let scope = patternRoot(node).parent;
      if (scope?.name === "ParamList") scope = scope.parent;
      else while (scope?.parent && !["Block", "Script"].includes(scope.name)) scope = scope.parent;
      const name = raw(node), sameName = defs.get(name) || [];
      sameName.push({ node, scope });
      defs.set(name, sameName);
    }
    if (node.name === "AssignmentExpression") {
      const [left, op, right] = fields(node);
      const property = propertyName(left, source);
      if (property !== undefined && right) {
        const assignments = fieldWrites.get(property) || [];
        assignments.push({ node, receiver: left.firstChild, op, right });
        fieldWrites.set(property, assignments);
      }
      if (op?.name !== "Equals" || !right) return;
      const name = property, receiver = left.firstChild;
      if (name === "id") idWrites.push({ receiver, right });
      if (["innerText", "textContent", "innerHTML", "outerHTML"].includes(name)) writes.push({ receiver, right, name });
    }
    if (node.name === "CallExpression") {
      calls.push(node);
      const name = callName(node, source), [a, b] = argsOf(node);
      if (["append", "appendChild", "prepend", "insertBefore", "replaceChildren"].includes(name)) insertions.push(node);
      if (!b) return;
      const receiver = node.firstChild.firstChild;
      if (name === "setAttribute" && a.name === "String" && unescapeString(raw(a)) === "id") idWrites.push({ receiver, right: b });
      if (name === "insertAdjacentHTML") writes.push({ receiver, right: b, name });
    }
  });
  const bindingOf = (node) => {
    const options = defs.get(raw(node))?.filter(({ scope }) => scope.from <= node.from && node.to <= scope.to)
      .sort((a, b) => (a.scope.to - a.scope.from) - (b.scope.to - b.scope.from));
    if (!options?.length || options[1]?.scope.from === options[0].scope.from && options[1]?.scope.to === options[0].scope.to) return undefined;
    return options[0].node;
  };
  const functionOf = (ref) => {
    if (["ArrowFunction", "FunctionExpression"].includes(ref?.name)) return ref;
    if (ref?.name !== "VariableName") return null;
    const def = bindingOf(ref);
    if (def?.parent.name === "FunctionDeclaration") return def.parent;
    const value = def?.parent.name === "VariableDeclaration" && def.parent.firstChild.name === "const" && def.nextSibling?.name === "Equals" ? def.nextSibling.nextSibling : null;
    return ["ArrowFunction", "FunctionExpression"].includes(value?.name) ? value : null;
  };
  // A named promise callback and an ordinary render(data) call both supply
  // parameters to functions that write the DOM outside the fetch expression.
  const callSites = new Map();
  for (const call of calls) {
    const method = callName(call, source);
    const callback = ["then", "map", "forEach"].includes(method) ? method : null;
    const fn = functionOf(callback ? argsOf(call)[0] : call.firstChild);
    if (!fn) continue;
    const sites = callSites.get(fn.from) || [];
    sites.push({ call, callback });
    callSites.set(fn.from, sites);
  }
  function bindPattern(pattern, value, env, seen) {
    if (!pattern || !value) return;
    if (pattern.name === "VariableDefinition") {
      env.set(pattern.from, value);
    } else if (pattern.name === "ObjectPattern") {
      for (const property of pattern.getChildren("PatternProperty")) {
        const [key, colon, target] = fields(property);
        if (!["VariableDefinition", "PropertyName", "String"].includes(key.name)) continue;
        const name = key.name === "String" ? unescapeString(raw(key)) : raw(key);
        bindPattern(colon?.name === ":" ? target : key, sourceOf(fieldAt(property, value, name, env, seen), env, seen), env, seen);
      }
    } else if (pattern.name === "ArrayPattern") {
      let index = 0;
      for (const part of fields(pattern).slice(1, -1)) {
        if (part.name === ",") index++;
        else bindPattern(part, sourceOf(fieldAt(part, value, String(index), env, seen), env, seen), env, seen);
      }
    }
  }
  function argumentValue(fn, index, env, seen) {
    const sites = callSites.get(fn.from);
    if (!sites) return null;
    const values = sites.map(({ call, callback }) => {
      if (callback === "then") return index === 0 && sourceOf(call.firstChild.firstChild, env, seen)?.pending;
      return callback ? null : sourceOf(argsOf(call)[index], env, seen);
    });
    const first = values[0];
    return (first?.file || first?.response) && values.every(value => value === first) ? first : null;
  }
  function fetchResult(call, env, seen) {
    const callee = call.firstChild, method = callName(call, source);
    const global = callee.name === "MemberExpression" && callee.firstChild.name === "VariableName" && ["window", "globalThis", "self"].includes(raw(callee.firstChild)) && !bindingOf(callee.firstChild);
    if (callee.name === "VariableName" && raw(callee) === "fetch" && !bindingOf(callee) || global && method === "fetch") {
      let url = sourceOf(argsOf(call)[0], env, seen), from;
      if (url?.name === "NewExpression" && url.getChild("VariableName") && raw(url.getChild("VariableName")) === "URL" && !bindingOf(url.getChild("VariableName"))) {
        const [ref, base] = argsOf(url);
        if (base?.name === "MemberExpression" && base.firstChild.name === "ImportMeta" && propertyName(base, source) === "url") from = script.path;
        else if (base && ["location.href", "window.location.href"].includes(raw(base))) from = script.previewPath;
        else if (!base || raw(base) !== "document.baseURI") return null;
        url = sourceOf(ref, env, seen);
      }
      const reference = project(url, env, seen)?.value;
      if (typeof reference !== "string" || /\uE000\d+\uE001/.test(reference)) return null;
      const data = script.fetchedJson(reference, from, sourceKey(script, call));
      return data && { pending: { response: data } };
    }
    if (method === "json" && !argsOf(call).length) {
      const data = sourceOf(callee.firstChild, env, seen)?.response;
      return data && { pending: data };
    }
    if (method === "then") {
      const input = sourceOf(callee.firstChild, env, seen)?.pending;
      const fn = functionOf(argsOf(call)[0]);
      if (!input || !fn) return null;
      const context = new Map(env);
      bindPattern(parameters(fn)[0], input, context, seen);
      const value = sourceOf(returnedExpression(fn), context, seen);
      if (value?.pending) return value;
      return value?.file || value?.response ? { pending: value } : null;
    }
    return null;
  }
  function fieldAt(read, object, key, env, seen) {
    let value = objectField(object, key, source);
    if (!object?.file) return value;
    for (const change of fieldWrites.get(String(key)) || []) {
      if (change.node.from <= read.from && read.to <= change.node.to) continue;
      if (sourceOf(change.receiver, env, seen) !== object) continue;
      const statement = change.node.parent, block = statement.parent;
      if (statement.name !== "ExpressionStatement" || !["Block", "Script"].includes(block?.name) ||
        block.from > read.from || block.to < read.to) return null;
      // A renderer can be declared before the assignment but called after it.
      // Use its invocation position in the enclosing block in that case.
      const enclosingFunction = (node) => {
        let fn;
        for (let p = node.parent; p && !(p.from === block.from && p.to === block.to && p.name === block.name); p = p.parent)
          if (["ArrowFunction", "FunctionExpression", "FunctionDeclaration", "MethodDeclaration"].includes(p.name)) fn = p;
        return fn;
      };
      const fn = enclosingFunction(read);
      let before = change.node.to <= read.from;
      if (fn && !(fn.name !== "FunctionDeclaration" && change.node.to <= fn.from)) {
        const sites = callSites.get(fn.from);
        if (!sites?.length || sites.some(site => site.callback || site.call.from < block.from || site.call.to > block.to || enclosingFunction(site.call))) return null;
        before = sites.every(site => change.node.to <= site.call.from);
        if (!before && sites.some(site => change.node.to <= site.call.from)) return null;
      }
      if (before) value = change.op?.name === "Equals" ? sourceOf(change.right, env, seen) : null;
    }
    return value;
  }
  function sourceOf(node, env, seen = new Set()) {
    if (node?.file || node?.pending || node?.response || node?.rowIndex !== undefined) return node;
    if (!node || seen.has(node.from + ":" + node.to)) return null;
    const next = new Set(seen).add(node.from + ":" + node.to);
    if (node.name === "ParenthesizedExpression") return sourceOf(fields(node)[1], env, next);
    if (node.name === "AwaitExpression") {
      const value = sourceOf(node.lastChild, env, next);
      return value?.pending || value;
    }
    if (node.name === "CallExpression") return fetchResult(node, env, next) || node;
    if (node.name === "VariableName") {
      const def = bindingOf(node);
      if (!def) return null;
      const row = env.get(def.from);
      if (row) return sourceOf(row, env, next);
      const pattern = patternRoot(def), parent = pattern.parent;
      let value;
      if (parent?.name === "VariableDeclaration" && parent.firstChild.name === "const" && def.from < node.from && pattern.nextSibling?.name === "Equals") {
        value = sourceOf(pattern.nextSibling.nextSibling, env, next);
      } else if (parent?.name === "ParamList") {
        const index = parameters(parent.parent).findIndex(part => part.from === pattern.from);
        value = argumentValue(parent.parent, index, env, next);
      }
      if (!value || pattern.name === "VariableDefinition") return value || null;
      const context = new Map(env);
      bindPattern(pattern, value, context, next);
      return sourceOf(context.get(def.from), context, next);
    }
    if (node.name === "MemberExpression") {
      let key = propertyName(node, source);
      const object = sourceOf(node.firstChild, env, next);
      if (key === undefined) {
        const expression = propertyKey(node), index = sourceOf(expression, env, next);
        if (index?.name === "Number" || index?.name === "String") key = index.name === "String" ? unescapeString(raw(index)) : raw(index);
        else key = index?.rowIndex ?? index?.value;
        // An indexed label or data series belongs to the same rendered row.
        // Move its backing value with the mapped record so the chart stays aligned.
        if (index?.mappedRow) {
          const owner = index.mappedRow, items = itemsOf(object);
          if (items && sourceKey(script, object) !== sourceKey(script, owner.array)) {
            owner.companions.set(sourceKey(script, object), { file: object.file || script, array: object, items, index: owner.index });
            owner.indexReads.push({file: script, from: expression.from, to: expression.to, array: object, arrayFile: object.file || script});
          }
        }
        const options = env.get(indexOptions);
        if (key === undefined && options && object?.file && expression?.name === "VariableName") {
          const def = bindingOf(expression), keys = object.items?.keys() || object.members?.keys();
          if (def && keys) {
            const values = options.get(def.from) || new Set();
            for (const value of keys) values.add(value);
            options.set(def.from, values);
          }
        }
      }
      const value = key === undefined ? null : fieldAt(node, object, key, env, next);
      return sourceOf(value, env, next);
    }
    return node;
  }
  function rowsOf(call, env) {
    if (!["map", "forEach"].includes(callName(call, source))) return null;
    const array = sourceOf(call.firstChild.firstChild, env), rows = itemsOf(array), fn = functionOf(argsOf(call)[0]);
    if (!rows || !fn) return null;
    const [item, index] = parameters(fn);
    if (!["VariableDefinition", "ObjectPattern", "ArrayPattern"].includes(item?.name)) return null;
    const contexts = rows.map((row, i) => {
      const context = new Map(env);
      const owner = { file: array.file || script, array, items: rows, index: i, companions: new Map(), identifiers: new Map(), indexReads: [], itemName: item.name === "VariableDefinition" ? raw(item) : null };
      context.set(mappedRow, owner);
      bindPattern(item, sourceOf(row, env), context);
      if (index?.name === "VariableDefinition") context.set(index.from, { rowIndex: i, mappedRow: owner });
      return context;
    });
    return { fn, contexts };
  }
  function project(expr, env = empty, previous = new Set()) {
    const node = sourceOf(expr, env);
    if (node?.file) return typeof node.value === "string" ? literalSpan(node, node.value, { file: node.file }) : typeof node.value === "number" ? symbolic(String(node.value)) : null;
    if (node?.rowIndex !== undefined) return symbolic(String(node.rowIndex));
    if (!node || previous.has(node.from + ":" + node.to)) return null;
    const seen = new Set(previous).add(node.from + ":" + node.to);
    if (node.name === "String" || node.name === "TemplateString" && !node.getChild("Interpolation")) {
      const value = unescapeString(raw(node));
      return value === null ? null : literalSpan(node, value);
    }
    if (node.name === "Number" && /^\d+$/.test(raw(node))) return symbolic(raw(node));
    if (node.name === "TemplateString") {
      let pos = node.from + 1;
      const pieces = [], segments = [];
      const quasi = (end) => {
        const original = source.slice(pos, end), value = unescapeString("`" + original + "`");
        segments.push({ raw: original, value });
        pieces.push(symbolic(value));
      };
      for (const interpolation of fields(node).filter(child => child.name === "Interpolation")) {
        quasi(interpolation.from);
        const expression = fields(interpolation)[1];
        const part = project(expression, env, seen) || symbolic("\uE000" + nextHole++ + "\uE001");
        pieces.push(part);
        segments.push({ expression: true, raw: raw(interpolation), value: part.value });
        pos = interpolation.to;
      }
      quasi(node.to - 1);
      const output = combine(pieces);
      output.spans.push({ at: 0, from: node.from, to: node.to, value: output.value, kind: "template", segments });
      return output;
    }
    if (node.name === "BinaryExpression") {
      const [left, op, right] = fields(node);
      if (op?.name !== "ArithOp" || raw(op) !== "+") return null;
      const a = project(left, env, seen), b = project(right, env, seen);
      return a && b && (a.spans.length || b.spans.length) ? combine([a, b]) : null;
    }
    if (callName(node, source) === "join") {
      const collection = rowsOf(node.firstChild.firstChild, env);
      if (!collection) return null;
      const separator = argsOf(node);
      const joiner = separator.length ? project(separator[0], env, seen)?.value : ",";
      if (typeof joiner !== "string" || separator.length > 1) return null;
      const body = returnedExpression(collection.fn);
      if (!body) return null;
      const rows = collection.contexts.map(context => {
        const output = project(body, context, seen);
        if (output) (output.rows ||= []).push({ at: 0, length: output.value.length, row: context.get(mappedRow) });
        return output;
      });
      return combine(rows.flatMap((row, i) => i ? [symbolic(joiner), row] : [row]));
    }
    return null;
  }
  function receiverIdentity(receiver, env) {
    const origin = sourceOf(receiver, env);
    const method = callName(origin, source);
    const value = method ? project(argsOf(origin)[0], env)?.value : undefined;
    if (method === "getElementById" && value) return { id: value };
    if (method === "querySelector" && value) {
      const selector = /^([\w-]+)?#([\w-]+)$/.exec(value);
      if (selector) return { tag: selector[1]?.toLowerCase(), id: selector[2] };
    }
    const tag = method === "createElement" ? value?.toLowerCase() : undefined;
    if (receiver.name !== "VariableName") return { tag };
    if (!bindingOf(receiver) && authoredIds.has(raw(receiver))) return { id: raw(receiver) };
    const ids = new Set();
    for (const write of idWrites) {
      if (write.receiver.name !== "VariableName" || raw(write.receiver) !== raw(receiver) || bindingOf(write.receiver)?.from !== bindingOf(receiver)?.from) continue;
      const identifier = project(write.right, env);
      rememberRowIds(env.get(mappedRow), identifier, script);
      ids.add(identifier?.value);
    }
    return { tag, id: ids.size === 1 ? [...ids][0] : undefined };
  }

  function contextsAt(node) {
    const enclosing = [];
    for (let p = node.parent; p; p = p.parent) {
      if (!["ArrowFunction", "FunctionExpression", "FunctionDeclaration"].includes(p.name)) continue;
      const sites = callSites.get(p.from);
      if (sites?.every(site => ["map", "forEach"].includes(site.callback))) enclosing.unshift(sites);
    }
    let contexts = [empty];
    for (const sites of enclosing) {
      contexts = contexts.flatMap(env => sites.flatMap(site => rowsOf(site.call, env)?.contexts || []));
    }
    return contexts;
  }
  // A literal can also feed an unrecognized renderer or other authored code.
  // Keep shared data intact and edit the selected assignment/template use.
  const readers = new Map(), shared = new Set();
  function markEscaped(node, env, seen = new Set()) {
    const origin = sourceOf(node, env);
    if (!origin) return;
    const key = sourceKey(script, origin);
    if (seen.has(key)) return;
    seen.add(key);
    if (isLiteral(origin)) shared.add(key);
    if (origin.file) {
      for (const child of origin.items || origin.members?.values() || []) markEscaped(child, env, seen);
      return;
    }
    if (origin.name === "ArrayExpression") for (const row of itemsOf(origin) || []) markEscaped(row, env, seen);
    if (origin.name === "ObjectExpression") for (const field of origin.getChildren("Property")) markEscaped(field.lastChild, env, seen);
  }
  for (const ref of references) {
    const parent = ref.parent;
    if (parent.name === "VariableDeclaration" && parent.firstChild.name === "const" || ["Property", "ArrayExpression"].includes(parent.name)) continue;
    for (const env of contextsAt(ref)) {
      const origin = sourceOf(ref, env);
      if (!origin) continue;
      if (origin.file) {
        // A passed or returned field is still the same value in a renderer or
        // the next .then callback. Count the actual use in that function.
        const fn = parent.name === "ReturnStatement" ? parent.parent?.parent : parent;
        if (callSites.get(fn?.from)?.some(site => site.callback === "then") && ["ArrowFunction", "FunctionExpression", "FunctionDeclaration"].includes(fn.name)) continue;
        if (parent.name === "ArgList" && functionOf(parent.parent.firstChild)) continue;
      }
      if (isLiteral(origin)) {
        const key = sourceKey(script, origin), previous = readers.get(key);
        if (previous !== undefined && previous !== ref.from || origin.file && parent.name === "ArgList") shared.add(key);
        readers.set(key, ref.from);
      } else if (parent.name === "ArgList" || parent.name === "ReturnStatement") markEscaped(origin, env);
    }
  }
  // For elements without IDs, append(a,b) also identifies the siblings when
  // the live parent and its complete group of same-tag children agree.
  const groups = new Map(), placements = new Map();
  for (const call of insertions) {
    const parent = receiverIdentity(call.firstChild.firstChild, empty);
    if (!parent.id) continue;
    const group = groups.get(parent.id) || { children: [], block: call.parent.parent.from };
    groups.set(parent.id, group);
    if (group.block !== call.parent.parent.from || call.parent.name !== "ExpressionStatement" || !["append", "appendChild", "prepend"].includes(callName(call, source))) group.unknown = true;
    const members = argsOf(call).map(arg => ({ origin: sourceOf(arg, empty), tag: receiverIdentity(arg, empty).tag }));
    if (members.some(item => !item.tag || !item.origin)) group.unknown = true;
    if (callName(call, source) === "prepend") group.children.unshift(...members);
    else group.children.push(...members);
  }
  for (const [id, group] of groups) {
    if (group.unknown || new Set(group.children.map(item => item.origin.from)).size !== group.children.length) continue;
    for (const tag of new Set(group.children.map(item => item.tag))) {
      const siblings = group.children.filter(item => item.tag === tag);
      siblings.forEach((item, index) => placements.set(item.origin.from, { id, index, count: siblings.length }));
    }
  }

  function canRunAgain(node) {
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (!["FunctionDeclaration", "FunctionExpression", "ArrowFunction", "MethodDeclaration"].includes(parent.name) && !(parent.name === "Property" && parent.getChild("ParamList"))) continue;
      if (parent.parent?.name === "ArgList") {
        const call = parent.parent.parent, method = callName(call, source);
        if (["map", "forEach"].includes(method) || method === "then" && sourceOf(call.firstChild.firstChild, empty)?.pending) continue;
      }
      let expression = parent;
      while (expression.parent?.name === "ParenthesizedExpression") expression = expression.parent;
      if (expression.parent?.name === "CallExpression" && expression.parent.firstChild.from === expression.from) continue;
      return true;
    }
    return false;
  }
  // A slide or chart can use a running index to choose its record. Try the
  // actual keys of that collection; findSource requires one matching target.
  function projections(expr, env) {
    const options = new Map();
    const rendered = project(expr, new Map(env).set(indexOptions, options));
    if (options.size !== 1) return [{ env, rendered }];
    const [[id, keys]] = options;
    return [...keys].map(key => {
      const context = new Map(env).set(id, { rowIndex: key });
      return { env: context, rendered: project(expr, context) };
    });
  }
  const result = [], assignments = [];
  for (const write of writes) {
    const repeats = canRunAgain(write.right);
    for (const { env, rendered } of contextsAt(write.right).flatMap(context => projections(write.right, context))) {
      const text = ["textContent", "innerText"].includes(write.name);
      const receiver = receiverIdentity(write.receiver, env);
      const origin = sourceOf(write.receiver, env);
      const rowRoot = insertions.some(call => {
        const parent = receiverIdentity(call.firstChild.firstChild, env);
        return authoredIds.has(parent.id) && argsOf(call).some(arg => sourceOf(arg, env)?.from === origin?.from);
      });
      if (text && receiver.id) assignments.push({ receiver, opaque: !rendered, row: env.get(mappedRow), path: script.path,
        from: script.offset + write.right.from, to: script.offset + write.right.to, rowRoot });
      if (!rendered) continue;
      const placement = placements.get(sourceOf(write.receiver, env)?.from);
      const singleLiteral = rendered.spans.length === 1 && rendered.spans[0].kind === "string" && rendered.spans[0].value === rendered.value;
      if ((text || singleLiteral) && ["VariableName", "MemberExpression"].includes(write.right.name)) {
        rendered.spans.push({ at: 0, from: write.right.from, to: write.right.to, value: rendered.value, kind: "usage" });
      }
      result.push({ rendered, receiver, placement, text, repeats, row: env.get(mappedRow), rowRoot, replacesChildren: write.name === "innerHTML" });
    }
  }
  return { writes: result, shared, assignments };
}

const attr = (node, name) => node.attrs?.find(item => item.name === name)?.value;
function matchesElement(node, target, write, bindings) {
  if (node.tagName !== target.tag) return false;
  if (target.domId && !matchesValue(attr(node, "id") || "", target.domId, bindings)) return false;
  const path = target.ancestry;
  if (!path) return true;
  let parent = node, index = 0;
  for (; parent?.tagName; parent = parent.parentNode, index++) {
    const actual = path[index], id = attr(parent, "id");
    if (!actual || actual.tag !== parent.tagName || !matchesValue(id || "", actual.id || "", bindings)) return false;
    if (parent.parentNode?.tagName || write.replacesChildren) {
      const siblings = parent.parentNode.childNodes.filter(child => child.tagName === parent.tagName);
      const repeated = !id || siblings.some(child => child !== parent && attr(child, "id") === id);
      if (repeated && (siblings.indexOf(parent) !== actual.index || actual.count != null && siblings.length !== actual.count)) return false;
    }
  }
  const mount = path[index];
  return !write.replacesChildren || ((!write.receiver.id || mount?.id === write.receiver.id) && (!write.receiver.tag || mount?.tag === write.receiver.tag));
}
function covers(span, start, end) {
  const from = start - span.at, to = end - span.at;
  if (from < 0 || to > span.value.length) return false;
  if (span.kind !== "template") return true;
  let pos = 0;
  for (const segment of span.segments) {
    const after = pos + segment.value.length;
    if (segment.expression && ((pos < from && from < after) || (pos < to && to < after))) return false;
    pos = after;
  }
  return true;
}
function sourceMatch(script, write, start, end, rich, bindings, counts) {
  // Fetched data has a canonical field. Updating that field must also update a
  // legend or another display derived from it when the lesson reads it again.
  const singleUse = span => counts.get(sourceKey(script, span)) === 1;
  const editable = span => span.file || singleUse(span);
  const spans = write.rendered.spans.filter(span => editable(span) && covers(span, start, end));
  // A data field is preferable to the template or assignment that reads it.
  const order = { string: 0, template: 1, usage: 2 };
  spans.sort((a, b) => order[a.kind] - order[b.kind] || a.value.length - b.value.length);
  const span = spans[0];
  if (!span) return null;
  const file = span.file || script;
  const parts = span.kind === "template" ? write.rendered.spans.filter(part =>
    part.kind === "string" && editable(part) && part.at >= start && part.at + part.value.length <= end
  ).map(part => {
    const owner = part.file || script;
    return { path: owner.path, value: part.value, from: owner.offset + part.from, to: owner.offset + part.to,
      at: observed(write.rendered.value.slice(start, part.at), bindings).length, refresh: !singleUse(part) };
  }) : [];
  return {
    path: file.path, from: file.offset + span.from, to: file.offset + span.to,
    raw: file.source.slice(span.from, span.to), value: span.value,
    innerFrom: start - span.at, innerTo: end - span.at, rich,
    span, bindings, parts, requiresPreviewRefresh: write.repeats || !singleUse(span),
  };
}

function analyzePage(files, previewPath) {
  const cached = pageAnalysis.get(previewPath);
  const paths = Object.keys(files);
  if (cached && paths.length === cached.paths.length && paths.every(path => files[path] === cached.files[path])) return cached.page;
  const html = files[previewPath], nodes = typeof html === "string" ? sourceTree(html).nodes : [];
  const authoredIds = new Set(nodes.map(node => node.attrs.id).filter(Boolean));
  const counts = new Map();
  const analyzed = scripts(files, previewPath, nodes).map(script => ({ script, ...scriptWrites(script, authoredIds) }));
  for (const { script, writes, shared } of analyzed) {
    for (const { rendered } of writes) {
      for (const span of rendered.spans) {
        const key = sourceKey(script, span);
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    for (const key of shared) counts.set(key, Infinity);
  }
  const page = { analyzed, counts };
  pageAnalysis.set(previewPath, {files: {...files}, paths, page});
  if (pageAnalysis.size > 4) pageAnalysis.delete(pageAnalysis.keys().next().value);
  return page;
}
const pageAnalysis = new Map();

// Outline lookups share this projection. Resolve the owning collection and DOM
// identity fields once per rendered element, including nested maps.
function fragmentElements(script, write) {
  if (write.elements) return write.elements;
  const elements = new Map();
  const visit = node => {
    const loc = node.sourceCodeLocation;
    if (loc?.startTag) {
      const owners = (write.rendered.rows || []).filter(part => part.at <= loc.startOffset && loc.endOffset <= part.at + part.length);
      const id = loc.attrs?.id;
      if (id) {
        rememberRowIds(write.row, write.rendered, script, id.startOffset, id.endOffset);
        for (const part of owners) rememberRowIds(part.row, write.rendered, script, id.startOffset, id.endOffset);
      }
      const owner = owners.sort((a, b) => a.length - b.length)[0];
      const row = owner?.row || write.row;
      // A figure with one image and its caption is one media item. An image
      // inside a card with other content remains an independent child.
      const figure = node.tagName === "img" && node.parentNode?.tagName === "figure" &&
        node.parentNode.childNodes.filter(child => child.tagName).every(child => child === node || child.tagName === "figcaption") ? node.parentNode : null;
      const parent = (figure || node).parentNode?.sourceCodeLocation;
      const boundary = (figure || node).sourceCodeLocation;
      const onlyRoot = owner ? !write.rendered.value.slice(owner.at, boundary.startOffset).trim() && !write.rendered.value.slice(boundary.endOffset, owner.at + owner.length).trim()
        : (figure || node).parentNode?.childNodes.filter(child => child.tagName).length === 1;
      const rowRoot = onlyRoot && (owner ? !parent || parent.startOffset < owner.at || parent.endOffset > owner.at + owner.length
        : Boolean(write.row && !node.parentNode?.tagName && write.rowRoot));
      const sameTag = elements.get(node.tagName) || [];
      sameTag.push({ node, content: textOf(node), row, rowRoot });
      elements.set(node.tagName, sameTag);
    }
    for (const child of node.childNodes || []) visit(child);
  };
  visit(parseFragment(write.rendered.value, { sourceCodeLocationInfo: true }));
  write.elements = elements;
  return elements;
}

function findSource({ analyzed, counts }, target) {
  if (!target || typeof target.text !== "string") return {};
  const plain = typeof target.html === "string" ? plainTextOf(parseFragment(target.html)) : target.text;
  const matches = [];
  for (const { script, writes } of analyzed) {
    for (const write of writes) {
      const { value } = write.rendered;
      if (write.text) {
        const { id, tag } = write.receiver, bindings = new Map();
        // An unknown expression with no owning element can match any visible
        // words. It must not turn an unrelated readout into an editable source.
        if (!id && !tag && !write.placement && /\uE000\d+\uE001/.test(value) && !value.replace(holePattern, "").trim()) continue;
        if ((target.domId || target.ancestry) && (target.domId || id) && target.domId !== id) continue;
        if (tag && tag !== target.tag || !matchesValue(value, plain, bindings)) continue;
        if (target.sameTextCount > 1 && !id) {
          const { placement } = write, [element, parent] = target.ancestry || [];
          if (!placement || parent?.id !== placement.id || element.index !== placement.index || element.count !== placement.count) continue;
        }
        matches.push({ text: sourceMatch(script, write, 0, value.length, false, bindings, counts), row: write.row, rowRoot: write.rowRoot });
        continue;
      }
      if (!value.includes("<")) continue;
      for (const { node, content, row, rowRoot } of fragmentElements(script, write).get(target.tag) || []) {
        const bindings = new Map();
        if (!matchesElement(node, target, write, bindings) || !matchesValue(content, target.text, bindings)) continue;
        const loc = node.sourceCodeLocation;
        const attributes = {};
        for (const name of ["href", "src", "alt", "title", "style", "width", "height"]) {
          const range = loc.attrs?.[name];
          if (!range) continue;
          const token = value.slice(range.startOffset, range.endOffset);
          const valueStart = token.search(/=\s*["']?/);
          if (valueStart < 0) continue;
          const prefix = token.slice(valueStart).match(/^=\s*["']?/)[0];
          const from = range.startOffset + valueStart + prefix.length;
          const to = range.endOffset - (/['"]$/.test(token) ? 1 : 0);
          attributes[name] = sourceMatch(script, write, from, to, false, bindings, counts);
        }
        matches.push({ text: loc.endTag ? sourceMatch(script, write, loc.startTag.endOffset, loc.endTag.startOffset, true, bindings, counts) : null, attributes, row, rowRoot, markup: sourceMatch(script, write, loc.startOffset, loc.endOffset, true, bindings, counts) });
      }
    }
  }
  if (matches.length === 1) return matches[0];
  const first = matches[0]?.text, row = matches[0]?.row;
  const sameRow = row && matches.every(match => match.row?.index === row.index && match.row.file.path === row.file.path &&
    match.row.file.offset + match.row.array.from === row.file.offset + row.array.from);
  const sameText = first?.span.file && matches.every(({text}) => text?.path === first.path && text.from === first.from &&
    text.to === first.to && text.innerFrom === first.innerFrom && text.innerTo === first.innerTo && text.rich === first.rich);
  return { text: sameText ? { ...first, requiresPreviewRefresh: true } : null, row: sameRow ? row : null,
    rowRoot: sameRow && matches.every(match => match.rowRoot) };
}
function textLocation(result) {
  if (!result) return null;
  const { span, bindings, parts, requiresPreviewRefresh, ...location } = result;
  return { ...location, value: observed(location.value, bindings),
    innerFrom: observed(location.value.slice(0, location.innerFrom), bindings).length,
    innerTo: observed(location.value.slice(0, location.innerTo), bindings).length };
}
// Offsets in the projected HTML count decoded characters. Map them back through
// the original escapes and template expressions before giving an edit range to AI.
function rawLiteralOffset(raw, offset) {
  let pos = 0, decoded = 0;
  for (const escape of raw.matchAll(stringEscapes)) {
    const run = escape.index - pos;
    if (offset <= decoded + run) return pos + offset - decoded;
    decoded += run;
    const width = unescapeString("'" + escape[0] + "'").length;
    if (offset < decoded + width) return null;
    decoded += width; pos = escape.index + escape[0].length;
  }
  return offset <= decoded + raw.length - pos ? pos + offset - decoded : null;
}
function selectedSource(match) {
  if (!match) return null;
  const { path, from, to, span, raw, innerFrom, innerTo, value } = match;
  if (innerFrom === 0 && innerTo === value.length) return { path, from, to };
  if (span.kind === "usage") return null;
  const segments = span.segments || [{ raw: raw.slice(1, -1), value }];
  const sourceOffset = offset => {
    let pos = 0, decoded = 0;
    for (const part of segments) {
      if (decoded === offset) return pos;
      if (offset < decoded + part.value.length) {
        const local = part.expression ? null : rawLiteralOffset(part.raw, offset - decoded);
        return local == null ? null : pos + local;
      }
      pos += part.raw.length; decoded += part.value.length;
    }
    return offset === decoded ? pos : null;
  };
  const start = sourceOffset(innerFrom), end = sourceOffset(innerTo);
  return start == null || end == null ? null : { path, from: from + 1 + start, to: from + 1 + end, stringDelimiter: raw[0] };
}
// A helper can compute text that has no single editable literal. When its
// assignment writes one known element, the assistant can edit that expression.
function computedAssignment(page, target) {
  if (!target.domId) return null;
  let candidate;
  for (const { assignments } of page.analyzed) for (const assignment of assignments) {
    const { receiver } = assignment;
    if (receiver.id !== target.domId || receiver.tag && receiver.tag !== target.tag) continue;
    // A known write that disagrees with the visible text, or several writers,
    // cannot identify which expression produced this element.
    if (!assignment.opaque || candidate) return null;
    candidate = assignment;
  }
  return candidate;
}
function rowCompanions(row) {
  const contains = (outer, inner) => outer.file.path === inner.file.path &&
    outer.file.offset + outer.array.from <= inner.file.offset + inner.array.from &&
    outer.file.offset + outer.array.to >= inner.file.offset + inner.array.to;
  // A nested array travels inside its record. Editing it separately would
  // delete or insert twice in the same source range.
  const separate = [...row.companions.values()].filter(other => !contains(row, other) && !contains(other, row));
  const lists = separate.filter(list => !separate.some(other => list !== other && contains(other, list)));
  return lists.every(list => list.items.length === row.items.length) ? lists : null;
}
function rowLocation(row) {
  const item = row.items[row.index], { path, offset } = row.file;
  return { path, listFrom: offset + row.array.from, index: row.index, count: row.items.length, from: offset + item.from, to: offset + item.to };
}
export function locateGeneratedSelections(files, previewPath, targets) {
  const page = analyzePage(files, previewPath);
  return targets.map(target => {
    const match = findSource(page, target);
    const assignment = !match.text && !match.row && computedAssignment(page, target);
    const row = match.row || assignment?.row;
    const source = selectedSource(match.text) || (assignment && !row ? { path: assignment.path, from: assignment.from, to: assignment.to } : null);
    return { text: textLocation(match.text), source, row: row && rowCompanions(row) ? rowLocation(row) : null };
  });
}
export function locateGeneratedText(files, previewPath, target) {
  return locateGeneratedSelections(files, previewPath, [target])[0].text;
}

// Preserve the JS expressions the author used for names, counters and other live
// values when the student rewrites the words around them.
const escapeTemplate = (text) => text.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")
  .replace(/</g, "\\u003c").replace(/\r/g, "\\r");

function commonEdges(old, next) {
  let prefix = 0, suffix = 0;
  while (prefix < old.length && prefix < next.length && old[prefix] === next[prefix]) prefix++;
  while (suffix < old.length - prefix && suffix < next.length - prefix && old.at(-1 - suffix) === next.at(-1 - suffix)) suffix++;
  return { prefix, suffix };
}
const occurrences = (text, value) => {
  const result = [];
  for (let i = text.indexOf(value); i >= 0; i = text.indexOf(value, i + value.length)) result.push(i);
  return result;
};

function updatedTemplate(match, next, old, edges) {
  const { innerFrom, innerTo, span, bindings } = match;
  let before = "", after = "", offset = 0;
  const interpolations = [];
  for (const part of span.segments) {
    const end = offset + part.value.length;
    if (end <= innerFrom) before += part.raw;
    else if (offset >= innerTo) after += part.raw;
    else if (part.expression) {
      const value = observed(part.value, bindings), unknown = /\uE000\d+\uE001/.test(part.value);
      const previous = interpolations.at(-1);
      // The DOM exposes one combined string for adjacent runtime expressions.
      if (unknown && previous?.unknown && previous.end === offset) {
        previous.value += value; previous.raw += part.raw; previous.end = end;
      } else interpolations.push({ raw: part.raw, value, unknown, end, at: observed(span.value.slice(innerFrom, offset), bindings).length });
    }
    else {
      if (offset < innerFrom) before += escapeTemplate(part.value.slice(0, innerFrom - offset));
      if (end > innerTo) after += escapeTemplate(part.value.slice(innerTo - offset));
    }
    offset = end;
  }
  let centre = "", pos = 0;
  for (const part of interpolations) {
    const { value } = part;
    if (!value) continue;
    let at;
    if (part.at + value.length <= edges.prefix) at = part.at;
    else if (part.at >= old.length - edges.suffix) at = next.length - (old.length - part.at);
    else {
      const before = occurrences(old, value), after = occurrences(next, value);
      if (before.length === after.length) at = after[before.indexOf(part.at)];
    }
    if (at === undefined || at < pos) continue;
    centre += escapeTemplate(next.slice(pos, at)) + part.raw;
    pos = at + value.length;
  }
  return "`" + before + centre + escapeTemplate(next.slice(pos)) + after + "`";
}
function changeMatchedText(match, markup) {
  if (!match) throw new Error("這段文字由多個值組合而成，請使用「用文字修改」。");
  const next = match.rich ? String(markup) : plainTextOf(parseFragment(String(markup)));
  const value = match.value.slice(0, match.innerFrom) + next + match.value.slice(match.innerTo);
  const encode = text => JSON.stringify(text).replaceAll("<", "\\u003c");
  const old = observed(match.value.slice(match.innerFrom, match.innerTo), match.bindings);
  const edges = commonEdges(old, next), end = old.length - edges.suffix;
  for (const part of match.parts) {
    const limit = part.at + part.value.length;
    if (edges.prefix < part.at || end > limit || (end === edges.prefix && (end === part.at || end === limit))) continue;
    const change = next.slice(edges.prefix, next.length - edges.suffix);
    const edited = part.value.slice(0, edges.prefix - part.at) + change + part.value.slice(end - part.at);
    return { path: part.path, edit: { from: part.from, to: part.to, insert: encode(edited) }, rich: match.rich, requiresPreviewRefresh: match.requiresPreviewRefresh || part.refresh };
  }
  const insert = match.span.kind === "template" ? updatedTemplate(match, next, old, edges) : encode(value);
  return { path: match.path, edit: { from: match.from, to: match.to, insert }, rich: match.rich, requiresPreviewRefresh: match.requiresPreviewRefresh };
}

function scopedGenerated(files, previewPath, target, result) {
  if (!result) return result;
  const scoped = scopePageEdits(files, previewPath, [{path: result.path, ...result.edit}, ...(result.relatedEdits || [])], target.shared === true);
  const [first = {path: previewPath, from: 0, to: 0, insert: ""}, ...relatedEdits] = scoped.changes;
  const {path, ...edit} = first;
  return {...result, path, edit, relatedEdits, createdFiles: scoped.createdFiles,
    ...("nextRow" in result && {nextRow: result.nextRow && {...result.nextRow, path: scoped.redirectedPaths[result.nextRow.path] || result.nextRow.path}})};
}
export function editGeneratedText(files, previewPath, target, markup) {
  const {text: match} = findSource(analyzePage(files, previewPath), target);
  return scopedGenerated(files, previewPath, target, changeMatchedText(match, markup));
}

function needsAssistant(message, operation) {
  const error = new Error(message); error.code = "HTML_ASSISTANT_REQUIRED"; error.operation = operation; throw error;
}
export function editGeneratedElement(files, previewPath, target, operation) {
  const match = findSource(analyzePage(files, previewPath), target);
  if (operation.kind === "insert") {
    const row = match.row, item = row?.items[row.index];
    if (operation.block !== "paragraph" || !item || !(item.file ? typeof item.value === "string" : item.name === "String")) needsAssistant("在所選項目" + (operation.position === "before" ? "前面" : "後面") + "新增" + ({paragraph:"段落",heading:"標題",image:"圖片",list:"清單",table:"表格",callout:"重點框",quote:"引言",details:"摺疊段落",divider:"分隔線",html:"剛選擇的內容"}[operation.block] || "內容") + "，並保留其他項目的順序與互動。", operation);
    const at = operation.position === "before" ? item.from : item.to;
    const value = JSON.stringify(operation.text || "新段落");
    const insert = operation.position === "before" ? value + ", " : ", " + value;
    return scopedGenerated(files, previewPath, target, {path: row.file.path, edit: {from: row.file.offset + at, to: row.file.offset + at, insert}, relatedEdits: [], nextRow: {...rowLocation(row), index: row.index + (operation.position === "before" ? 0 : 1)}});
  }
  const values = operation.kind === "image" ? {src: operation.src, ...(operation.alt && {alt: operation.alt})}
    : operation.kind === "attribute" ? {[operation.name]: operation.value} : operation.kind === "attributes" ? operation.values : null;
  if (!values) {
    const labels = {width:"寬度",height:"高度","max-width":"最大寬度","aspect-ratio":"裁切比例","object-fit":"圖片縮放","object-position":"保留的位置","font-size":"文字大小","font-family":"字體",color:"文字顏色","background-color":"背景顏色","text-align":"對齊方式",padding:"內容留白","margin-block":"段落留白"};
    const instruction = operation.kind === "unlink" ? "取消這個連結，保留原本的文字。" : operation.kind === "style" ? "把所選內容的" + Object.entries(operation.values).map(([key,value]) => (labels[key] || key) + "設為「" + (value || "原有設定") + "」").join("、") + "。" : "修改所選內容，保留其他項目。";
    needsAssistant(instruction, operation);
  }
  const changes = [];
  for (const [name, value] of Object.entries(values)) {
    const source = match.attributes?.[name];
    // The preview recognizes workspace links from their URL as well.
    if (name === "data-kanso-note" && !source && Object.hasOwn(values, "href")) continue;
    if (value == null && !source) continue;
    const row = match.row, item = row?.items[row.index];
    const own = !row || source?.path === row.file.path && source.from >= row.file.offset + item.from && source.to <= row.file.offset + item.to;
    if (!source || !own) needsAssistant(operation.kind === "image" ? "更換所選圖片" + (operation.alt ? "，圖片說明為「" + operation.alt + "」" : "") + "。" : "更新所選內容的" + Object.entries(values).filter(([name]) => name !== "data-kanso-note").map(([name,value]) => ({href:"連結網址",src:"圖片",alt:"圖片說明",title:"提示文字"}[name] || name) + "為「" + value + "」").join("、") + "。", operation);
    const change = changeMatchedText({...source, rich: false}, value ?? "");
    changes.push({path: change.path, ...change.edit});
  }
  if (!changes.length) return null;
  const [{path, ...edit}, ...relatedEdits] = changes;
  return scopedGenerated(files, previewPath, target, {path, edit, relatedEdits, requiresPreviewRefresh: true});
}

function duplicateRow(row) {
  const { items, index, file } = row, item = items[index];
  let raw = file.source.slice(item.from, item.to);
  const identifiers = new Map(row.identifiers);
  const id = objectField(item, "id", file.source);
  const valueOf = field => {
    if (field?.file) return field.value;
    if (field?.name === "String" || field?.name === "TemplateString" && !field.getChild("Interpolation")) return unescapeString(sourceText(field, file.source));
    if (field?.name === "Number") return Number(sourceText(field, file.source));
  };
  const idValue = valueOf(id);
  if (typeof idValue === "string" || Number.isSafeInteger(idValue)) identifiers.set(id.from, { from: id.from, to: id.to, value: idValue });
  if (!identifiers.size) return raw;
  const used = new Set();
  if (row.array.file) {
    const collect = field => {
      used.add(field.value);
      for (const child of field.items || field.members?.values() || []) collect(child);
    };
    collect(row.array);
  } else walk(row.array, node => used.add(valueOf(node)));
  for (const { from, to, value } of [...identifiers.values()].sort((a, b) => b.from - a.from)) {
    let next;
    if (typeof value === "string") {
      next = value + "-copy";
      for (let i = 2; used.has(next); i++) next = value + "-copy-" + i;
    } else {
      next = value < Number.MAX_SAFE_INTEGER ? value + 1 : 1;
      while (used.has(next)) next = next < Number.MAX_SAFE_INTEGER ? next + 1 : 1;
    }
    used.add(next);
    raw = raw.slice(0, from - item.from) + JSON.stringify(next).replaceAll("<", "\\u003c") + raw.slice(to - item.from);
  }
  return raw;
}

function editRow(row, kind) {
  const { file, items, index, array } = row, item = items[index], source = file.source;
  let from = item.from, to = item.to, insert = "", nextIndex = index;
  if (kind === "move-up" || kind === "move-down") {
    nextIndex += kind === "move-up" ? -1 : 1;
    if (!items[nextIndex]) return null;
    const left = items[Math.min(index, nextIndex)], right = items[Math.max(index, nextIndex)];
    from = left.from; to = right.to;
    insert = source.slice(right.from, right.to) + source.slice(left.to, right.from) + source.slice(left.from, left.to);
  } else if (kind === "duplicate") {
    const gap = items[index + 1] ? source.slice(to, items[index + 1].from) : index ? source.slice(items[index - 1].to, from) : source.slice(array.from + 1, from);
    const space = gap.match(/\s*$/)[0];
    from = to; insert = "," + space + duplicateRow(row); nextIndex++;
  } else if (kind === "remove") {
    if (items[index + 1]) to = items[index + 1].from;
    else if (index) { from = items[index - 1].to; nextIndex--; }
    else {
      nextIndex = -1;
      const comma = !array.file && fields(array).at(-2);
      if (comma?.name === ",") { insert = source.slice(to, comma.from); to = comma.to; }
    }
  } else throw new Error("請選擇要執行的項目操作。");
  const edit = { from: file.offset + from, to: file.offset + to, insert };
  return { path: file.path, edit, nextRow: nextIndex < 0 ? null : { path: file.path, listFrom: file.offset + array.from, index: nextIndex } };
}

export function editGeneratedRow(files, previewPath, target, kind) {
  const page = analyzePage(files, previewPath);
  const match = findSource(page, target);
  const assignment = !match.text && !match.row ? computedAssignment(page, target) : null;
  const row = match.row || assignment?.row;
  if (!(match.rowRoot || assignment?.rowRoot)) {
    if (kind === "remove" && match.markup && (!row || row.items.length === 1 || match.markup.path === row.file.path && match.markup.from >= row.file.offset + row.items[row.index].from && match.markup.to <= row.file.offset + row.items[row.index].to)) return scopedGenerated(files, previewPath, target,
      {...changeMatchedText(match.markup, ""), nextRow: null, relatedEdits: [], requiresPreviewRefresh: true});
    needsAssistant(({"move-up":"上移", "move-down":"下移", duplicate:"複製", remove:"刪除"}[kind] || kind) +
      "所選的這個物件，保留同一區塊裡其他文字、圖片、資料與互動。", {kind});
  }
  const companions = row && rowCompanions(row);
  if (!companions) throw new Error("這個項目已更新，請重新選取。");
  const owners = [row, ...companions];
  const nestedReads = row.indexReads.filter(read => owners.some(owner => read.arrayFile.path === owner.file.path && read.arrayFile.offset + read.array.from >= owner.file.offset + owner.items[owner.index].from && read.arrayFile.offset + read.array.to <= owner.file.offset + owner.items[owner.index].to));
  if (nestedReads.length) {
    if (!row.itemName || row.items.some(item => !(item.members || item.name === "ObjectExpression"))) needsAssistant("" + ({"move-up":"上移", "move-down":"下移", duplicate:"複製", remove:"刪除"}[kind] || kind) + "所選項目，保留每筆項目原本顯示的內容與事件。請一併調整依顯示位置取值的程式。");
    let key = "kansoRowIndex";
    for (let i = 2; row.items.some(item => objectField(item, key, row.file.source)); i++) key = "kansoRowIndex" + i;
    const edits = row.items.map((item, index) => ({path: row.file.path, from: row.file.offset + item.to - 1, to: row.file.offset + item.to - 1,
      insert: (/[,\{]\s*$/.test(row.file.source.slice(item.from, item.to - 1)) ? "" : ",") + JSON.stringify(key) + ":" + index}));
    for (const read of nestedReads) if (!edits.some(edit => edit.path === read.file.path && edit.from === read.file.offset + read.from)) edits.push({path: read.file.path, from: read.file.offset + read.from, to: read.file.offset + read.to, insert: row.itemName + "." + key});
    const normalized = {...files};
    for (const path of new Set(edits.map(edit => edit.path))) normalized[path] = applyEdits(files[path], edits.filter(edit => edit.path === path));
    const result = editGeneratedRow(normalized, previewPath, {...target, shared: true}, kind);
    if (!result) return null;
    for (const edit of [{path: result.path, ...result.edit}, ...result.relatedEdits].sort((a,b) => b.from - a.from)) normalized[edit.path] = applyEdits(normalized[edit.path], [edit]);
    const complete = Object.entries(normalized).filter(([path, value]) => value !== files[path]).map(([path, insert]) => ({path, from:0, to:files[path].length, insert}));
    const [{path, ...edit}, ...relatedEdits] = complete;
    return scopedGenerated(files, previewPath, target, {...result, path, edit, relatedEdits});
  }
  const result = editRow(row, kind);
  if (!result) return null;
  const relatedEdits = [];
  for (const companion of companions) {
    const { path, edit } = editRow(companion, kind);
    relatedEdits.push({ path, ...edit });
    if (result.nextRow && path === result.path && edit.to <= row.file.offset + row.array.from)
      result.nextRow.listFrom += edit.insert.length - (edit.to - edit.from);
  }
  return scopedGenerated(files, previewPath, target, { ...result, relatedEdits });
}
