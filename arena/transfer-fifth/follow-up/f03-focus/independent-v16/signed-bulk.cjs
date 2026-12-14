const {suite,screen,A,site,upstream}=require('./lib.cjs')
const cases=[
['selected_x','-1.035mm','ArrowUp'],['selected_x','-1.035mm','Enter'],['selected_y','-4.25','ArrowUp'],['selected_x','0.5mm','ArrowDown'],['selected_x','-3.15px','upButton'],['selected_x','-1.035mm','downButton'],['rect_width','1.19cm','ArrowUp'],['rect_width','0.35px','ArrowDown'],['rect_height','0.65','Enter']];
async function task(u){
 await u.open(A,'plate');await u.pick('plate');await u.snap('original');
 for(const [i,[id,value,k]] of cases.entries()){
 if(!(await u.p.locator('#'+id+' input').isVisible()))await u.pick('plate');
 await u.draft(id,value,'bulk');await u.snap('draft'+i,{id,value,k});if(k.endsWith('Button'))await u.act('#'+id+' #'+k);else await u.key(k);await u.snap('post'+i);if(i===0||i===5)await u.shot('step'+i);
 if(i===0){await u.undo();await u.snap('undo');await u.redo();await u.snap('redo');await u.save('signed.svg');}
 }
 await u.save('final.svg')
}
suite(async(b,s)=>{await screen(b,s,task,'signed');await screen(b,s,task,'upstream',upstream)})
