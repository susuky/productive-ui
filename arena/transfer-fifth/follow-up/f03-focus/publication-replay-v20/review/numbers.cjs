const {suite}=require('./support.cjs')
const units=['13.625','22.375px','8.25mm','1.23cm','0.51in','45.75pt','3.625pc','27.5%']
const radii=['6.375','8.625px','1.9mm','0.265cm','0.12in','5.25pt','0.8125pc','4.25%']
async function numeric(g,rad=false){
 const {snap,set,click,cycle,key,transfer,save,shot}=g
 await snap('original')
 for(const [i,t] of (rad?radii:units).entries()){
  await click('#mast')
  const end=['Enter','Tab','#barge'][i%3],method=['type','whole','paste'][i%3]
  await set(rad?'rect_rx':'rect_width',t,end,method)
  await cycle(t,true)
  if([2,6].includes(i))await shot('item'+i)
  const svg=await save('unit'+i,i%2===0)
  await transfer(svg,async n=>{await n.snap('reopen-'+t,true)})
 }
}
async function rx(g){await numeric(g,true)}
async function coord(g){
 const {snap,set,click,cycle,key,transfer,save,shot}=g
 const tests=[['selected_x','14.75%','Enter','paste'],['selected_y','21.25%','Tab','type'],['rect_height','11.25mm','#barge','whole'],['rect_width','0.578125px','Enter','paste'],['selected_x','-13.625','Tab','type'],['selected_y','0','Enter','whole']]
 for(const [id,v,end,m] of tests){
  await click('#mast');await set(id,v,end,m);await cycle(id+'-'+v,true)
 }
 const svg=await save('coordinates');await transfer(svg,async n=>{await n.snap('fresh-coordinates',true)})
}
async function spin(g){
 const {click,cycle,key,put,shot,save,transfer,snap}=g
 const tests=[['rect_width','13.625px','ArrowUp'],['rect_height','4.4mm','ArrowDown'],['rect_rx','5.375px','ArrowUp'],['rect_rx','0.35cm','downButton'],['selected_x','-3.625px','ArrowUp'],['selected_x','-2.625px','downButton'],['rect_width','9.125px','upButton'],['rect_height','2.35mm','downButton']]
 for(const [id,v,action] of tests){
  await click('#mast');await put('#'+id+' input',v)
  if(action.startsWith('Arrow'))await key(action);else await click('#'+id+' #'+action)
  await cycle(id+' '+v+' '+action,true)
 }
 await click('#mast');await put('#rect_width input','55.25mm');await key('Escape');await snap('escape-draft',true)
 const f=await save('spin');await transfer(f,async n=>{await n.snap('fresh-spin',true)})
}
async function bound(g){
 const {click,key,set,cycle,put,snap,save,shot,transfer}=g
 const tests=[['rect_width','0.375px','ArrowDown'],['rect_height','0.125mm','downButton'],['rect_rx','0.125px','downButton'],['rect_rx','0.2mm','ArrowDown'],['opacity','0','ArrowDown'],['opacity','100','upButton'],['angle','-180','downButton'],['angle','180','ArrowUp']]
 for(const [id,v,action] of tests){
  await click('#mast');await put('#'+id+' input',v)
  if(action.startsWith('Arrow'))await key(action);else await click('#'+id+' #'+action)
  await cycle(id+' '+v+' '+action,true)
 }
 await click('#mast');await set('rect_width','-3.25px','Enter');await snap('invalid-width',true)
 await click('#mast');await set('rect_height','-0.45mm','#barge','paste');await snap('invalid-height',true)
 const f=await save('bounds');await transfer(f,async n=>{await n.snap('fresh-bounds',true)})
}
async function basis(g){
 const {click,menu,loc,set,cycle,save,transfer,snap,key,shot}=g
 await menu('editor_prefs');await click('#base_unit');await key('Home');await key('ArrowDown');await key('Enter');await shot('pref');await click('#tool_prefs_save')
 await click('#mast');await snap('basis',true);await set('rect_rx','0.3675','Enter','type');await cycle('base-cm',true);await click('#mast');await set('rect_width','17.5mm','Tab','paste');await cycle('explicit-mm',true)
 await click('#mast');await set('rect_height','2.15','#barge','whole');await cycle('height',true)
 const f=await save('base');await transfer(f,async n=>{await n.snap('fresh-basis',true)})
}
suite({numeric,rx,coord,spin,bound,basis})

