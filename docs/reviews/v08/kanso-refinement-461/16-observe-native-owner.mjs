export default async function(s){
 s.historyState=()=>s.candidatePage.evaluate(()=>{
  const el=document.querySelector('.bn-editor'),ed=el?.editor,view=ed?.view||ed?.prosemirrorView;
  if(!view)return{editorKeys:Object.keys(ed||{})};
  return{selection:view.state.selection.toJSON(),states:view.state.plugins.filter(p=>/y-undo|y-sync/.test(p.key)).map(p=>{
   const value=p.getState(view.state);return{key:p.key,fields:Object.keys(value||{}),prevSel:value?.prevSel,undo:value?.undoManager?.undoStack.slice(-2).map(item=>({meta:[...item.meta.values()]})),redo:value?.undoManager?.redoStack.slice(-2).map(item=>({meta:[...item.meta.values()]}))};
  })};
 });
 const result=await s.historyState();await s.record('16-native-history-state.json',result);return result;
}