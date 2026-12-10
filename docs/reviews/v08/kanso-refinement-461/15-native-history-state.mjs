export default async function(s){
 const p=s.candidatePage;s.page=p;
 const result=await p.evaluate(()=>{
  const el=document.querySelector('.bn-editor'),desc=el?.pmViewDesc,view=desc?.view;
  if(!view)return{elementKeys:Object.keys(el||{}),descKeys:Object.keys(desc||{})};
  const states=view.state.plugins.filter(p=>/y-undo|y-sync/.test(p.key)).map(p=>{
   const value=p.getState(view.state);
   return{key:p.key,fields:Object.keys(value||{}),prevSel:value?.prevSel,undo:value?.undoManager?.undoStack.slice(-2).map(item=>({meta:[...item.meta.values()]})),redo:value?.undoManager?.redoStack.slice(-2).map(item=>({meta:[...item.meta.values()]}))};
  });
  return{selection:view.state.selection.toJSON(),states};
 });
 await s.record('15-native-history-state.json',result);return result;
}