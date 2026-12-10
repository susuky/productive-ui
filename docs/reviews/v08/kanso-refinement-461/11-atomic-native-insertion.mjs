export default async function(s){
 const file=s.path.join(s.source,'src/components/BlockEditor.tsx');let code=await s.fs.readFile(file,'utf8');
 const before=`  function insertWritingBlock(type: "paragraph" | "heading" | "checkListItem" | "bulletListItem") {
    editor.focus();
    if (type === "heading") insertOrUpdateBlockForSlashMenu(editor, { type: "heading", props: { level: 2 } });
    else insertOrUpdateBlockForSlashMenu(editor, { type });
    editor.focus();
  }`;
 const after=`  function insertWritingBlock(type: "paragraph" | "heading" | "checkListItem" | "bulletListItem") {
    editor.focus();
    editor.transact(() => {
      const block = type === "heading"
        ? insertOrUpdateBlockForSlashMenu(editor, { type: "heading", props: { level: 2 } })
        : insertOrUpdateBlockForSlashMenu(editor, { type });
      editor.setTextCursorPosition(block, "end");
    });
    editor.focus();
  }`;
 if(code.split(before).length!==2)throw Error('Authored insertion helper mismatch');
 await s.fs.writeFile(file,code.replace(before,after));
 await s.record('11-insertion-transaction-correction.json',{before,after,reason:'Commit inserted native block and its new caret in the same editor transaction so redo restores a coherent insertion endpoint.'});
 const build=await s.runChild('11-build',['npm','run','build','--','--outDir',s.dist],s.source);
 if(build.code!==0)throw Error('Normal corrected build failed');
 const p=s.candidatePage;await p.keyboard.press('Escape');await p.goto(s.noteUrl);await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
 await p.setViewportSize({width:1440,height:900});
 const body=p.getByRole('textbox',{name:'筆記內容',exact:true});await body.click();await body.press('Control+a');await p.keyboard.insertText(s.intro);
 await p.getByRole('button',{name:'插入',exact:true}).click();
 await p.getByRole('menuitem',{name:'待辦清單',exact:true}).click();
 const state=()=>p.evaluate(()=>({blocks:[...document.querySelectorAll('.bn-block-content')].map(e=>({type:e.dataset.contentType,text:e.innerText})),selection:{text:window.getSelection()?.anchorNode?.textContent,parent:window.getSelection()?.anchorNode?.parentElement?.closest('.bn-block-content')?.dataset.contentType}}));
 const inserted=await state();
 await p.getByRole('button',{name:'復原',exact:true}).click();const undone=await state();
 await p.getByRole('button',{name:'重做',exact:true}).click();const redone=await state();
 await p.keyboard.insertText('確認停車區照明，並把可借用的雨傘放到入口右側。');
 const written=await state();
 await s.record('11-native-caret-replay.json',{inserted,undone,redone,written});
 await s.shot('11-native-caret-replay',p);
 return{build,inserted,undone,redone,written};
}