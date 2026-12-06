import { copyText } from "./copyText";
import { selectEditorBlocks } from "./editorParity";
export async function copyEditorContent(editor: any, blocks: any[], selectionText = "") {
  if(selectionText) {
    const cut=editor.getSelectionCutBlocks?.().blocks;
    if(cut?.length) blocks=cut;
  }
  const html=editor.blocksToFullHTML(blocks), plain=selectionText || editor.blocksToMarkdownLossy(blocks);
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
    editor.focus();editor.pasteHTML(html);
    return true;
  } catch { return false; }
}
