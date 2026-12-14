const {add,run,close,eq,fs}=require('./base.cjs')
const dims=['selected_x','selected_y','rect_width','rect_height']
const factor=[1,96/25.4,96/2.54,96,96/72,16,0]
const suffix=['px','mm','cm','in','pt','pc','%']
const vals=[[23.75,12.8,1.12,.39,19.5,1.625,23.5],[31.6,6.37,.85,.283,26.25,1.19,19.75],[43.2,7.18,.63,.325,23.125,2.37,21.25]]
for(let k=0;k<3;k++)add(['unitsType','unitsInsert','unitsPaste'][k],async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel})=>{
 let a=await fresh(fixture,'tile'),o=a.shape.tile.bbox,method=['type','insert','paste'][k],ids=['x','y','width','height']
 for(let j=0;j<7;j++){
 let ix=(k+j)%4,fieldId=dims[ix],s=vals[k][j]+suffix[j],key=['Enter','Tab',null][(j+k)%3],label=method+' '+ids[ix]+' '+s
 let expected=vals[k][j]*(factor[j]||([186,166,186,166][ix]/100))
 if(!(await sel()).includes('tile'))await target('tile',false,{x:6,y:6});let before=await stat();await field(fieldId,s,key,method);if(key===null)await target('stern')
 let updated=await stat(label)
 check(label+' CSS px',close(updated.shape.tile.bbox[ix],expected),updated.shape.tile.bbox[ix],expected)
 same(label+' one action',updated.hist[0],before.hist[0]+1)
 let reverted=await hist();same(label+' undo',reverted.shape.tile?.bbox,before.shape.tile.bbox);let redone=await hist(true);same(label+' redo',redone.shape.tile?.bbox,updated.shape.tile.bbox)
 t.expected??=[];t.expected.push({tag:'unit'+j,id:'tile',attr:ids[ix],expected:expected,token:s,method,key})
 let f=await save('unit'+j,j%2==0);if(j===6||j===3){let read=await fresh(f,'tile');check(label+' fresh dimensions',read.shape.tile.bbox.every((v,i)=>close(v,redone.shape.tile.bbox[i])),read.shape.tile.bbox,redone.shape.tile.bbox)}
 if(!updated.shape.tile||!redone.shape.tile)break
 }
 await target('tile',false,{x:6,y:6});let last=(await stat()).shape.tile;await K('ArrowDown');let updated=await stat('continued');check('continued move',close(updated.shape.tile.bbox[1],last.bbox[1]+1),updated.shape.tile.bbox,last.bbox);await shot('after')
})
add('identity',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,settle,S,focus})=>{
 let a=await fresh(fixture,'tile');await target('tile')
 await field('elem_id','stern','Enter');await settle()
 let dialog=await S('se-elix-alert-dialog[opened]').count();if(dialog){await shot('duplicate');await K('Enter');await settle()}
 let dup=await stat('duplicate');same('duplicate retained original',dup.shape.tile?.attr.id,'tile');same('no duplicate command',dup.hist,a.hist)
 for(const [id,fieldName,value,key,prior] of [['tile','elem_id','glint97','Tab','tile'],['glint97','elem_class','kelp sun','Enter',undefined],['glint97','selected_x','112','Tab','17'],['glint97','selected_y','105','Enter','14']]){
 await target(id);let pre=await stat();await field(fieldName,value,key);let post=await stat(fieldName)
 let read=st=>fieldName==='elem_id'?st.shape.glint97?.attr.id||st.shape.tile?.attr.id:st.shape.glint97?.attr[({elem_class:'class',selected_x:'x',selected_y:'y'})[fieldName]]
 same(fieldName+' submitted',read(post),value);same(fieldName+' count',post.hist[0],pre.hist[0]+1)
 await target('stern');await K('ArrowRight');let moved=await stat('next selected and moved');same(fieldName+' keyboard new shape',moved.shape.stern.bbox[0],23);same(fieldName+' original',read(moved),value)
 await hist();let before=await hist();same(fieldName+' undo',read(before),prior);let redone=await hist(true);same(fieldName+' redo',read(redone),value)
 }
 let file=await save('identity');let read=await fresh(file,'glint97');same('persist class',read.shape.glint97.attr.class,'kelp sun');await target('stern');await field('selected_y','101',null);await target('buoy');await K('ArrowDown');let out=await stat('blur then move');same('blur committed',out.shape.stern.attr.y,'101');same('focus on canvas',out.shape.buoy.attr.cy,'30');await shot('changed-other')
})
add('spin',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,settle,S,focus})=>{
 await fresh(fixture,'tile')
 for(let [id,val,key,expected,desc] of [['selected_x','18.75','ArrowUp',19.75,'fraction up'],['selected_y','25.625','downButton',24.625,'fraction down'],['rect_width','9.45mm','ArrowDown',9.45*96/25.4-1,'mm down'],['rect_height','1.375pc','upButton',1.375*16+1,'pc up'],['rect_width','1','ArrowDown',1,'min'],['angle','180','ArrowUp',180,'max']]){
 await target('tile');let before=await stat();await field(id,val,null)
 if(key.endsWith('Button'))await act('#'+id+' #'+key);else await K(key)
 let draft=await get(id);await K('Enter');await settle();let post=await stat(desc+' '+draft),v=o=>id==='angle'?Number(o.shape.tile?.attr.transform?.match(/rotate\(([-.\d]+)/)?.[1]||0):o.shape.tile?.bbox[dims.indexOf(id)]
 check(desc+' value',close(v(post),expected),[v(post),draft],expected)
 if(post.hist[0]>before.hist[0]){let u=await hist();same(desc+' undo',v(u),v(before));let r=await hist(true);same(desc+' redo',v(r),v(post))}
 }
 await target('tile');let original=await stat();await field('selected_x','17.35pt','Escape');let cancel=await stat('draft escaped');same('escape keeps x',cancel.shape.tile.attr.x,original.shape.tile.attr.x);same('escape history',cancel.hist,original.hist)
 await shot('limits');await save('spinners')
})
add('toolbar',async({same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,settle,S,focus,m,log,w,drag})=>{
 await fresh(fixture,'tile');await target('tile');await K('ArrowDown','ArrowRight');let o=await stat('moves')
 if(m){let rect=await S('#tool_undo').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;let before=await S('#tools_top').evaluate(e=>e.scrollLeft);await drag(x,y,7,y);let after=await stat('swipe');same('swipe leaves history',after.hist,o.hist);log('scrollLeft',before,await S('#tools_top').evaluate(e=>e.scrollLeft))}
 let chain=[]
 for(let i=0;i<110;i++){await K('Tab');let id=await focus();chain.push(id);if(id==='tool_undo')break}
 log('focus traversal',chain);same('Tab reaches undo',await focus(),'tool_undo');await shot('tab')
 for(let [id,key,pos] of [['tool_undo','Enter',[17,15]],['tool_undo','Space',[17,14]],['tool_redo','Space',[17,15]],['tool_redo','Enter',[18,15]]]){
 if(id!==await focus())await K('Tab')
 await K(key);await settle();let r=await stat('keyboard '+key);same('retain '+id+' '+key,r.f,id);same('effect '+id+' '+key,r.shape.tile?.bbox.slice(0,2),pos)
 }
 await K('Escape');let out=await stat('escape');check('exit toolbar',!out.f.startsWith('tool_'),out.f);await target('tile');await K('ArrowRight');same('move after escape',(await stat('post')).shape.tile.bbox[0],19)
 let u=await hist(),r=await hist(true);check('pointer undo returns',!u.f.startsWith('tool_'),u.f);check('pointer redo returns',!r.f.startsWith('tool_'),r.f)
 await target('tile');await K('ArrowRight');same('move after pointer',(await stat('pointer')).shape.tile.bbox[0],20)
})
run()
