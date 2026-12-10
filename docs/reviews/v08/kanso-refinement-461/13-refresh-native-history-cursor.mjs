export default async function(s){
 const file=s.path.join(s.source,'src/components/BlockEditor.tsx');let code=await s.fs.readFile(file,'utf8');
 const anchor='  function insertWritingBlock(type: "paragraph" | "heading" | "checkListItem" | "bulletListItem") {';
 const helper=`  function rememberHistoryCursor() {
    const view = editor.prosemirrorView;
    // yUndoPlugin records oldState's relative selection on each transaction.
    // Refresh it at the actual command boundary after block insertion.
    view.dispatch(view.state.tr.setMeta("addToHistory", false));
  }
`;
 if(code.split(anchor).length!==2)throw Error('Insertion anchor mismatch');
 code=code.replace(anchor,helper+anchor);
 const undo='onClick={() => { editor.undo(); editor.focus(); }}',redo='onClick={() => { editor.redo(); editor.focus(); }}';
 if(code.split(undo).length!==2||code.split(redo).length!==2)throw Error('Native toolbar history anchors mismatch');
 code=code.replace(undo,'onClick={() => { rememberHistoryCursor(); editor.undo(); editor.focus(); }}').replace(redo,'onClick={() => { rememberHistoryCursor(); editor.redo(); editor.focus(); }}');
 const capture='<div className="block-context-surface" onKeyDownCapture={event => {';
 if(code.split(capture).length!==2)throw Error('Native keyboard owner mismatch');
 code=code.replace(capture,capture+'\n        if (!isComposingKey(event.nativeEvent) && (event.ctrlKey || event.metaKey) && !event.altKey && ["z", "y"].includes(event.key.toLowerCase())) rememberHistoryCursor();');
 await s.fs.writeFile(file,code);
 await s.record('13-native-history-correction.json',{file:'src/components/BlockEditor.tsx',helper,owner:'Existing yUndoPlugin selection state and native UndoManager; one non-history transaction before toolbar or native keyboard history commands.',firstAtomicAttempt:'11-native-caret-replay.json retained; atomic insertion alone did not repair redo caret.'});
 const build=await s.runChild('13-build',['npm','run','build','--','--outDir',s.dist],s.source);if(build.code!==0)throw Error('Native history build failed');
 const p=s.candidatePage;await p.goto(s.noteUrl);await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();await p.setViewportSize({width:1440,height:900});
 const body=p.getByRole('textbox',{name:'筆記內容',exact:true});await body.click();await body.press('Control+a');await p.keyboard.insertText(s.intro);
 await p.getByRole('button',{name:'插入',exact:true}).click();await p.getByRole('menuitem',{name:'待辦清單',exact:true}).click();
 const state=()=>p.evaluate(()=>({blocks:[...document.querySelectorAll('.bn-block-content')].map(e=>({type:e.dataset.contentType,text:e.innerText})),selection:{text:window.getSelection()?.anchorNode?.textContent,parent:window.getSelection()?.anchorNode?.parentElement?.closest('.bn-block-content')?.dataset.contentType}}));
 const inserted=await state();await p.getByRole('button',{name:'復原',exact:true}).click();const undone=await state();await p.getByRole('button',{name:'重做',exact:true}).click();const redone=await state();
 await p.keyboard.insertText('確認停車區照明，並把可借用的雨傘放到入口右側。');const written=await state();
 await s.record('13-native-caret-replay.json',{build,inserted,undone,redone,written});await s.shot('13-native-caret-replay',p);
 if(written.blocks[0].text!==s.intro||written.blocks[1].type!=='checkListItem'||!written.blocks[1].text.includes('雨傘'))throw Error('Redo caret still outside inserted block');
 return{build,inserted,undone,redone,written};
}