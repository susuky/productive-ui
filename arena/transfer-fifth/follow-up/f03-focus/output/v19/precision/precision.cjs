const {add,run,close}=require('./base.cjs');
add('precision',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,S})=>{
 const rows=[
 ['rect_rx','rx','.185in','ArrowUp',113.76],
 ['rect_rx','rx','12.72px','upButton',108.72],
 ['rect_rx','rx','1.135in','ArrowDown',12.96],
 ['rect_width','width','24.15px','ArrowUp',120.15],
 ['rect_height','height','26.38px','upButton',122.38],
 ['selected_x','x','15.43px','ArrowUp',111.43],
 ['rect_rx','rx','0.003in','ArrowDown',.288],
 ['rect_rx','rx','.185in','downButton',17.76],
 ['rect_rx','rx','4.125%','ArrowUp',.04125*186+96],
 ['rect_rx','rx','2.765mm','ArrowUp',3.765*96/25.4,'mm'],
 ['rect_rx','rx','0.1275cm','downButton',(.1275-1)*96/2.54,'cm',true]
 ];
 const setup=async(unit='in')=>{await fresh(fixture,'tile');await target('tile',false,{x:6,y:6});await S('#main_button').evaluate(e=>e.shadowRoot.querySelector('elix-menu-button').closeFinished);if(!await S('#main_button').evaluate(e=>e.shadowRoot.querySelector('elix-menu-button').opened))await act('#main_button');await act('#tool_editor_prefs');await S('#se-edit-prefs #base_unit').selectOption(unit);await act('#se-edit-prefs #tool_prefs_save');await target('tag');await target('tile',false,{x:6,y:6});};
 for(let ix=0;ix<rows.length;ix++){
  const [id,attr,value,key,wanted,unit='in',bounded=false]=rows[ix];await setup(unit);const before=await stat();
  await field(id,value,null,ix%2?'type':'bulk');
  if(key.endsWith('Button'))await act('#'+id+' #'+key);else await K(key);await K('Tab');
  const actualWanted=bounded ? 0.1275*96/2.54 : wanted;
  const after=await stat('precision '+ix);check('exact field after step',close(Number(after.shape.tile.attr[attr]),actualWanted),after.shape.tile.attr[attr],actualWanted);
  same('one history transaction',after.hist[0],before.hist[0]+1);
  const undo=await hist();same('undo original geometry',undo.shape.tile.attr,before.shape.tile.attr);
  const redo=await hist(true);same('redo exact geometry',redo.shape.tile.attr,after.shape.tile.attr);
  const f=await save('precision-'+ix);const reopen=await fresh(f,'tile');check('native exact field',close(Number(reopen.shape.tile.attr[attr]),actualWanted),reopen.shape.tile.attr[attr],actualWanted);
  for(let dim=0;dim<2;dim++)check('native exact canvas '+dim,Math.abs(Number(reopen.doc[dim])-Number(before.doc[dim]))<1e-8,reopen.doc[dim],before.doc[dim]);
  t.expected??=[];t.expected.push({id,attr,value,key,unit,wanted:actualWanted,file:f});
 }
 for(const [id,value,key] of [['rect_height','-0.21px','Tab'],['rect_width','-0.001in','Enter'],['rect_rx','1000.002in','Enter']]){
  await setup();const before=await stat();await field(id,value,key);await K('Tab');const after=await stat('invalid '+id);same('invalid draft leaves geometry',after.shape.tile.attr,before.shape.tile.attr);same('invalid draft leaves history',after.hist,before.hist);const f=await save('invalid-'+id);const reopen=await fresh(f,'tile');for(const attr of ['x','y','width','height','rx','ry']){const a=reopen.shape.tile.attr[attr],z=before.shape.tile.attr[attr];check('invalid native retains '+attr,a==null&&z==null||close(Number(a),Number(z)),a,z)};
 }
 await shot('last');
});run();
