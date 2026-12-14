const {suite,screen,upstream,site,A}=require('./lib.cjs')
async function go(u){
 const {p,act,open,draft,key,snap,pick,shot,undo,redo,save}=u;
 await open(A,'plate');
 const runs=[
 ['rect_width','1.4375','ArrowDown','Enter'],
 ['rect_height','1.22px','downButton','Tab'],
 ['rect_width','1.615px','ArrowDown','blur'],
 ['rect_height','1.41','downButton','Enter'],
 ['rect_rx','999.75','ArrowUp','Enter'],
 ['rect_rx','1000','ArrowUp','Tab'],
 ['rect_rx','0','ArrowDown','Enter'],
 ['rect_width','0.25px','ArrowDown','Enter'],
 ['rect_height','0.38','downButton','Tab'],
 ['selected_x','0','ArrowDown','Enter']
 ];
 for(let [i,[id,v,k,f]] of runs.entries()){
 await pick('plate');let n=await snap('pre '+i,{id,v,k,f});await draft(id,v,'bulk');await snap('draft '+i);
 if(k.endsWith('Button'))await act('#'+id+' #'+k);else await key(k);await snap('step '+i);if(i<2)await shot('step'+i);
 if(f==='blur')await pick('fold');else await key(f);let m=await snap('finish '+i);
 if(m.hist[0]>n.hist[0]){await undo();await snap('undo '+i);await redo();await snap('redo '+i)}
 if(i===0||i===1||i===2||i===9)await save('edge'+i+'.svg');
 if(m.hist[0]===n.hist[0])await pick('fold')
 }
}
suite(async(b,s)=>{await screen(b,s,go,'candidate');await screen(b,s,go,'control',upstream)})
