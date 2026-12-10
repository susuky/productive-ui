export default async function(s){
 const changes=[];
 async function edit(file,oldText,newText){
  const dest=s.path.join(s.source,file),original=await s.fs.readFile(dest,'utf8');
  if(original.split(oldText).length!==2)throw Error('Expected one exact source match: '+file);
  await s.fs.writeFile(dest,original.replace(oldText,newText));changes.push({file,oldText,newText});
 }
 await edit('src/components/BlockEditor.tsx',
 '  const insertionMenu = useContextMenu<null>();',
 `  function insertWritingBlock(type: "paragraph" | "heading" | "checkListItem" | "bulletListItem") {
    editor.focus();
    if (type === "heading") insertOrUpdateBlockForSlashMenu(editor, { type: "heading", props: { level: 2 } });
    else insertOrUpdateBlockForSlashMenu(editor, { type });
    editor.focus();
  }
  const insertionMenu = useContextMenu<null>();`);
 await edit('src/components/BlockEditor.tsx',
 'insertionMenu.open(null,{x:bounds.left,y:bounds.bottom,trigger:event.currentTarget}); }}><Paperclip size={17}/><span>{uiText("插入")}</span></button>',
 'insertionMenu.open(null,{x:bounds.left,y:bounds.bottom,trigger:event.currentTarget}); }}><Plus size={17}/><span>{uiText("插入")}</span></button>');
 await edit('src/components/BlockEditor.tsx',
 '      {insertionMenu.target && <ContextMenu target={insertionMenu.target} label={uiText("插入")} onClose={insertionMenu.close} items={[\n        {id:"file"',
 '      {insertionMenu.target && <ContextMenu target={insertionMenu.target} label={uiText("插入")} onClose={insertionMenu.close} items={[\n        {id:"paragraph",label:uiText("內文"),icon:<Pilcrow size={17}/>,onSelect:()=>insertWritingBlock("paragraph")},\n        {id:"heading",label:uiText("標題"),icon:<Heading2 size={17}/>,onSelect:()=>insertWritingBlock("heading")},\n        {id:"checklist",label:uiText("待辦清單"),icon:<ListTodo size={17}/>,onSelect:()=>insertWritingBlock("checkListItem")},\n        {id:"bullet",label:uiText("項目清單"),icon:<List size={17}/>,onSelect:()=>insertWritingBlock("bulletListItem")},\n        {id:"file"');
 const blockAction='<button onContextMenu={event => { event.preventDefault(); openBlockMenu(null,{x:event.clientX,y:event.clientY,trigger:event.currentTarget}); }} type="button" title={uiText("區塊操作")} aria-label={uiText("區塊操作")} aria-haspopup="menu" aria-expanded={Boolean(blockMenu.target)} onMouseDown={e => e.preventDefault()} onClick={event => { const box = event.currentTarget.getBoundingClientRect(); openBlockMenu(null, { x: box.left, y: box.bottom, trigger: event.currentTarget }); }}><MoreHorizontal size={17}/></button>';
 await edit('src/components/BlockEditor.tsx',blockAction,blockAction.replace('<button ','<button className="format-block-action" '));
 await edit('src/components/BlockEditor.tsx','        <FormattingMore>',blockAction.replace('<button ','<button className="mobile-block-trigger" ')+'\n        <FormattingMore>');
 const appFile=s.path.join(s.source,'src/App.tsx'),app=await s.fs.readFile(appFile,'utf8');
 const moveStart=app.indexOf('                    <button type="button" onClick={event => {\n                      const trigger = event.currentTarget.closest("details")?.querySelector("summary");\n                      closeDocumentMenu();\n                      trigger?.focus({ preventScroll: true });\n                      setMoveNotes(');
 if(moveStart<0)throw Error('Move action not found');
 const moveEnd=app.indexOf('<Folder size={15} />{uiText("移至…")}</button>',moveStart)+'<Folder size={15} />{uiText("移至…")}</button>'.length;
 if(moveEnd<=moveStart)throw Error('Move action end not found');
 const move=app.slice(moveStart,moveEnd);
 const anchor='                    {compact && <div className="document-utility mobile-document-state">{renderCurrentSaveStatus()}<span className="record-property-controls"/></div>}';
 let updated=app.replace(move,'');
 if(updated.split(anchor).length!==2)throw Error('Document menu anchor not unique');
 updated=updated.replace(anchor,anchor+'\n'+move);
 await s.fs.writeFile(appFile,updated);changes.push({file:'src/App.tsx',operation:'Move existing native Move action to first document action',oldText:move});
 const css=`\n/* Narrow reading keeps the text measure. Native block actions share the focused toolbar. */
.mobile-block-trigger { display:none; }
@media(max-width:760px) {
 .note-primary .note-workspace.kind-document:not(.is-expense-ledger) .block-context-surface { padding-inline-start:0; }
 .note-primary .note-workspace.kind-document:not(.is-expense-ledger) .bn-side-menu { display:none; }
 .note-primary .note-workspace.kind-document:not(.is-expense-ledger) .block-formatting > .mobile-block-trigger { display:inline-flex; }
 .note-primary .note-workspace.kind-document:not(.is-expense-ledger) .block-formatting .format-block-action { display:none; }
}
@media(max-width:360px) {
 .note-primary .note-workspace.kind-document:not(.is-expense-ledger) .bn-editor :is(p,li) { line-height:1.65; }
 .note-primary .note-workspace.kind-document:not(.is-expense-ledger) .bn-editor .bn-block-content[data-content-type="heading"] { padding-block:.9em .2em; }
}
`;
 await s.fs.appendFile(s.path.join(s.source,'src/visual-direction-444.css'),css);changes.push({file:'src/visual-direction-444.css',append:css});
 await s.record('01-author-changes.json',{source:s.source,base:s.baselineSource,changes});
 const build=await s.runChild('01-build',['npm','run','build','--','--outDir',s.dist],s.source);
 if(build.code!==0)throw Error('Normal application build failed');
 s.runtime=await s.startApp('candidate',30262);const view=await s.newPage('candidate',s.runtime.url);s.candidatePage=view.page;s.candidateContext=view.context;
 return{build,source:s.source,dist:s.dist,candidate:s.runtime,changedFiles:['src/components/BlockEditor.tsx','src/App.tsx','src/visual-direction-444.css']};
}