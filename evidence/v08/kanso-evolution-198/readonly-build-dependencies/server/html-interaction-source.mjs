import { argsOf, childrenOf, contains, memberName, scriptStructure, syntaxNodes, textOf } from "./html-script-syntax.mjs";

const operators = { add: "+", subtract: "-", multiply: "*", divide: "/", power: "**" };
const drawings = {
  fillRect: ["實心矩形", "起點 X", "起點 Y", "寬度", "高度"],
  strokeRect: ["矩形外框", "起點 X", "起點 Y", "寬度", "高度"],
  arc: ["圓弧", "圓心 X", "圓心 Y", "半徑", "起始角度（弧度）", "結束角度（弧度）"],
  ellipse: ["橢圓", "圓心 X", "圓心 Y", "水平半徑", "垂直半徑", "旋轉角度（弧度）"],
  moveTo: ["線段起點", "X", "Y"], lineTo: ["線段終點", "X", "Y"],
  fillText: ["圖中文字", "文字", "位置 X", "位置 Y"], strokeText: ["文字外框", "文字", "位置 X", "位置 Y"],
};
const functionTypes = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunction"]);
const numberValue = (source, node) => {
  if (!node || !(node.name === "Number" || node.name === "UnaryExpression" && /^[+-]/.test(textOf(source, node)) && node.lastChild?.name === "Number")) return null;
  const number = Number(textOf(source, node).replaceAll("_", ""));
  return Number.isFinite(number) ? number : null;
};
const numeric = value => (typeof value === "number" || typeof value === "string" && value.trim()) && Number.isFinite(Number(value));
function initialInputValue(attrs) {
  if (attrs.type !== "range") return numeric(attrs.value) ? Number(attrs.value) : null;
  const min = numeric(attrs.min) ? Number(attrs.min) : 0;
  const max = numeric(attrs.max) ? Number(attrs.max) : 100;
  if (max <= min) return min;
  const requested = numeric(attrs.value) ? Number(attrs.value) : min / 2 + max / 2;
  const value = Math.max(min, Math.min(max, requested));
  if (attrs.step?.toLowerCase() === "any") return value;
  const step = numeric(attrs.step) && Number(attrs.step) > 0 ? Number(attrs.step) : 1;
  const base = numeric(attrs.min) ? min : numeric(attrs.value) ? requested : 0;
  let nearest = base + Math.round((value - base) / step) * step;
  if (nearest > max) nearest -= step;
  if (nearest < min) nearest += step;
  return nearest;
}
const simpleString = value => JSON.stringify(value).replaceAll("<", "\\u003c");
const argumentsOf = call => argsOf(call?.getChild("ArgList"));
const partsOf = node => childrenOf(node).filter(part => !["LineComment", "BlockComment"].includes(part.name));
const ungroup = node => node?.name === "ParenthesizedExpression" ? ungroup(partsOf(node)[1]) : node;
const labelOf = entry => entry?.info.attrs["aria-label"] || entry?.info.attrs.title || entry?.info.attrs.name || "";
const resetName = /(?:^|[^a-z])(?:reset|restart|restore|start.?over)(?:$|[^a-z])|重設|重置|重來|還原|重新開始|恢復預設/i;

function inspectScript(part, target, document, inline, fields, resets) {
  const source = part.source;
  const { nodes, bindingAt, valueOf } = scriptStructure(source, /\.[cm]?tsx?$/i.test(part.path || ""));
  const text = node => textOf(source, node);
  const member = node => memberName(source, node);
  const changed = new Set();
  const assignments = nodes.filter(node => node.name === "AssignmentExpression");
  for (const node of nodes) {
    if (node.name === "AssignmentExpression" || node.name === "PostfixExpression" || node.name === "UpdateExpression") {
      const variable = partsOf(node).find(child => child.name === "VariableName");
      if (variable && variable.from === node.firstChild.from) changed.add(bindingAt(variable));
    }
  }
  function resolve(node, seen = new Set()) {
    node = ungroup(node);
    if (node?.name !== "VariableName") return node;
    const binding = bindingAt(node);
    if (!binding || changed.has(binding) || seen.has(binding)) return node;
    const definition = binding.expression || (functionTypes.has(binding.node.parent?.name) ? binding.node.parent : null);
    return definition ? resolve(definition, new Set([...seen, binding])) : node;
  }
  function getter(call) {
    const callee = call.firstChild, method = member(callee);
    if (["getElementById", "querySelector"].includes(method) && /^(?:(?:window|globalThis)\.)?document$/.test(text(callee.firstChild))) {
      return { method, argument: argumentsOf(call)[0] };
    }
    // A common lookup helper is const byId = id => document.getElementById(id).
    const fn = resolve(callee);
    if (!fn || !functionTypes.has(fn.name)) return null;
    const body = fn.getChild("Block");
    const expression = body ? body.getChild("ReturnStatement")?.getChild("CallExpression") : fn.lastChild;
    if (expression?.name !== "CallExpression") return null;
    const lookup = expression.firstChild, kind = member(lookup);
    if (!["getElementById", "querySelector"].includes(kind) || text(lookup.firstChild) !== "document") return null;
    const argument = argumentsOf(expression)[0];
    const parameter = fn.getChild("ParamList")?.getChild("VariableDefinition") || fn.getChild("VariableDefinition");
    return argument?.name === "VariableName" && parameter && bindingAt(argument)?.node.from === parameter.from
      ? { method: kind, argument: argumentsOf(call)[0] } : null;
  }
  function element(expression) {
    const node = resolve(expression);
    if (!node) return null;
    if (node.name === "VariableName" && !bindingAt(node)) return document.byId.get(text(node));
    if (node.name === "CallExpression") {
      const lookup = getter(node);
      if (lookup) {
        const value = valueOf(lookup.argument);
        if (value != null) return lookup.method === "getElementById" ? document.byId.get(value) : document.select(value)[0];
      }
    }
    return null;
  }
  const handlers = [];
  function handler(event, receiver, callback) {
    const fn = resolve(callback);
    if (event && fn && functionTypes.has(fn.name)) handlers.push({ event, receiver: element(receiver), fn });
  }
  for (const node of assignments) {
    const prop = member(node.firstChild);
    if (prop?.startsWith("on")) handler(prop.slice(2), node.firstChild.firstChild, node.lastChild);
  }
  for (const call of nodes.filter(node => node.name === "CallExpression" && member(node.firstChild) === "addEventListener")) {
    const [event, callback] = argumentsOf(call);
    handler(valueOf(event), call.firstChild.firstChild, callback);
  }
  if (inline) handlers.push({ ...inline, fn: nodes[0] });
  function isReset(handler) {
    const receiver = handler.receiver?.info;
    if (handler.event === "reset") return true;
    if (!receiver || !["click", "pointerup", "mouseup"].includes(handler.event)) return false;
    return receiver.attrs.type === "reset" || resetName.test([receiver.attrs.id, receiver.attrs.name, receiver.attrs["aria-label"], receiver.attrs.title, receiver.attrs.value, receiver.textContent].join(" ").replace(/([a-z])([A-Z])/g, "$1 $2"));
  }
  const resetFunctions = new Set(handlers.filter(isReset).map(handler => handler.fn));
  for (const fn of resetFunctions) for (const call of nodes.filter(node => node.name === "CallExpression" && contains(fn, node))) {
    const called = resolve(call.firstChild);
    if (called && functionTypes.has(called.name)) resetFunctions.add(called);
  }
  function usesInput(expression) {
    const node = resolve(expression);
    if (!node) return false;
    if (node.name === "UnaryExpression" && text(node.firstChild) === "+") return usesInput(node.lastChild);
    if (node.name === "CallExpression" && ["Number", "parseFloat", "parseInt"].includes(text(node.firstChild)) && !bindingAt(node.firstChild)) return usesInput(argumentsOf(node)[0]);
    if (!["value", "valueAsNumber"].includes(member(node))) return false;
    const receiver = node.firstChild;
    if (element(receiver) === target) return true;
    return handlers.some(({ event, receiver: owner, fn }) => {
      if (owner !== target || !["input", "change"].includes(event) || !contains(fn, node)) return false;
      if (text(receiver) === "this") return fn.name !== "ArrowFunction";
      if (!["target", "currentTarget"].includes(member(receiver))) return false;
      const parameter = bindingAt(receiver.firstChild)?.node;
      const params = fn.getChild("ParamList");
      return parameter && (params ? contains(params, parameter) : fn.getChild("VariableDefinition")?.from === parameter.from);
    });
  }

  function addField(node, info, write, original = text(node)) {
    const field = { ...info, key: part.key + ":" + node.from, original };
    if (!fields.some(previous => previous.key === field.key)) fields.push({ ...field, write });
  }
  const replace = (node, insert) => part.edits.push({ from: node.from, to: node.to, insert });

  if (target.info.tag === "input") {
    for (const node of assignments) {
      const destination = node.firstChild, name = member(destination);
      if (text(destination.nextSibling) !== "=") continue;
      if (["value", "valueAsNumber"].includes(name) && element(destination.firstChild) === target) {
        const previous = initialInputValue(target.info.attrs);
        const assigned = node.lastChild.name === "String" ? valueOf(node.lastChild) : numberValue(source, node.lastChild);
        const number = Number(assigned);
        const original = target.info.attrs.value;
        const matchesStart = numeric(original) && Number(original) === number || previous != null &&
          Math.abs(previous - number) <= Number.EPSILON * Math.max(Math.abs(previous), Math.abs(number)) * 4;
        if (assigned != null && numeric(assigned) && matchesStart && [...resetFunctions].some(fn => contains(fn, node))) {
          const defaultValue = text(destination.firstChild) + ".defaultValue";
          resets.push(() => replace(node.lastChild, name === "valueAsNumber" ? "Number(" + defaultValue + " || NaN)" : defaultValue));
        }
      }
      if (!["textContent", "innerText", "value", "innerHTML"].includes(name) || !element(destination.firstChild) || element(destination.firstChild) === target) continue;
      let formula = resolve(node.lastChild);
      if (formula?.name === "CallExpression" && ["String", "Number"].includes(text(formula.firstChild))) formula = resolve(argumentsOf(formula)[0]);
      if (formula?.name === "CallExpression" && member(formula.firstChild) === "toFixed") formula = resolve(formula.firstChild.firstChild);
      let base, operand, operation;
      if (formula?.name === "BinaryExpression") {
        const [left, op, right] = partsOf(formula);
        operation = Object.keys(operators).find(key => operators[key] === text(op));
        base = left; operand = right;
      } else if (formula?.name === "CallExpression" && text(formula.firstChild) === "Math.pow") {
        [base, operand] = argumentsOf(formula); operation = "power";
      }
      if (!operation && usesInput(formula)) { base = formula; operation = "identity"; }
      const amount = operation === "identity" ? 1 : numberValue(source, operand);
      if (!operation || amount == null || !usesInput(base)) continue;
      // A string-valued input plus a literal appends text; it is not a numerical addition.
      const rawValue = member(resolve(base)) === "value";
      if (rawValue && operation === "add") continue;
      const output = element(destination.firstChild);
      const usage = contains(node.lastChild, formula) ? formula : syntaxNodes(node.lastChild).find(part => part.name === "VariableName" && resolve(part)?.from === formula.from) || node.lastChild;
      const writeFormula = insert => replace(usage, insert);
      addField(usage, { kind: "rule", label: labelOf(output) || document.labels.get(output?.info.attrs.id) || "", operation, amount }, edit => {
        if (edit.operation === "identity") { writeFormula(text(base)); return; }
        if (!Object.hasOwn(operators, edit.operation) || !numeric(edit.amount)) throw new Error("請輸入計算要用的數字。");
        const value = Number(edit.amount);
        if (edit.operation === "divide" && value === 0) throw new Error("除數請填入 0 以外的數字。");
        if (edit.operation === operation) {
          if (usage === formula) replace(operand, String(value));
          else writeFormula("(" + source.slice(formula.from, operand.from) + value + source.slice(operand.to, formula.to) + ")");
          return;
        }
        const input = rawValue && edit.operation === "add" ? "Number(" + text(base) + ")" : text(base);
        writeFormula("((" + input + ") " + operators[edit.operation] + " " + value + ")");
      });
    }
    return;
  }

  function canvasOf(expression) {
    const node = resolve(expression);
    if (node?.name === "CallExpression" && member(node.firstChild) === "getContext" && valueOf(argumentsOf(node)[0]) === "2d") return element(node.firstChild.firstChild);
    return element(node);
  }
  const drawingCalls = nodes.filter(node => node.name === "CallExpression" && Object.hasOwn(drawings, member(node.firstChild)));
  const charts = nodes.filter(node => node.name === "NewExpression" && node.getChild("VariableName") && text(node.getChild("VariableName")) === "Chart").map(node => {
    const [receiver, config] = argumentsOf(node);
    const owner = receiver?.name === "String" ? document.byId.get(valueOf(receiver)) : canvasOf(receiver);
    return { node, owner, config: resolve(config) };
  });
  const consumers = [...drawingCalls.map(node => ({ node, owner: canvasOf(node.firstChild.firstChild) })), ...charts];
  const ownDrawing = container => {
    const uses = consumers.filter(item => contains(container, item.node));
    return uses.length > 0 && uses.every(use => use.owner === target);
  };
  function belongsToDrawing(reference) {
    for (let scope = reference.parent; scope; scope = scope.parent) {
      if (scope.name === "NewExpression" || scope.name === "CallExpression" && ["map", "forEach"].includes(member(scope.firstChild)) ||
          /^For(?:Of|In)?Statement$/.test(scope.name) || functionTypes.has(scope.name) || scope.name === "Script") return ownDrawing(scope);
    }
    return false;
  }
  function addSeries(expression, label, container, canLocalize = false, emptyType = "number") {
    const array = resolve(expression);
    if (array?.name !== "ArrayExpression" || container && !ownDrawing(container)) return;
    // A shared series may be displayed by two charts. Fork the selected loop or
    // dataset at its use site, leaving the original source for the other chart.
    const refs = nodes.filter(node => node.name === "VariableName" && resolve(node)?.from === array.from);
    const shared = refs.length > 1 && refs.some(ref => !belongsToDrawing(ref));
    if (shared && (!canLocalize || expression.from === array.from)) return;
    const writeAt = shared ? expression : array;
    const tokens = partsOf(array).filter(node => !["[", "]", ","].includes(node.name));
    const values = tokens.map(node => node.name === "String" ? valueOf(node) : numberValue(source, node));
    const type = values.length ? typeof values[0] : emptyType;
    if (values.some(value => value == null || typeof value !== type)) return;
    addField(writeAt, { kind: "series", label, values, itemType: type }, edit => {
      if (!Array.isArray(edit.values) || (type === "number" && edit.values.some(value => !numeric(value)))) throw new Error("請為每一筆資料填入數值。");
      const updated = edit.values.map(value => type === "number" ? Number(value) : String(value));
      if (shared || updated.length !== values.length) {
        let prefix = "";
        if (shared) {
          let statement = writeAt;
          while (statement?.from === writeAt.from && statement.name !== "ExpressionStatement") statement = statement.parent;
          const previous = statement?.prevSibling;
          if (statement?.name === "ExpressionStatement" && ["Block", "Script"].includes(statement.parent?.name) &&
              previous && previous.name !== "{" && !text(previous).trimEnd().endsWith(";")) prefix = ";";
        }
        replace(writeAt, prefix + "[" + updated.map(simpleString).join(", ") + "]");
        return;
      }
      updated.forEach((value, index) => { if (value !== values[index]) replace(tokens[index], simpleString(value)); });
    }, text(array));
  }
  function dataIn(expression, seen = new Set()) {
    const node = resolve(expression);
    if (!node || seen.has(node.from + ":" + node.to)) return;
    seen.add(node.from + ":" + node.to);
    if (node.name === "MemberExpression" && node.getChild("[")) addSeries(node.firstChild, "數列");
    for (const child of partsOf(node)) if (["VariableName", "MemberExpression", "BinaryExpression", "CallExpression", "ArgList", "ParenthesizedExpression", "UnaryExpression"].includes(child.name)) dataIn(child, seen);
  }
  function property(object, key) {
    return partsOf(resolve(object)).findLast(item => item.name === "Property" && (valueOf(item.firstChild) || text(item.firstChild)) === key)?.lastChild;
  }
  function objectWith(expression, updates) {
    const object = resolve(expression), edits = [], missing = [];
    for (const [key, value] of Object.entries(updates)) {
      const field = partsOf(object).findLast(item => item.name === "Property" && (valueOf(item.firstChild) || text(item.firstChild)) === key);
      if (field) edits.push({from: field.from - object.from, to: field.to - object.from, insert: text(field.firstChild) + ":" + value});
      else missing.push(simpleString(key) + ":" + value);
    }
    if (missing.length) edits.push({from: object.to - object.from - 1, to: object.to - object.from - 1,
      insert: (/[,\{]\s*$/.test(text(object).slice(0, -1)) ? "" : ",") + missing.join(",")});
    let updated = text(object);
    for (const edit of edits.sort((a, b) => b.from - a.from)) updated = updated.slice(0, edit.from) + edit.insert + updated.slice(edit.to);
    return updated;
  }
  for (const { node: chart, config, owner } of charts) {
    if (owner !== target || !config) continue;
    const data = resolve(property(config, "data"));
    if (!data) continue;
    const datasetsNode = resolve(property(data, "datasets"));
    if (resolve(config)?.name !== "ObjectExpression" || data.name !== "ObjectExpression" || datasetsNode?.name !== "ArrayExpression") continue;
    const datasets = partsOf(datasetsNode).filter(node => !["[", "]", ","].includes(node.name));
    if (datasets.some(dataset => resolve(dataset)?.name !== "ObjectExpression")) continue;
    const arrayItems = expression => {
      const array = resolve(expression);
      return array?.name === "ArrayExpression" ? partsOf(array).filter(node => !["[", "]", ","].includes(node.name)) : null;
    };
    const arrayValues = expression => {
      const items = arrayItems(expression);
      return items?.map(node => node.name === "String" ? valueOf(node) : text(node) === "null" ? null : numberValue(source, node) ?? undefined);
    };
    const labels = arrayValues(property(data, "labels")), values = datasets.map(dataset => arrayValues(property(dataset, "data")));
    if (labels && labels.every(value => typeof value === "string" || typeof value === "number") && datasets.length && values.every(series => series && series.length === labels.length && series.every(value => value === null || typeof value === "number"))) {
      const configUse = argumentsOf(chart)[1];
      const columns = ["項目", ...datasets.map((dataset, index) => valueOf(property(dataset, "label")) || "數列 " + (index + 1))];
      addField(configUse, { kind: "table", label: "圖表資料", columns, rows: labels.map((label, index) => [label, ...values.map(series => series[index])]) }, edit => {
        if (!Array.isArray(edit.rows) || !Array.isArray(edit.columns) || edit.columns.length < 2 || edit.rows.some(row => !Array.isArray(row) || row.length !== edit.columns.length || row.slice(1).some(value => value !== null && value !== "" && !numeric(value)))) throw new Error("請填入數字，或留空表示沒有資料。");
        const nextLabels = edit.rows.map(row => String(row[0]));
        const indices = edit.rowIndices || nextLabels.map((label, index) => {
          const found = labels.flatMap((value, i) => String(value) === label ? [i] : []);
          return found.length === 1 ? found[0] : nextLabels.length === labels.length ? index : null;
        });
        if (!Array.isArray(indices) || indices.length !== edit.rows.length || indices.some(index => index !== null && (!Number.isInteger(index) || index < 0 || index >= labels.length))) throw new Error("圖表資料已更新，請重新開啟設定。");
        const nextDatasets = edit.columns.slice(1).map((label, index) => {
          const updates = {label: simpleString(String(label)), data: simpleString(edit.rows.map(row => row[index + 1] === null || row[index + 1] === "" ? null : Number(row[index + 1])))};
          if (!datasets[index]) return "{" + Object.entries(updates).map(([key, value]) => key + ":" + value).join(",") + "}";
          for (const field of partsOf(resolve(datasets[index])).filter(item => item.name === "Property")) {
            const key = valueOf(field.firstChild) || text(field.firstChild);
            if (["label", "data", "borderDash", "hoverBorderDash"].includes(key)) continue;
            const items = arrayItems(field.lastChild);
            if (items?.length === labels.length) updates[key] = "[" + indices.map(row => {
              const item = items[row ?? items.length - 1];
              return item ? text(item) : "null";
            }).join(",") + "]";
            else if (!items && !["String", "Number", "ArrowFunction", "FunctionExpression"].includes(resolve(field.lastChild)?.name)) {
              // Preserve per-point values after a computed array has evaluated once.
              const chosen = indices.map(row => "values[" + (row ?? labels.length - 1) + "]").join(",");
              updates[key] = "((values)=>Array.isArray(values)&&values.length===" + labels.length + "?[" + chosen + "]:values)(" + text(field.lastChild) + ")";
            }
          }
          return objectWith(datasets[index], updates);
        });
        const nextData = objectWith(data, {labels: simpleString(nextLabels), datasets: "[" + nextDatasets.join(",") + "]"});
        replace(configUse, objectWith(config, {data: nextData}));
      });
    }
  }
  const calls = drawingCalls.filter(node => canvasOf(node.firstChild.firstChild) === target);
  const counts = new Map();
  for (const call of calls) {
    const method = member(call.firstChild), [shape, ...labels] = drawings[method];
    const count = (counts.get(method) || 0) + 1; counts.set(method, count);
    const group = shape + (calls.filter(other => member(other.firstChild) === method).length > 1 ? " " + count : "");
    const emptyType = ["fillText", "strokeText"].includes(method) ? "string" : "number";
    for (let ancestor = call.parent; ancestor; ancestor = ancestor.parent) {
      if (ancestor.name === "CallExpression" && ["forEach", "map"].includes(member(ancestor.firstChild))) addSeries(ancestor.firstChild.firstChild, "數列", ancestor, true, emptyType);
      if (/^For(?:Of|In)?Statement$/.test(ancestor.name)) {
        const spec = childrenOf(ancestor).find(child => /For.*Spec/.test(child.name));
        const of = childrenOf(spec).find(child => text(child) === "of");
        if (of) addSeries(of.nextSibling, "數列", ancestor, true, emptyType);
      }
    }
    for (const [index, argument] of argumentsOf(call).entries()) {
      if (!labels[index]) continue;
      dataIn(argument);
      let node = ungroup(argument), suffix = "";
      if (node.name === "BinaryExpression") {
        const [left, op, right] = partsOf(node);
        const operation = text(op);
        if (numberValue(source, right) != null) node = right;
        else if (operation === "*" && numberValue(source, left) != null) node = left;
        else continue;
        suffix = ({ "*": "倍率", "/": "除數", "+": "增加量", "-": "減少量" })[operation];
        if (!suffix) continue;
      }
      const value = numberValue(source, node);
      const string = node.name === "String" && labels[index] === "文字" ? valueOf(node) : null;
      if (value == null && string == null) continue;
      addField(node, { kind: "parameter", group, label: labels[index] + suffix, value: value ?? string }, edit => {
        if (value != null && !numeric(edit.value)) throw new Error("請填入數字。");
        replace(node, value != null ? String(Number(edit.value)) : simpleString(String(edit.value)));
      });
    }
  }
}

export function nativeInteraction(graph, entries, target, select, sourceLength) {
  const fields = [], resets = [], attributes = [];
  const byId = new Map(), labels = new Map();
  for (const entry of entries) {
    const { id, for: labelFor } = entry.info.attrs;
    if (id && !byId.has(id)) byId.set(id, entry);
    if (labelFor && entry.info.tag === "label") labels.set(labelFor, entry.info.textContent.trim());
  }
  const document = { byId, labels, select };
  for (const part of [...graph.files.values(), ...graph.roots.filter(root => !root.file && root.entry.info.openEnd < sourceLength)]) {
    if (part.kind !== "js") continue;
    part.key = part.path || "script:" + part.entry.info.id;
    inspectScript(part, target, document, null, fields, resets);
  }
  for (const entry of entries) {
    if (entry.info.start >= sourceLength) continue;
    for (const [attribute, source] of Object.entries(entry.info.attrs)) {
      if (!/^on(?:click|input|change|reset)$/.test(attribute) || !source) continue;
      const part = { source, entry, attribute, edits: [], key: attribute + ":" + entry.info.id };
      inspectScript(part, target, document, { event: attribute.slice(2), receiver: entry }, fields, resets);
      attributes.push(part);
    }
  }
  const generic = fields.filter(field => field.kind === "series" && field.label === "數列");
  if (generic.length > 1) generic.forEach((field, index) => { field.label = "數列 " + (index + 1); });
  return { fields, resets, attributes };
}
