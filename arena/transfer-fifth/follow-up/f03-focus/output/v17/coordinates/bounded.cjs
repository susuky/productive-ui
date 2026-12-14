const {add,run,close}=require('./base.cjs');
add('boundedDraft',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,S})=>{
 const rows=[
 ['rect_height','1.22px','downButton','Tab',1.22,'height'],
 ['rect_height','1.22px','downButton','blur',1.22,'height'],
 ['rect_height','1.22','downButton','Tab',1.22,'height'],
 ['rect_rx','1000','ArrowUp','Tab',1000,'rx'],
 ['rect_rx','1000','upButton','Tab',1000,'rx'],
 ['rect_rx','0','ArrowDown','Tab',0,'rx'],
 ['rect_width','1.4375','ArrowDown','Enter',1.4375,'width'],
 ['rect_width','1.615px','ArrowDown','blur',1.615,'width'],
 ['rect_height','1.41','downButton','Enter',1.41,'height'],
 ['rect_width','0.25px','ArrowDown','Enter',.25,'width'],
 ['rect_height','1.22px','ArrowDown','Tab',1.22,'height'],
 ['rect_height','1.22px','ArrowUp','Tab',2.22,'height']
 ];
 for(let ix=0;ix<rows.length;ix++){
  const [id,value,key,finish,wanted,attr]=rows[ix];await fresh(fixture,'tile');await target('tile',false,{x:6,y:6});
  if(attr==='rx')await field(id,'999.75','Enter');
  const before=await stat();await field(id,value,null,ix%2?'bulk':'type');
  if(key.endsWith('Button'))await act('#'+id+' #'+key);else await K(key);
  const immediate=await stat('step '+ix);check('immediate geometry',close(Number(immediate.shape.tile.attr[attr]),wanted),immediate.shape.tile.attr[attr],wanted);
  if(finish==='blur')await target("tag");else await K(finish);
  const after=await stat('finish '+ix);check('committed geometry',close(Number(after.shape.tile.attr[attr]),wanted),after.shape.tile.attr[attr],wanted);
  same('one transaction',after.hist[0],before.hist[0]+1);
  const undone=await hist();same('undo original',undone.shape.tile.attr[attr]??null,before.shape.tile.attr[attr]??null);
  const redone=await hist(true);same('redo draft',redone.shape.tile.attr[attr],after.shape.tile.attr[attr]);
  const file=await save('bounded-'+ix);const reopened=await fresh(file,'tile');check('fresh native document',close(Number(reopened.shape.tile.attr[attr] ?? (attr === 'rx' && !('ry' in reopened.shape.tile.attr) ? 0 : NaN)),wanted),reopened.shape.tile.attr[attr],wanted);
  t.expected??=[];t.expected.push({id,value,key,finish,wanted,attr,file});
 }
 await shot('last');
});run();
