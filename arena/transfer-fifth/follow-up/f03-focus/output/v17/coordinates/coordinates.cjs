const {add,run,close,eq,fs}=require('./base.cjs');
add('coordinates',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,S})=>{
 const rows=[['selected_x','-1.035mm','ArrowUp',-1.035*96/25.4+1],['selected_y','-4.25','ArrowUp',-3.25],['selected_x','-3.15px','upButton',-2.15],['selected_x','-1.035mm','downButton',-1.035*96/25.4-1],['selected_y','0','ArrowDown',-1],['selected_x','-0.1px','ArrowUp',0.9],['rect_width','-4','Enter',null],['rect_width','-0.3cm','Enter',null],['rect_height','-1px','Tab',null],['rect_width','0.5px','ArrowDown',0.5],['rect_width','0','Enter',0],['rect_width','0.015cm','Enter',0.015*96/2.54]];
 for(let ix=0;ix<rows.length;ix++){
  const [id,value,key,expected]=rows[ix];await fresh(fixture,'tile');await target('tile',false,{x:6,y:6});const before=await stat();const index={selected_x:0,selected_y:1,rect_width:2,rect_height:3}[id],read=st=>st.shape.tile.bbox[index],wanted=expected===null?read(before):expected;
  await field(id,value,key.endsWith('Button')?null:key);if(key.endsWith('Button'))await act('#'+id+' #'+key);const after=await stat(id+' '+value+' '+key);
  check('value',close(read(after),wanted),read(after),wanted);
  if(expected===null)same('rejected negative size leaves history',after.hist,before.hist);else{same('single history action',after.hist[0],before.hist[0]+1);const undo=await hist();same('undo geometry',undo.shape.tile.bbox,before.shape.tile.bbox);const redo=await hist(true);same('redo geometry',redo.shape.tile.bbox,after.shape.tile.bbox)}
  const file=await save('coordinate-'+ix),again=await fresh(file,'stern');check('native reopen',close(read(again),wanted),read(again),wanted);t.expected??=[];t.expected.push({id,value,key,wanted,file});
 }
 await shot('end');
});run();
