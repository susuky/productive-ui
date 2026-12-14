const {suite}=require('./support.cjs')
async function coord(g){
 const {snap,set,click,cycle,key,transfer,save,shot}=g
 const tests=[['selected_x','14.75%','Enter','paste'],['selected_y','21.25%','Tab','type'],['rect_height','11.25mm','#barge','whole'],['selected_x','-4.625','Tab','type'],['selected_y','0','Enter','whole'],['selected_x','17.875','Enter','type'],['rect_width','0.578125px','Enter','paste']]
 for(const [id,v,end,m] of tests){
  await click('#mast');await set(id,v,end,m);await cycle(id+'-'+v,true)
 }
 const svg=await save('coordinates');await transfer(svg,async n=>{await n.snap('fresh-coordinates',true)})
}

async function basis(g){
 const {click,menu,loc,set,cycle,save,transfer,snap,key,shot}=g
 await click('#mast');await menu('editor_prefs');await click('#base_unit');await key('Home');await key('ArrowDown');await key('Enter');await shot('pref');await click('#tool_prefs_save')
 await click('#mast');await snap('basis',true);await set('rect_rx','0.3675','Enter','type');await cycle('base-cm',true);await click('#mast');await set('rect_width','17.5mm','Tab','paste');await cycle('explicit-mm',true)
 await click('#mast');await set('rect_height','2.15','#barge','whole');await cycle('height',true)
 const f=await save('base');await transfer(f,async n=>{await n.snap('fresh-basis',true)})
}

async function bound(g){
 const {click,put,cycle,save,hist,transfer,set,snap,key}=g
 const tests=[['rect_rx','0.125px','downButton'],['rect_rx','0.2mm','ArrowDown'],['opacity','0','ArrowDown'],['opacity','100','upButton'],['angle','-180','downButton'],['angle','180','ArrowUp'],['rect_width','0.375px','ArrowDown'],['rect_height','0.125mm','downButton']]
 for(const [i,[id,v,action]] of tests.entries()){
   await click('#mast');await put('#'+id+' input',v)
   if(action.startsWith('Arrow'))await key(action);else await click('#'+id+' #'+action)
   await cycle(id+' '+v+' '+action,true)
   const f=await save('limit'+i);await transfer(f,async n=>{await n.snap('fresh-'+id+'-'+v,true)})
   await hist();await snap('reset-'+i)
 }
}
async function negatives(g){
 const {click,save,transfer,set,snap,key,cycle}=g
 await click('#mast');await set('rect_width','-3.25px','Enter');await snap('invalid-width',true)
 await click('#mast');await set('rect_height','-0.45mm','#barge','paste');await snap('invalid-height',true)
 await click('#mast');await set('selected_x','-9.875','Enter');await cycle('negative-x',true)
 await click('#mast');await set('selected_y','0','Tab');await cycle('zero-y',true)
 await click('#mast');await set('rect_width','0','Enter');await cycle('zero-width',true)
 const f=await save('bounds');await transfer(f,async n=>{await n.snap('fresh-bounds',true)})
}
async function exact(g){
 const {click,key,put,save,transfer,snap,hist}=g
 await click('#mast');await put('#rect_width input','0.625px');await key('ArrowDown');await snap('first-bound',true);await key('ArrowUp');await snap('second-bound',true);await key('ArrowDown');await snap('third-bound',true);await key('Enter');await snap('enter',true)
 await hist();await snap('undo-1',true);await hist(true);await snap('redo-1',true)
 const f=await save('native');await transfer(f,async n=>{await n.snap('fresh-bound',true)})
}
async function oldnav(g){
 const {edit,key,keys,snap,shot,hist,save}=g
 await snap('old-layout',true);await edit('#south');await keys('Home','End','ArrowLeft','ArrowLeft','ArrowLeft');await snap('nav-x',true);await key('Escape')
 await edit('#drift tspan:nth-child(2)');await keys('Home','End','ArrowLeft','ArrowLeft');await snap('nav-dy',true);await key('Escape')
 await hist();await snap('nav-undo');await hist(true);await snap('nav-redo');await shot('nav');await save('oldlayout')
}
oldnav.initial='origin-origin-1440-unmodified.svg'
suite({coord,basis,bound,negatives,exact,oldnav})

