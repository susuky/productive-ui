const {add,run,close,eq,fs}=require('./base.cjs');
add('bounds',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,S})=>{
 const rows=[['rect_width','0',null],['rect_width','-4',null],['rect_width','0.5px',null],['rect_width','-0.3cm',null],['rect_height','0',null],['angle','181',null],['angle','-181',null],['selected_x','0',0],['selected_x','-4',-4],['selected_y','-2.75',-2.75]];
 for(let ix=0;ix<rows.length;ix++){
  const [id,value,expected]=rows[ix];await fresh(fixture,'tile');await target('tile',false,{x:6,y:6});const before=await stat();
  const limits=await S('#'+id).evaluate(e=>({outerMin:e.getAttribute('min'),outerMax:e.getAttribute('max'),innerMin:e.$input.getAttribute('min'),innerMax:e.$input.getAttribute('max')}));
  await field(id,value);const after=await stat(id+' '+value);const index={selected_x:0,selected_y:1,rect_width:2,rect_height:3}[id];
  const read=st=>id==='angle'?Number(st.shape.tile.attr.transform?.match(/rotate\(([-.\d]+)/)?.[1]||0):st.shape.tile.bbox[index];
  const wanted=expected===null?read(before):expected;check(id+' '+value+' value',close(read(after),wanted),{value:read(after),limits},wanted);
  if(expected===null)same('rejected input leaves history',after.hist,before.hist);else{same('valid coordinate adds one change',after.hist[0],before.hist[0]+1);const undone=await hist();same('coordinate undo',read(undone),read(before));await hist(true)}
  const file=await save('field-'+ix);const reopened=await fresh(file,'stern');check('native reopened value',close(read(reopened),wanted),read(reopened),wanted);
  t.expected??=[];t.expected.push({id,value,wanted,file,limits});
 }
 await shot('last');
});
run();
