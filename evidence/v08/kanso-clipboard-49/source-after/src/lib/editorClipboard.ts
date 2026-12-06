import { blockToNode } from "@blocknote/core";
import { Fragment, Slice, type Node as ProseMirrorNode } from "@tiptap/pm/model";
import { copyBlocksWithNewIds } from "./blockIdentity";
import { copyText } from "./copyText";
import { selectEditorBlocks } from "./editorParity";
export async function copyEditorContent(editor: any, blocks: any[], selectionText = "") {
  if(selectionText) {
    const cut=editor.getSelectionCutBlocks?.().blocks;
    if(cut?.length) blocks=cut;
  }
  const html=editor.blocksToFullHTML(blocks);
  const plain=selectionText || (fragmentPlainText(Fragment.fromArray(blocks.map(block => blockToNode(block, editor.pmSchema)))) ?? editor.blocksToMarkdownLossy(blocks));
  if(navigator.clipboard?.write && typeof ClipboardItem!=="undefined") {
    try {
      await navigator.clipboard.write([new ClipboardItem({
        "text/plain":new Blob([plain],{type:"text/plain"}),
        "text/html":new Blob([html],{type:"text/html"}),
      })]);
      return;
    } catch {}
  }
  if(!selectionText)selectEditorBlocks(editor,blocks[0],blocks.at(-1));
  editor.focus();
  if(!document.execCommand("copy"))await copyText(plain);
}
function htmlHasText(html: string) {
  return !!new DOMParser().parseFromString(html, "text/html").body.textContent?.trim();
}

// Native HTML still carries formatting and references. Its plain-text companion
// uses the literal text and the labels of native inline/page references.
function leafPlainText(node: ProseMirrorNode): string | null {
  switch (node.type.name) {
    case "hardBreak": return "\n";
    case "pageLink":
    case "noteMention": return node.attrs.label || node.attrs.noteId || "";
    case "inlineMath": return "$$" + node.attrs.formula + "$$";
    case "dateMention": return node.attrs.value || "";
    case "userMention": return "@" + (node.attrs.name || "");
    default: return node.type.spec.leafText?.(node) ?? null;
  }
}
function fragmentPlainText(fragment: Fragment): string | null {
  let unsupported = false;
  fragment.descendants(node => {
    if (node.isLeaf && !node.isText && leafPlainText(node) === null) unsupported = true;
  });
  return unsupported ? null : fragment.textBetween(0, fragment.size, "\n\n", node => leafPlainText(node) || "");
}

function replaceEmptyDocumentHTML(editor: any, html: string) {
  const [first, ...rest] = editor.document;
  if (!first || rest.length || first.type !== "paragraph" || first.content?.length || first.children?.length) return false;
  const blocks = copyBlocksWithNewIds(editor.tryParseHTMLToBlocks(html));
  if (!blocks.length) return false;
  const { insertedBlocks } = editor.replaceBlocks([first], blocks);
  const last = insertedBlocks.at(-1);
  if (last && ["inline", "plain"].includes(editor.schema.blockSchema[last.type].content)) {
    editor.setTextCursorPosition(last, "end");
  }
  return true;
}
export function pasteEditorRichTextIntoEmptyDocument(editor: any, event: ClipboardEvent) {
  const data = event.clipboardData;
  if (!data || data.files.length) return false;
  const html = data.getData("blocknote/html") || data.getData("text/html");
  return !!html && replaceEmptyDocumentHTML(editor, html);
}

// Plain clipboard text owns its characters and line breaks. Keep paragraphs
// editable while representing single and extra blank lines as native hard breaks.
export function copyEditorPlainText(editor: any, event: ClipboardEvent) {
  const data = event.clipboardData;
  const selection = editor.prosemirrorView.state.selection;
  if (selection.empty || !data?.getData("blocknote/html")) return false;
  const fragment: Fragment = selection.content().content;
  const plain = fragmentPlainText(fragment);
  if (plain === null) return false;
  data.setData("text/plain", plain);
  return true;
}

export function pasteEditorPlainText(editor: any, event: ClipboardEvent) {
  const data = event.clipboardData;
  if (!data || data.files.length || data.getData("text/html") ||
    data.getData("blocknote/html") || data.getData("text/markdown") ||
    data.getData("vscode-editor-data") ||
    editor.prosemirrorView.state.selection.$from.parent.type.spec.code) return false;
  const text = data.getData("text/plain");
  if (!text) return false;
  const paragraphs = [""];
  const parts = text.split(/(\n{2,})/);
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    if (index % 2 && paragraphs[paragraphs.length - 1].length > 0 && parts[index + 1]) {
      paragraphs.push(part.slice(2));
    } else {
      paragraphs[paragraphs.length - 1] += part;
    }
  }
  const nodes = paragraphs.map(content => blockToNode({ type: "paragraph", content }, editor.pmSchema));
  const slice = Slice.maxOpen(Fragment.fromArray(nodes));
  editor.transact((transaction: any) => {
    transaction.replaceSelection(slice).scrollIntoView().setMeta("paste", true).setMeta("uiEvent", "paste").setMeta("preventAutolink", true);
  });
  return true;
}

export function pasteEditorFiles(editor: any, event: ClipboardEvent) {
  const data = event.clipboardData;
  if (!data?.files.length || data.getData("blocknote/html")) return false;
  // Image copies can include a source-only HTML fragment alongside the actual file.
  // Route those files through BlockNote's existing upload instead of persisting that URL.
  if (!Array.from(data.types).some(type => type !== "Files")) return false;
  const html = data.getData("text/html");
  if (html && htmlHasText(html)) return false;
  const clipboardData = new DataTransfer();
  Array.from(data.files).forEach(file => clipboardData.items.add(file));
  editor.prosemirrorView.dom.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }));
  return true;
}

export async function pasteEditorHTML(editor: any) {
  if(!navigator.clipboard?.read)return false;
  try {
    const items=await navigator.clipboard.read();
    const item=items.find(item=>item.types.includes("text/html"));
    if(!item)return false;
    const html=await (await item.getType("text/html")).text();
    if(!html)return false;
    if(items.some(value=>value.types.some(type=>type.startsWith("image/"))) && !htmlHasText(html))return false;
    editor.focus();
    if (!replaceEmptyDocumentHTML(editor, html)) editor.pasteHTML(html);
    return true;
  } catch { return false; }
}
