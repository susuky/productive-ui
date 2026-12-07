type MarkdownNode = {
  type: string;
  value?: string;
  children?: MarkdownNode[];
  data?: { hProperties?: Record<string, unknown> };
  position?: { start: { offset?: number }; end: { offset?: number } };
};

type InlinePart = {
  node: MarkdownNode;
  canOpen?: boolean;
  canClose?: boolean;
};

// Models use **「quoted text」** beside CJK text and **label：**values.
// CommonMark leaves these delimiters literal, including around links/code.
export function remarkAgentMarkdown() {
  return (tree: MarkdownNode, file: { value: unknown }) => {
    const source = String(file.value);
    const visit = (parent: MarkdownNode) => {
      if (parent.type === "html" && /^<br\s*\/?>$/i.test(parent.value || "")) {
        parent.type = "break";
        delete parent.value;
      }
      const start = parent.position?.start.offset;
      // remark-math accepts same-line $$...$$ as inlineMath. Keep the model's
      // display delimiter while letting the standard parser handle the TeX.
      if (parent.type === "inlineMath" && start != null && source.startsWith("$$", start)) {
        parent.data = {
          ...parent.data,
          hProperties: { ...parent.data?.hProperties, className: ["language-math", "math-display"] },
        };
      }
      if (!parent.children) return;
      parent.children.forEach(visit);
      if (!["paragraph", "heading", "tableCell", "link", "emphasis", "strong", "delete"].includes(parent.type)) return;

      const parts: InlinePart[] = [];
      for (const node of parent.children) {
        const start = node.position?.start.offset;
        const end = node.position?.end.offset;
        // Escapes/entities stay literal; code, links and math keep their nodes.
        if (node.type !== "text" || !node.value || start == null || end == null || source.slice(start, end) !== node.value) {
          parts.push({ node });
          continue;
        }
        let cursor = 0;
        for (const match of node.value.matchAll(/(?<!\*)\*\*(?!\*)/g)) {
          const index = match.index!;
          if (index > cursor) parts.push({ node: { type: "text", value: node.value.slice(cursor, index) } });
          parts.push({
            node: { type: "text", value: "**" },
            canOpen: /\S/.test(source[start + index + 2] || ""),
            canClose: /\S/.test(source[start + index - 1] || ""),
          });
          cursor = index + 2;
        }
        if (!cursor) parts.push({ node });
        else if (cursor < node.value.length) parts.push({ node: { type: "text", value: node.value.slice(cursor) } });
      }

      const children: MarkdownNode[] = [];
      let opening: number | undefined;
      for (const part of parts) {
        if (part.canClose && opening != null) {
          const content = children.splice(opening + 1);
          children[opening] = { type: "strong", children: content };
          opening = undefined;
        } else {
          if (part.canOpen && opening == null) opening = children.length;
          children.push(part.node);
        }
      }
      parent.children = children;
    };
    visit(tree);
  };
}

type PreviewToken = {
  type: string;
  raw: string;
  text?: string;
  tokens?: PreviewToken[];
  header?: { tokens: PreviewToken[] }[];
  rows?: { tokens: PreviewToken[] }[][];
};

// Keep the preview's Marked parser and its existing token renderers. Only adapt
// inline siblings for the same delimiter repair used by the assistant.
export function markedAgentMarkdown(token: PreviewToken) {
  const repair = (tokens: PreviewToken[]) => {
    const originals = new Map<MarkdownNode, PreviewToken>();
    let offset = 0;
    const tree: MarkdownNode = { type: "paragraph", children: tokens.map(item => {
      const node: MarkdownNode = {
        type: item.type === "text" ? "text" : "code",
        value: item.text,
        position: { start: { offset }, end: { offset: offset + item.raw.length } },
      };
      offset += item.raw.length;
      originals.set(node, item);
      return node;
    }) };
    remarkAgentMarkdown()(tree, { value: tokens.map(item => item.raw).join("") });
    const restore = (node: MarkdownNode): PreviewToken => {
      const original = originals.get(node);
      if (original) return original;
      if (node.type === "strong") {
        const children = node.children!.map(restore);
        const text = children.map(child => child.raw).join("");
        return { type: "strong", raw: "**" + text + "**", text, tokens: children };
      }
      return { type: "text", raw: node.value || "", text: node.value || "" };
    };
    return tree.children!.map(restore);
  };
  if (token.type === "table") {
    for (const cell of [...(token.header || []), ...(token.rows || []).flat()]) cell.tokens = repair(cell.tokens);
  } else if (token.tokens && ["paragraph", "heading", "text", "link", "strong", "em", "del"].includes(token.type)) {
    token.tokens = repair(token.tokens);
  }
}

// Display-only repair for the observed list fence with an outdented closing
// marker. Complete surrounding fences are skipped so code examples stay code.
export function agentMarkdownForDisplay(source: string) {
  const lines = source.split("\n");
  let changed = false;
  for (let index = 0; index < lines.length; index++) {
    const opening = /^( *)(\x60{3,}|~{3,})(.*)$/.exec(lines[index]);
    if (!opening) continue;
    let end = index + 1;
    let closing: RegExpExecArray | null = null;
    for (; end < lines.length; end++) {
      const match = /^( *)(\x60{3,}|~{3,})[ \t]*\r?$/.exec(lines[end]);
      if (match && match[2][0] === opening[2][0] && match[2].length >= opening[2].length
        && match[1].length <= opening[1].length + 3) {
        closing = match;
        break;
      }
    }
    if (!closing) break;
    const item = /^( *)[-+*] +\S/.exec(lines[index - 1] || "");
    const sibling = /^( *)[-+*] +\S/.exec(lines[end + 1] || "");
    if (opening[2][0] === "\x60" && /^[\w+-]+[ \t]*\r?$/.test(opening[3])
      && item && sibling && item[1] === sibling[1]
      && opening[1] === item[1] + "  " && !closing[1]
      && lines.slice(index + 1, end).every(line => !line.trim() || line.startsWith(opening[1]))) {
      lines[end] = opening[1] + lines[end];
      changed = true;
    }
    index = end;
  }
  return changed ? lines.join("\n") : source;
}
