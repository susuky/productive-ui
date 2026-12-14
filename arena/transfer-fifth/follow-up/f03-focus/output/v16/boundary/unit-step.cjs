const {add,run,close,eq,fs}=require('./base.cjs');
add('unitStep',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,S})=>{
 const rows=[['rect_width','0.5px','ArrowDown',0.5],['rect_width','1.25px','ArrowDown',1.25],['rect_width','1.25px','ArrowUp',2.25],['rect_width','0.5px','ArrowUp',1.5],['rect_width','10.125mm','ArrowDown',10.125*96/25.4-1],['rect_height','0.03125in','ArrowDown',2],['selected_x','0','Enter',0],['selected_x','-4','Enter',-4],['selected_y','-2.75','Tab',-2.75]];
 for(let ix=0;ix<rows.length;ix++){
  const [id,value,key,wanted]=rows[ix];await fresh(fixture,'tile');await target('tile',false,{x:6,y:6});const before=await stat();
  await field(id,value,key);const after=await stat(id+' '+value+' '+key);const index={selected_x:0,selected_y:1,rect_width:2,rect_height:3}[id],read=st=>st.shape.tile.bbox[index];
  check('native step value',close(read(after),wanted),read(after),wanted);same('one history transaction',after.hist[0],before.hist[0]+1);
  const undone=await hist();same('undo original geometry',undone.shape.tile.bbox,before.shape.tile.bbox);const redone=await hist(true);same('redo geometry',redone.shape.tile.bbox,after.shape.tile.bbox);
  const file=await save('step-'+ix);const reopened=await fresh(file,'tile');check('reopened native value',close(read(reopened),wanted),read(reopened),wanted);
  t.expected??=[];t.expected.push({id,value,key,wanted,file});
 }
 await shot('last');
});run();
