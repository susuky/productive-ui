const {add,run,close}=require('./base.cjs');
add('radius',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,S})=>{
 const mm=96/25.4;
 const rows=[
 ['3.375px','Enter',3.375],['2.31mm','Enter',2.31*mm],['0.145cm','Tab',.145*96/2.54],
 ['0.0575in','Enter',.0575*96],['4.125pt','Tab',4.125*96/72],['0.34pc','blur',.34*16],
 ['4.125%','Enter',.04125*186],['999.67px','upButton',999.67],['999.51px','ArrowUp',999.51],
 ['0.32px','ArrowDown',.32],['0.42px','downButton',.42],['2.65mm','ArrowUp',2.65*mm+1],
 ['0.875cm','downButton',.875*96/2.54-1],['12.375','ArrowUp',13.375],
 ['2.7','Enter',2.7*mm,'mm'],['2.65mm','ArrowUp',3.65*mm,'mm'],['3.5px','Enter',3.5,'mm'],
 ['0.245cm','downButton',1.45*mm,'mm'],['4.125%','Tab',.04125*186,'mm']
 ];
 const radius=st=>Number(st.shape.tile.attr.rx??(!('ry'in st.shape.tile.attr)?0:NaN));
 for(let ix=0;ix<rows.length;ix++){
  const [value,key,wanted,unit='px']=rows[ix];await fresh(fixture,'tile');
  if(unit!=='px'){if(!await S('#tool_editor_prefs').isVisible())await act('#main_button');await act('#tool_editor_prefs');await S('#se-edit-prefs #base_unit').selectOption(unit);await act('#se-edit-prefs #tool_prefs_save');await target('tag');}
  await target('tile',false,{x:6,y:6});const before=await stat();
  await field('rect_rx',value,null,ix%3===0?'paste':ix%3===1?'bulk':'type');
  if(key==='blur')await target('tag');else if(key.endsWith('Button')){await act('#rect_rx #'+key);await K('Tab')}else{await K(key);if(key.startsWith('Arrow'))await K('Tab')}
  const after=await stat('radius '+ix);check('rx value',close(radius(after),wanted),radius(after),wanted);check('ry value',close(Number(after.shape.tile.attr.ry),wanted),after.shape.tile.attr.ry,wanted);
  same('one history transaction',after.hist[0],before.hist[0]+1);
  const undone=await hist();same('undo rx',undone.shape.tile.attr.rx??null,before.shape.tile.attr.rx??null);same('undo ry',undone.shape.tile.attr.ry??null,before.shape.tile.attr.ry??null);
  const redone=await hist(true);same('redo rx',redone.shape.tile.attr.rx,after.shape.tile.attr.rx);same('redo ry',redone.shape.tile.attr.ry,after.shape.tile.attr.ry);
  const file=await save('radius-'+ix);const reopened=await fresh(file,'tile');check('native reopened rx',close(radius(reopened),wanted),radius(reopened),wanted);check('native reopened ry',close(Number(reopened.shape.tile.attr.ry),wanted),reopened.shape.tile.attr.ry,wanted);
  t.expected??=[];t.expected.push({value,key,wanted,unit,file});
 }
 for(const [value,key] of [['-0.35mm','Enter'],['2.125mm','Escape']]){
  await fresh(fixture,'tile');await target('tile',false,{x:6,y:6});const before=await stat();await field('rect_rx',value,key);await K('Tab');const after=await stat('rejected or cancelled');same('uncommitted radius remains',after.shape.tile.attr,before.shape.tile.attr);same('no history for rejected or cancelled',after.hist,before.hist)
 }
 await shot('last');
});run();
