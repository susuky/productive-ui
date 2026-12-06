from pathlib import Path
import json,shutil,subprocess,difflib
repo=Path('/home/nvidia/ping/productive-ui')
actual=Path('/home/nvidia/ping/kanso')
work=repo/'.artifacts/kanso-clipboard-49'
evidence=repo/'evidence/v08/kanso-clipboard-49'
source=work/'source'
assert not source.exists()
shutil.copytree(repo/'.artifacts/kanso-refinement-48/source-before',source,symlinks=True)
paths=['src/lib/editorClipboard.ts','src/components/BlockEditor.tsx']
before={p:(actual/p).read_text() for p in paths}
for p,text in before.items():
 (source/p).write_text(text)
 saved=evidence/'source-before'/p;saved.parent.mkdir(parents=True,exist_ok=True);saved.write_text(text)
clipboard=before[paths[0]]
clipboard=clipboard.replace('import { Fragment, Slice } from "@tiptap/pm/model";','import { Fragment, Slice, type Node as ProseMirrorNode } from "@tiptap/pm/model";\nimport { copyBlocksWithNewIds } from "./blockIdentity";')
clipboard=clipboard.replace('const html=editor.blocksToFullHTML(blocks), plain=selectionText || editor.blocksToMarkdownLossy(blocks);','const html=editor.blocksToFullHTML(blocks);\n  const plain=selectionText || (fragmentPlainText(Fragment.fromArray(blocks.map(block => blockToNode(block, editor.pmSchema)))) ?? editor.blocksToMarkdownLossy(blocks));')
old='''  let hasNonTextContent = false;
  fragment.descendants(node => {
    if (node.isLeaf && !node.isText && node.type.name !== "hardBreak") hasNonTextContent = true;
  });
  if (hasNonTextContent) return false;
  data.setData("text/plain", fragment.textBetween(0, fragment.size, "\\n\\n",
    node => node.type.name === "hardBreak" ? "\\n" : ""));'''
new='''  const plain = fragmentPlainText(fragment);
  if (plain === null) return false;
  data.setData("text/plain", plain);'''
assert clipboard.count(old)==1
clipboard=clipboard.replace(old,new)
anchor='// Plain clipboard text owns its characters and line breaks.'
helper='''// Native HTML still carries formatting and references. Its plain-text companion
// uses the literal text and the labels of native inline/page references.
function leafPlainText(node: ProseMirrorNode): string | null {
  switch (node.type.name) {
    case "hardBreak": return "\\n";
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
  return unsupported ? null : fragment.textBetween(0, fragment.size, "\\n\\n", node => leafPlainText(node) || "");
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

'''
assert clipboard.count(anchor)==1
clipboard=clipboard.replace(anchor,helper+anchor)
clipboard=clipboard.replace('.setMeta("paste", true).setMeta("uiEvent", "paste");','.setMeta("paste", true).setMeta("uiEvent", "paste").setMeta("preventAutolink", true);')
assert 'editor.focus();editor.pasteHTML(html);' in clipboard
clipboard=clipboard.replace('editor.focus();editor.pasteHTML(html);','editor.focus();\n    if (!replaceEmptyDocumentHTML(editor, html)) editor.pasteHTML(html);')
block=before[paths[1]].replace('pasteEditorPlainText, copyEditorPlainText }','pasteEditorPlainText, copyEditorPlainText, pasteEditorRichTextIntoEmptyDocument }')
needle='pasteMath(editor, event) || pasteEditorPlainText(editor, event) || defaultPasteHandler'
assert block.count(needle)==1
block=block.replace(needle,'pasteMath(editor, event) || pasteEditorPlainText(editor, event) || pasteEditorRichTextIntoEmptyDocument(editor, event) || defaultPasteHandler')
after={paths[0]:clipboard,paths[1]:block}
patch=[]
for path,text in after.items():
 (source/path).write_text(text)
 target=evidence/'source-after'/path;target.parent.mkdir(parents=True,exist_ok=True);target.write_text(text)
 patch.extend(difflib.unified_diff(before[path].splitlines(True),text.splitlines(True),fromfile='before/'+path,tofile='after/'+path))
(evidence/'candidate.patch').write_text(''.join(patch))
(evidence/'source-scope.json').write_text(json.dumps({'paths':paths,'source':str(source),'actualSourceChanged':False,'snapshotBase':'kanso-refinement-48/source-before','twoClipboardFiles':'current actual source'},indent=2)+'\n')
print('SOURCE_PREPARED',len(patch),'patch lines',flush=True)
completed=subprocess.run(['npm','run','build','--','--outDir',str(work/'dist')],cwd=source)
print('BUILD_EXIT',completed.returncode,flush=True)
raise SystemExit(completed.returncode)
