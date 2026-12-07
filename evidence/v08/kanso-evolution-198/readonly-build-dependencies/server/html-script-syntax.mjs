import { javascriptLanguage, typescriptLanguage } from "@codemirror/lang-javascript";

export function syntaxNodes(node) {
  const nodes = [], pending = [node];
  while (pending.length) {
    const current = pending.pop(); nodes.push(current);
    for (let child = current.lastChild; child; child = child.prevSibling) pending.push(child);
  }
  return nodes;
}
const parsedScripts = new Map();
function literalValue(token) {
  if (!/^["']/.test(token)) return null;
  return token.slice(1, -1).replace(/\\(?:u\{([0-9a-f]+)\}|u([0-9a-f]{4})|x([0-9a-f]{2})|([\s\S]))/gi, (_, point, unicode, hex, char) =>
    point || unicode || hex ? String.fromCodePoint(parseInt(point || unicode || hex, 16)) : ({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", "0": "\0" }[char] ?? char));
}
export function scriptStructure(code, typescript = false) {
  const key = (typescript ? "ts:" : "js:") + code;
  let parsed = parsedScripts.get(key);
  if (!parsed) {
    const tree = (typescript ? typescriptLanguage : javascriptLanguage).parser.parse(code);
    parsed = {tree, nodes: syntaxNodes(tree.topNode), uses: new Map()}; parsedScripts.set(key, parsed);
    if (parsedScripts.size > 24) parsedScripts.delete(parsedScripts.keys().next().value);
  }
  const {tree, nodes} = parsed, bindings = [], declarations = [];
  const scopes = new Set(["Script", "Block", "FunctionDeclaration", "FunctionExpression", "ArrowFunction", "MethodDeclaration", "ForStatement", "ForInStatement"]);
  const scopeOf = (node, functionOnly = false) => {
    for (let scope = node; scope; scope = scope.parent)
      if (scopes.has(scope.name) && (!functionOnly || !["Block", "ForStatement", "ForInStatement"].includes(scope.name)))
        return scope.name + ":" + scope.from + ":" + scope.to;
    return null;
  };
  if (parsed.bindings) {
    for (const binding of parsed.bindings) bindings.push({...binding});
    for (const declaration of parsed.declarations) declarations.push(declaration);
  } else {
    for (const node of nodes.filter((item) => item.name === "VariableDeclaration")) {
      const parts = [];
      let start = node.firstChild.nextSibling, end = start;
      const append = () => {
        if (!start || !end) return;
        const definitions = syntaxNodes(start).filter((item) => item.name === "VariableDefinition");
        const part = { from: start.from, to: end.to, declaration: node, definitions };
        parts.push(part);
        for (const definition of definitions) {
          let equals = start.nextSibling;
          while (equals && !["Equals", ",", ";"].includes(equals.name)) equals = equals.nextSibling;
          part.expression = equals?.name === "Equals" ? equals.nextSibling : null;
          bindings.push({
            node: definition, name: code.slice(definition.from, definition.to),
            scope: scopeOf(node.parent, node.firstChild.name === "var"),
            constant: node.firstChild.name === "const" && start.name === "VariableDefinition",
            expression: equals?.name === "Equals" ? equals.nextSibling : null, part,
          });
        }
      };
      for (let child = start; child; child = child.nextSibling) {
        if (child.name === "," || child.name === ";") {
          append(); start = child.nextSibling; end = start;
        } else end = child;
      }
      append();
      declarations.push({ node, parts });
    }
    const declaredPositions = new Set(bindings.map((binding) => binding.node.from));
    for (const node of nodes.filter((item) => item.name === "VariableDefinition")) {
      if (declaredPositions.has(node.from)) continue;
      const namedFunction = node.parent?.name === "FunctionDeclaration" || node.parent?.name === "FunctionExpression";
      bindings.push({
        node, name: code.slice(node.from, node.to), scope: scopeOf(namedFunction ? node.parent.parent : node.parent),
        constant: false, expression: null, part: null,
      });
    }
    parsed.bindings = bindings; parsed.declarations = declarations;
  }
  const definitionAt = new Map(bindings.map((binding) => [binding.node.from, binding]));
  const scopeBindings = new Map(bindings.map((binding) => [binding.scope + ":" + binding.name, binding]));
  const bindingAt = (node) => {
    if (parsed.uses.has(node.from)) return definitionAt.get(parsed.uses.get(node.from)) || null;
    const name = code.slice(node.from, node.to);
    for (let scope = node.parent; scope; scope = scope.parent) {
      if (!scopes.has(scope.name)) continue;
      const key = scope.name + ":" + scope.from + ":" + scope.to;
      const binding = scopeBindings.get(key + ":" + name);
      if (binding) {parsed.uses.set(node.from, binding.node.from); return binding;}
    }
    parsed.uses.set(node.from, null);
    return null;
  };
  const valueOf = (node, seen = new Set()) => {
    if (!node) return null;
    if (node.name === "String") return literalValue(code.slice(node.from, node.to));
    if (node.name === "VariableName") {
      const binding = bindingAt(node);
      if (!binding?.constant || seen.has(binding.node.from)) return null;
      return valueOf(binding.expression, new Set([...seen, binding.node.from]));
    }
    if (node.name === "ParenthesizedExpression") return valueOf(node.firstChild.nextSibling, seen);
    if (node.name === "BinaryExpression" && code.slice(node.firstChild.nextSibling.from, node.firstChild.nextSibling.to) === "+") {
      const left = valueOf(node.firstChild, seen), right = valueOf(node.lastChild, seen);
      return left != null && right != null ? left + right : null;
    }
    if (node.name === "TemplateString") {
      let value = "", position = node.from + 1;
      for (let child = node.firstChild; child; child = child.nextSibling) {
        if (child.name !== "Interpolation") continue;
        const part = valueOf(child.firstChild.nextSibling, seen);
        if (part == null) return null;
        value += literalValue('"' + code.slice(position, child.from) + '"') + part;
        position = child.to;
      }
      return value + literalValue('"' + code.slice(position, node.to - 1) + '"');
    }
    return null;
  };
  return { tree, nodes, bindings, declarations, bindingAt, definitionAt, valueOf };
}
export const childrenOf = (node) => {
  const children = [];
  for (let child = node?.firstChild; child; child = child.nextSibling) children.push(child);
  return children;
};
export const contains = (outer, inner) => outer.from <= inner.from && outer.to >= inner.to;
export const textOf = (code, node) => code.slice(node.from, node.to);
export const argsOf = (list) => childrenOf(list).filter((node) => !["(", ")", ",", "LineComment", "BlockComment"].includes(node.name));
export const memberName = (code, node) => node?.name === "MemberExpression" && node.lastChild?.name === "PropertyName" ? textOf(code, node.lastChild) : null;
