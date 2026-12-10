export default async function(s){
 const file=s.path.join(s.source,'src/lib/documentUndo.ts');let text=await s.fs.readFile(file,'utf8');
 const marker='/** Keep the native relative cursor before UndoManager changes its mapped block. */';
 const at=text.indexOf(marker);if(at<0)throw Error('Native relative history helper missing');
 const previous=text.slice(at);
 const helper=`type BlockCursor = { id: string; offset: number };
function blockCursor(doc: any, position: number): BlockCursor | null {
  const resolved = doc.resolve(position);
  for (let depth = resolved.depth; depth > 0; depth--) {
    const node = resolved.node(depth);
    if (node.type.name === "blockContainer" && node.attrs.id) {
      return { id: node.attrs.id, offset: position - resolved.start(depth) };
    }
  }
  return null;
}
function blockCursorPosition(doc: any, cursor: BlockCursor): number | null {
  let result: number | null = null;
  doc.descendants((node: any, position: number) => {
    if (node.type.name === "blockContainer" && node.attrs.id === cursor.id) {
      result = position + 1 + cursor.offset;
      return false;
    }
  });
  return result;
}

/** Preserve the native block cursor when Yjs resurrects a deleted text type. */
export function runDocumentHistory(editor: { prosemirrorView: any }, direction: "undo" | "redo") {
  const view = editor.prosemirrorView;
  const manager: UndoManager = yUndoPluginKey.getState(view.state).undoManager;
  const binding = ySyncPluginKey.getState(view.state).binding;
  const current = view.state.selection;
  const anchor = current.toJSON().type === "text" ? blockCursor(view.state.doc, current.anchor) : null;
  const head = current.toJSON().type === "text" ? blockCursor(view.state.doc, current.head) : null;
  const selection = { ...getRelativeSelection(binding, view.state), blockCursor: anchor && head ? { anchor, head } : null };
  const popped = manager[direction]();
  if (popped) {
    const destination = direction === "undo" ? manager.redoStack : manager.undoStack;
    destination.at(-1)?.meta.set(binding, selection);
    const saved = popped.meta.get(binding)?.blockCursor;
    if (saved) {
      const a = blockCursorPosition(view.state.doc, saved.anchor);
      const h = blockCursorPosition(view.state.doc, saved.head);
      if (a !== null && h !== null) view.dispatch(view.state.tr
        .setSelection(TextSelection.between(view.state.doc.resolve(a), view.state.doc.resolve(h)))
        .setMeta("addToHistory", false));
    }
  }
  view.focus();
}
`;
 text=text.slice(0,at)+helper;
 text='import { TextSelection } from "@tiptap/pm/state";\n'+text;
 await s.fs.writeFile(file,text);await s.record('20-native-block-cursor-correction.json',{previous,helper,owner:'Existing native stack item selection metadata; existing stable block IDs; existing selection serialization. No additional stack or storage.'});
 const build=await s.runChild('20-build',['npm','run','build','--','--outDir',s.dist],s.source);if(build.code!==0)throw Error('Native block-cursor build failed');
 const p=s.candidatePage;s.page=p;await p.goto(s.runtime.url);await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();await p.setViewportSize({width:1440,height:900});
 await p.getByRole('button',{name:'新增筆記',exact:true}).click();await p.getByRole('textbox',{name:'筆記標題',exact:true}).fill('山間放映｜雨備與交接 461');await p.getByRole('textbox',{name:'筆記標題',exact:true}).press('Tab');s.noteUrl=p.url();
 const runs=[];
 for(const mode of ['toolbar','keyboard']){
  const body=p.getByRole('textbox',{name:'筆記內容',exact:true});await body.click();await body.press('Control+a');await p.keyboard.insertText(s.intro);
  await p.getByRole('button',{name:'插入',exact:true}).click();await p.getByRole('menuitem',{name:'待辦清單',exact:true}).click();
  const read=()=>p.evaluate(()=>({blocks:[...document.querySelectorAll('.bn-block-content')].map(e=>({type:e.dataset.contentType,text:e.innerText})),selection:window.getSelection()?.anchorNode?.parentElement?.closest('.bn-block-content')?.dataset.contentType}));
  const inserted=await read();
  if(mode==='toolbar')await p.getByRole('button',{name:'復原',exact:true}).click();else await p.keyboard.press('Control+z');const undone=await read();
  if(mode==='toolbar')await p.getByRole('button',{name:'重做',exact:true}).click();else await p.keyboard.press('Control+Shift+z');const redone=await read();
  await p.keyboard.insertText('確認停車區照明，並把可借用的雨傘放到入口右側。');const written=await read();
  const passed=written.blocks[0].text===s.intro&&written.blocks[1]?.type==='checkListItem'&&written.blocks[1]?.text.includes('雨傘');
  runs.push({mode,inserted,undone,redone,written,passed});await s.record('20-native-history-replay.json',{build,runs});
  if(!passed)throw Error(mode+' native block-cursor replay failed');
 }
 await s.shot('20-native-history-replay',p);return{build,runs,noteUrl:s.noteUrl};
}