export default async function(s){
 const lib=s.path.join(s.source,'src/lib/documentUndo.ts');let undo=await s.fs.readFile(lib,'utf8');
 undo=undo.replace('import { ySyncPluginKey, yUndoPluginKey } from "y-prosemirror";','import { getRelativeSelection, ySyncPluginKey, yUndoPluginKey } from "y-prosemirror";');
 const helper=`
/** Keep the native relative cursor before UndoManager changes its mapped block. */
export function runDocumentHistory(editor: { prosemirrorView: any }, direction: "undo" | "redo") {
  const view = editor.prosemirrorView;
  const manager: UndoManager = yUndoPluginKey.getState(view.state).undoManager;
  const binding = ySyncPluginKey.getState(view.state).binding;
  const selection = getRelativeSelection(binding, view.state);
  if (manager[direction]()) {
    const destination = direction === "undo" ? manager.redoStack : manager.undoStack;
    destination.at(-1)?.meta.set(binding, selection);
  }
  view.focus();
}
`;
 await s.fs.writeFile(lib,undo+helper);
 const file=s.path.join(s.source,'src/components/BlockEditor.tsx');let code=await s.fs.readFile(file,'utf8');
 code=code.replace('import { retainDocumentUndo } from "../lib/documentUndo";','import { retainDocumentUndo, runDocumentHistory } from "../lib/documentUndo";');
 const remove=`  function rememberHistoryCursor() {
    const view = editor.prosemirrorView;
    // yUndoPlugin records oldState's relative selection on each transaction.
    // Refresh it at the actual command boundary after block insertion.
    view.dispatch(view.state.tr.setMeta("addToHistory", false));
  }
`;
 if(code.split(remove).length!==2)throw Error('Previous cursor-primer helper mismatch');
 code=code.replace(remove,'');
 code=code.replace('onClick={() => { rememberHistoryCursor(); editor.undo(); editor.focus(); }}','onClick={() => runDocumentHistory(editor, "undo")}').replace('onClick={() => { rememberHistoryCursor(); editor.redo(); editor.focus(); }}','onClick={() => runDocumentHistory(editor, "redo")}');
 const key='        if (!isComposingKey(event.nativeEvent) && (event.ctrlKey || event.metaKey) && !event.altKey && ["z", "y"].includes(event.key.toLowerCase())) rememberHistoryCursor();';
 if(code.split(key).length!==2)throw Error('Previous native keyboard primer mismatch');
 code=code.replace(key,`        if (!isComposingKey(event.nativeEvent) && (event.ctrlKey || event.metaKey) && !event.altKey && (event.key.toLowerCase() === "z" || (event.key.toLowerCase() === "y" && !event.shiftKey))) {
          event.preventDefault();
          event.stopPropagation();
          runDocumentHistory(editor, event.shiftKey || event.key.toLowerCase() === "y" ? "redo" : "undo");
          return;
        }`);
 await s.fs.writeFile(file,code);
 await s.record('18-native-selection-owner-correction.json',{helper,sourceContract:'12-native-undo-selection-source.json',observedFailure:'17-native-keyboard-history.json',reason:'Native stack-item-added reads prevSel after the removed block has left the mapping; its redo selection becomes document-end. Capture the existing native relative selection before UndoManager mutates that mapping, and attach it to the generated opposite stack item. The same native UndoManager and persisted metadata remain owners.'});
 const build=await s.runChild('18-build',['npm','run','build','--','--outDir',s.dist],s.source);if(build.code!==0)throw Error('Native metadata correction build failed');
 const p=s.candidatePage;await p.goto(s.noteUrl);await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();await p.setViewportSize({width:1440,height:900});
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
  runs.push({mode,inserted,undone,redone,written,passed});await s.record('18-native-history-replay.json',{build,runs});
  if(!passed)throw Error(mode+' native caret replay still failed');
 }
 await s.shot('18-native-history-replay',p);return{build,runs};
}