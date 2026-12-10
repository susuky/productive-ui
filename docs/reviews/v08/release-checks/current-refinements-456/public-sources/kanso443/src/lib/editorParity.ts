import { createExtension } from "@blocknote/core";
import { Plugin, NodeSelection, TextSelection } from "@tiptap/pm/state";
import { uuidv4 } from "lib0/random";
import { SuggestionMenu } from "@blocknote/core/extensions";
import { resolveCodeLanguage } from "./codeLanguages";
const fenceDrafts = new WeakMap<object, string>();

export const editorColors = [
  ["default", "預設"], ["gray", "灰色"], ["brown", "棕色"], ["red", "紅色"],
  ["orange", "橙色"], ["yellow", "黃色"], ["green", "綠色"], ["blue", "藍色"],
  ["purple", "紫色"], ["pink", "粉色"],
];
const clone = (blocks: any[]): any[] => blocks.map(block => ({ ...block, id: uuidv4(), children: clone(block.children || []) }));
export function selectEditorBlocks(editor: any, start: any, end: any = start) {
  const a = typeof start === "string" ? start : start.id, b = typeof end === "string" ? end : end.id;
  if (a !== b) { editor.setSelection(start, end); return; }
  const view = editor.prosemirrorView;
  let position: number | undefined;
  view.state.doc.descendants((node: any, pos: number) => {
    if (node.type.name === "blockContainer" && node.attrs.id === a) { position = pos; return false; }
  });
  if (position !== undefined) view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, position)));
}
export function selectedEditorBlocks(editor: any) {
  return editor.getSelection()?.blocks || [editor.getTextCursorPosition().block];
}
export function convertEditorBlocks(editor: any, blocks: any[], type: string, props: any = {}) {
  editor.transact(() => {
    for (const block of blocks) {
      const contentType = editor.schema.blockSchema[block.type]?.content;
      if (!["inline", "plain"].includes(contentType)) continue;
      let update: any = { type, props };
      if (type === "heading") update.props = { ...props, isToggleable: props.isToggleable ?? (block.type === "toggleListItem" || block.props.isToggleable === true) };
      if (type === "toggleListItem" && block.type === "heading") update = { type: "heading", props: { level: block.props.level, isToggleable: !block.props.isToggleable } };
      editor.updateBlock(block, update);
    }
  });
}
export function duplicateEditorBlocks(editor: any, blocks = selectedEditorBlocks(editor)) {
  const copies = editor.insertBlocks(clone(blocks), blocks.at(-1), "after");
  if (copies.length) selectEditorBlocks(editor, copies[0], copies.at(-1));
}
function toggleButton(editor: any, id: string) {
  return (editor.domElement as HTMLElement).querySelector<HTMLElement>('[data-id="' + CSS.escape(id) + '"] .bn-toggle-button');
}

// A single-dollar opener must not be the second dollar of a double-dollar
// formula. Keep currency prose and escaped delimiters as ordinary text.
function mathSuffix(text: string) {
  const double = /(?<![\\$])\$\$([^$\n]+)\$\$$/.exec(text);
  if (double) return { raw: double[0], formula: double[1] };
  const single = /(?<![\\$])\$(?![\s$])([^$\n]+?)(?<![\s\\])\$$/.exec(text);
  return single ? { raw: single[0], formula: single[1] } : null;
}
function normalizeMath(formula: string) {
  return formula.replace(/^\/frac(?=\{)/, "\\frac").replace(/\\fracr(?=\{)/g, "\\frac");
}
function mathNode(view: any, formula: string) {
  return view.state.schema.nodes.inlineMath.create({ formula: normalizeMath(formula) });
}
export function pasteMath(editor: any, event: ClipboardEvent) {
  const view = editor.prosemirrorView;
  const text = event.clipboardData?.getData("text/plain");
  if (!text || event.clipboardData?.getData("text/html") || event.clipboardData?.getData("blocknote/html") || view.state.selection.$from.parent.type.spec.code) return false;
  const math = mathSuffix(text);
  if (!math || math.raw !== text || !view.state.schema.nodes.inlineMath) return false;
  view.dispatch(view.state.tr.replaceSelectionWith(mathNode(view, math.formula)).scrollIntoView());
  return true;
}
function openAdjacentMath(view: any, event: KeyboardEvent) {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key) || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false;
  const selection = view.state.selection, left = event.key === "ArrowLeft";
  let position: number;
  if (selection instanceof NodeSelection && selection.node.type.name === "inlineMath") {
    position = selection.from;
  } else {
    if (!selection.empty || !(selection instanceof TextSelection)) return false;
    const { $from } = selection;
    const node = left ? $from.nodeBefore : $from.nodeAfter;
    if (node?.type.name !== "inlineMath") return false;
    position = left ? $from.pos - node.nodeSize : $from.pos;
  }
  const dom = view.nodeDOM(position);
  const target = dom instanceof Element ? (dom.matches(".kanso-inline-math") ? dom : dom.querySelector(".kanso-inline-math")) : null;
  if (!target) return false;
  target.dispatchEvent(new CustomEvent("kanso:edit-math", { detail: left ? "end" : "start" }));
  event.preventDefault();
  event.stopImmediatePropagation();
  return true;
}

// Input rules run before the supplied block rules, preserving toggle headings.
export const notionInputRules = createExtension({
  key: "kanso-notion-input",
  runsBefore: ["heading-shortcuts", "quote-block-shortcuts", "toggle-list-item-shortcuts", "numbered-list-item-shortcuts"],
  inputRules: [
    { find: /^```$/, replace: ({ editor }: any) => {
      fenceDrafts.set(editor, editor.getTextCursorPosition().block.id);
      return { type: "codeBlock", props: { language: "text" }, content: [] };
    } },
    { find: /^>\s$/, replace: ({ editor }: any) => {
      const block = editor.getTextCursorPosition().block;
      return block.type === "heading" ? { type: "heading", props: { level: block.props.level, isToggleable: true } } : { type: "toggleListItem" };
    } },
    { find: /^(#{1,4})\s$/, replace: ({ editor, match }: any) => {
      const block = editor.getTextCursorPosition().block;
      return { type: "heading", props: { level: match[1].length, isToggleable: block.type === "toggleListItem" || !!block.props.isToggleable } };
    } },
    { find: /^(?:a|i)\.\s$/i, replace: () => ({ type: "numberedListItem" }) },
  ],
  prosemirrorPlugins: [new Plugin({
    props: {
      handleKeyDown: openAdjacentMath,
      handleTextInput(view, from, to, inserted) {
        if (!inserted.endsWith("$") && inserted !== "~") return false;
        const { $from } = view.state.selection;
        if ($from.parent.type.spec.code) return false;
        const before = $from.parent.textBetween(0, $from.parentOffset, undefined, "\ufffc") + inserted;
        const math = mathSuffix(before);
        if (math && view.state.schema.nodes.inlineMath && math.raw.length >= inserted.length) {
          const start = from - (math.raw.length - inserted.length);
          view.dispatch(view.state.tr.replaceWith(start, to, mathNode(view, math.formula)).scrollIntoView());
          return true;
        }
        const strike = /(?:^|\s)~([^~]+)~$/.exec(before);
        const mark = view.state.schema.marks.strike;
        if (strike && mark) {
          const start = from - strike[1].length - 1;
          view.dispatch(view.state.tr.replaceWith(start, to, view.state.schema.text(strike[1], [mark.create()])).scrollIntoView());
          return true;
        }
        return false;
      },
    },
  })],
});

type ParityHandlers = {
  page: (blocks: any[]) => void;
  menu: () => void;
  link: () => void;
  comment: () => void;
  fullscreen: (block: any) => void;
};
export function installEditorParity(editor: any, handlers: ParityHandlers) {
  const host = editor.domElement as HTMLElement;
  const previousAdd = editor.addStyles, previousToggle = editor.toggleStyles;
  const remember = (styles: any) => {
    for (const key of ["textColor", "backgroundColor"]) if (typeof styles?.[key] === "string")
      localStorage.setItem("kanso:last-color", JSON.stringify({ [key]: styles[key] }));
  };
  editor.addStyles = function(styles: any) { remember(styles); return previousAdd.call(editor, styles); };
  editor.toggleStyles = function(styles: any) { remember(styles); return previousToggle.call(editor, styles); };
  let blockSelection = false, selectionAnchor = "";
  const selectBlock = () => {
    const block = editor.getTextCursorPosition().block;
    selectEditorBlocks(editor, block); blockSelection = true; selectionAnchor = block.id;
  };
  const keydown = (event: KeyboardEvent) => {
    if (event.target instanceof Element && event.target.closest(".bn-editor") !== host) return;
    if (event.isComposing || event.keyCode === 229 || (event.target instanceof Element && event.target.closest("input,textarea,select,[data-kanso-layout-control]"))) return;
    const mod = event.ctrlKey || event.metaKey, key = event.key.toLowerCase();
    const block = editor.getTextCursorPosition().block;
    const blocks = selectedEditorBlocks(editor);
    let handled = false;
    if (fenceDrafts.get(editor) && fenceDrafts.get(editor) !== block.id) fenceDrafts.delete(editor);
    if (fenceDrafts.get(editor) === block.id && !mod && !event.shiftKey && event.key === "Enter") {
      fenceDrafts.delete(editor);
      const source = editor.prosemirrorView.state.selection.$from.parent.textContent;
      const language = resolveCodeLanguage(source);
      if (block.type === "codeBlock" && language && source.trim() === source) {
        editor.updateBlock(block.id, { props: { language }, content: [] });
        editor.setTextCursorPosition(block.id, "start");
        event.preventDefault(); event.stopImmediatePropagation(); return;
      }
    }
    const digit = /^Digit([0-9])$/.exec(event.code)?.[1] || (/^[0-9]$/.test(event.key) ? event.key : "");
    const styleChord = mod && (event.metaKey ? event.altKey : event.shiftKey);
    if (styleChord && digit) {
      const number = Number(digit);
      if (number === 9) handlers.page(blocks);
      else if (number >= 1 && number <= 3) convertEditorBlocks(editor, blocks, "heading", { level: number });
      else {
        const types: Record<number,string> = { 0: "paragraph", 4: "checkListItem", 5: "bulletListItem", 6: "numberedListItem", 7: "toggleListItem", 8: "codeBlock" };
        if (types[number]) convertEditorBlocks(editor, blocks, types[number]);
      }
      handled = true;
    } else if (mod && event.shiftKey && key === "h") {
      let styles: any = { backgroundColor: "yellow" };
      try { styles = JSON.parse(localStorage.getItem("kanso:last-color") || "") || styles; } catch {}
      editor.addStyles(styles); handled = true;
    } else if (mod && event.altKey && key === "t") {
      const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>(".bn-toggle-button"));
      const open = buttons.some(button => button.getAttribute("aria-expanded") !== "true");
      buttons.filter(button => (button.getAttribute("aria-expanded") === "true") !== open).forEach(button => button.click());
      handled = true;
    } else if (mod && !event.shiftKey && !event.altKey && key === "/") {
      handlers.menu(); handled = true;
    } else if (mod && !event.shiftKey && !event.altKey && key === "d") {
      duplicateEditorBlocks(editor, blocks); handled = true;
    } else if (mod && event.shiftKey && key === "m") {
      handlers.comment(); handled = true;
    } else if (mod && !event.shiftKey && !event.altKey && key === "k" && editor.getSelectedText()) {
      handlers.link(); handled = true;
    } else if (mod && event.key === "Enter") {
      if (block.type === "checkListItem") { editor.updateBlock(block, { props: { checked: !block.props.checked } }); handled = true; }
      else if (block.type === "pageLink") { host.dispatchEvent(new CustomEvent("kanso:open-page", { bubbles:true, detail: block.props.noteId })); handled = true; }
      else if (block.type === "toggleListItem" || block.props.isToggleable) { toggleButton(editor, block.id)?.click(); handled = true; }
      else if (["image", "video", "audio", "file", "externalEmbed", "htmlEmbed"].includes(block.type)) { handlers.fullscreen(block); handled = true; }
    } else if (blockSelection && mod && event.shiftKey && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      selectEditorBlocks(editor, blocks[0], blocks.at(-1));
      if(event.key === "ArrowUp")editor.moveBlocksUp();
      else if(event.key === "ArrowDown")editor.moveBlocksDown();
      else if(event.key === "ArrowLeft")editor.unnestBlock();
      else editor.nestBlock();
      handled = true;
    } else if (event.key === "Escape") {
      const suggestions = editor.getExtension(SuggestionMenu);
      if (suggestions?.shown()) { suggestions.closeMenu(); handled = true; }
      else {
        if (blockSelection) { editor.setTextCursorPosition(block, "end"); blockSelection = false; }
        else selectBlock();
        handled = true;
      }
    } else if (mod && key === "a" && !event.shiftKey) {
      if (!blockSelection) selectBlock();
      else { selectEditorBlocks(editor, editor.document[0], editor.document.at(-1)); }
      handled = true;
    } else if (blockSelection && !mod && ["ArrowUp", "ArrowDown"].includes(event.key)) {
      const list: any[] = [];
      const visit = (items: any[]) => items.forEach(b => { list.push(b); visit(b.children || []); });
      visit(editor.document);
      const selected = event.key === "ArrowUp" ? blocks[0] : blocks.at(-1);
      const target = list[list.findIndex(item => item.id === selected.id) + (event.key === "ArrowUp" ? -1 : 1)];
      if (target) selectEditorBlocks(editor, event.shiftKey ? editor.getBlock(selectionAnchor) || block : target, target);
      handled = true;
    } else if (blockSelection && !mod && (event.key === "Backspace" || event.key === "Delete")) {
      editor.removeBlocks(blocks); blockSelection = false; handled = true;
    } else if (blockSelection && !mod && event.key === " ") {
      if (block.type === "image") { handlers.fullscreen(block); handled = true; }
    } else if (blockSelection && !mod && event.key === "Enter") {
      if (block.type === "pageLink") host.dispatchEvent(new CustomEvent("kanso:open-page", { bubbles: true, detail: block.props.noteId }));
      else editor.setTextCursorPosition(block, "start");
      blockSelection = false; handled = true;
    }
    // These shortcuts must precede BlockNote's Markdown rules, which otherwise
    // convert a heading + '>' into a quote and discard the toggle.
    if (!handled && !mod && !event.altKey && event.key === " ") {
      const { $from, empty } = editor.prosemirrorView.state.selection;
      const text = $from.parent.textBetween(0, $from.parentOffset, undefined, "\ufffc");
      if (empty && (text === ">" || /^#{1,4}$/.test(text) || /^(a|i)\.$/i.test(text))) {
        const type = text === ">" ? (block.type === "heading" ? "heading" : "toggleListItem") : text.startsWith("#") ? "heading" : "numberedListItem";
        const props = type === "heading" ? { level: text.startsWith("#") ? text.length : block.props.level, isToggleable: text === ">" || block.type === "toggleListItem" || !!block.props.isToggleable } : {};
        editor.transact((tr: any) => {
          tr.delete($from.start(), $from.pos);
          editor.updateBlock(block.id, { type, props });
        });
        handled = true;
      }
    }
    if (handled) { event.preventDefault(); event.stopImmediatePropagation(); }
    else if (!["Shift", "Control", "Meta", "Alt"].includes(event.key)) blockSelection = false;
  };
  const click = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest(".bn-editor") !== host) return;
    const blockNode = event.target instanceof Element ? event.target.closest<HTMLElement>(".bn-block-outer[data-id]") : null;
    if (!blockNode) return;
    const id = blockNode.dataset.id!;
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
    if (event.shiftKey && ((isMac && event.metaKey) || (!isMac && event.altKey))) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (blockSelection && selectionAnchor === id) { editor.setTextCursorPosition(id, "end"); blockSelection = false; selectionAnchor = ""; }
      else { selectEditorBlocks(editor, id); blockSelection = true; selectionAnchor = id; }
    } else if (event.shiftKey && blockSelection && selectionAnchor) {
      event.preventDefault(); event.stopImmediatePropagation();
      selectEditorBlocks(editor, selectionAnchor, id);
    } else blockSelection = false;
  };
  host.addEventListener("keydown", keydown, true);
  host.addEventListener("click", click, true);
  return () => {
    host.removeEventListener("keydown", keydown, true); host.removeEventListener("click", click, true);
    editor.addStyles = previousAdd; editor.toggleStyles = previousToggle;
  };
}
