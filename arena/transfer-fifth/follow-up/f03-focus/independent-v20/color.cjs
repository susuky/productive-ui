const {suite}=require('./support.cjs')
async function ready(g){
 const {click,put,shot,snap,type,loc}=g
 await click('#palette-toggle');await click('#palette-new');await type('Sage 87')
 await put('[aria-label="Hex color 1"]','#DF3964')
 await click('#palette-add');await put('[aria-label="Hex color 2"]','#38A06F')
 await click('#palette-add');await put('[aria-label="Hex color 3"]','#63629F')
 await shot('draft');await click('#palette-save');await snap('created');await shot('created')
}
const swatch=i=>'#palette-swatches button:nth-child('+i+')'
const exp=async(g)=>g.download(()=>g.click('#palette-export'),g.label+'-sage.json')
const imp=async(g,f)=>g.pick(()=>g.click('#palette-import'),f)
const shift=async(g,s)=>{await g.p.keyboard.down('Shift');await g.click(s);await g.p.keyboard.up('Shift')}
async function fill(g){
 const {click,save,shot,snap,hist,cycle,transfer,key,loc}=g
 await ready(g);const json=await exp(g)
 await click('#south');await snap('selected-line');await click(swatch(1));await cycle('solo',true);await shot('solo')
 await click('#palette-multi');await snap('multi');await click('#sail');await snap('group-added');await click('#kite');await snap('path-added');await click('#moon');await snap('group-removed');await click('#north');await snap('text-removed');await click('#kite');await snap('path-removed')
 await click('#sail');await click('#kite');await click('#south');await snap('all-selected');await click(swatch(2));await cycle('all',true);await shot('all')
 await click('#north');await click('#moon');await snap('excluded');await click(swatch(3));await cycle('path-only',true);await shot('path-only')
 const f=await save('colored');await transfer(f,async n=>{
  await n.snap('fresh-colored',true);await n.click('#palette-toggle');await imp(n,json);await n.snap('imported');await n.shot('imported');await n.click('#south');await n.click(swatch(1));await n.cycle('refill',true)
  const f2=await n.save('refill');await n.transfer(f2,async z=>{await z.snap('fresh-refill',true);await z.click('#mast');await z.key('ArrowRight');await z.snap('fresh-move');await z.save('continued',false)})
 })
}
async function shiftfill(g){
 const {click,cycle,snap,shot,save}=g
 await ready(g);await click('#sail');await shift(g,'#kite');await shift(g,'#south');await snap('shift-three');await shot('three')
 await shift(g,'#moon');await snap('shift-no-group');await shift(g,'#north');await snap('shift-path');await shift(g,'#sail');await snap('shift-group-path');await shift(g,'#kite');await snap('shift-group')
 await shift(g,'#south');await snap('shift-group-text');await click(swatch(2));await cycle('shift-fill',true);await shot('shift-fill');await save('shift-fill')
}
async function swap(g){
 const {click,key,snap,shot,put,hist,save,transfer,p,loc}=g
 await ready(g)
 await click('#mast');await key('ArrowRight');await snap('move')
 await click('#palette-edit');await put('#palette-name','Spring 6');await click('#palette-save');await snap('name')
 await click(swatch(2));await snap('fill')
 await click('#palette-edit');await put('[aria-label="Hex color 2"]','#EB6523');await click('#palette-save');await snap('recolor')
 await click('#palette-edit');await click('[aria-label="Move color 2 up"]');await click('#palette-save');await snap('reorder')
 await click('#palette-edit');await click('[aria-label="Remove color 3"]');await click('#palette-save');await snap('remove')
 const f=await exp(g)
 await click('#palette-edit');await click('#palette-save');await snap('nochange')
 await imp(g,f);await snap('duplicate');await shot('duplicate')
 await click('#palette-edit');await click('#palette-delete');await snap('delete-request');await shot('delete-request')
 if(await loc('#palette-delete').isVisible())await click('#palette-delete')
 await snap('deleted');await shot('deleted')
 for(let i=1;i<=9;i++){await hist();await snap('undo-'+i)}
 for(let i=1;i<=9;i++){await hist(true);await snap('redo-'+i)}
 const svg=await save('mixed');await p.reload();await p.waitForLoadState('networkidle');if(await loc('#storage_ok').isVisible())await click('#storage_ok')
 if(!await loc('#palette-dock').isVisible())await click('#palette-toggle')
 await snap('reload');await shot('reload');await transfer(svg,async n=>{await n.snap('fresh-mixed');await n.click('#palette-toggle');await imp(n,f);await n.snap('single-import');await n.click('#barge');await n.click(swatch(1));await n.snap('new-fill');await n.save('mixed-continued')})
}
suite({fill,shiftfill,swap})

