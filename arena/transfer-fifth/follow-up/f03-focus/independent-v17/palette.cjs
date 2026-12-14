const {run,path,site,fs}=require('./h.cjs')
const pal=e=>{
 const {p,k,click,pick,state,shot,loc,type}=e
 const panel=async(show=true)=>{if(await loc('#palette-dock').isVisible()!==show)await click('#palette-toggle')}
 const hex=(n,v)=>type('[aria-label="Hex color '+n+'"]',v)
 const paint=v=>click('button[data-color="'+v+'"]')
 const change=async(name,color,save=true)=>{await click('#palette-edit');if(name)await type('#palette-name',name);if(color)await hex(...color);if(save)await click('#palette-save')}
 const make=async(name,colors)=>{await panel();await click('#palette-new');await type('#palette-name',name);for(const [i,v] of colors.entries()){if(i)await click('#palette-add');await hex(i+1,v)}await click('#palette-save')}
 const exp=async(file)=>{const [dl]=await Promise.all([p.waitForEvent('download'),click('#palette-export')]);await dl.saveAs(file);return dl.suggestedFilename()}
 const imp=async(file)=>{await panel();const [ch]=await Promise.all([p.waitForEvent('filechooser'),click('#palette-import')]);await ch.setFiles(path.resolve(file));await e.settle()}
 return {panel,hex,paint,change,make,exp,imp}
}
module.exports={pal}
if(require.main===module) run('pal',async({fresh,log,w,dir})=>{
 const A=await fresh(),{c,p,k,click,pick,state,shot,cycle,save}=A
 const {panel,paint,make,change,exp,imp}=pal(A)
 const colors=['#216FA7','#C4866E','#E6C271'],blue='#216FA6',name='Tidal chart'
 await pick('quay');await panel();await state('start')
 await make('Flotsam',colors);await state('create')
 await panel(false);await panel();await change(name);await state('rename')
 await change(null,[2,blue]);await state('recolor')
 await change(null,null,false);await click('#palette-save');await state('unchanged')
 await shot('saved')
 for(const v of [colors[0],blue,colors[2]]){await paint(v);await state('paint '+v)}
 await panel(false);await pick('quay');await k.press('ArrowRight');await state('move')
 await panel();await change(null,null,false);await click('[aria-label="Move color 3 up"]');await click('#palette-save');await state('sort')
 await change(null,null,false);await click('[aria-label="Remove color 1"]');await click('#palette-save');await state('remove')
 await change(null,null,false);await click('#palette-delete');await state('delete requested')
 if(await p.locator('#palette-dialog').isVisible()){
  log('deleteButtons',await p.locator('#palette-dialog button:visible').allTextContents());await shot('confirm')
  if(await p.locator('#palette-delete').isVisible())await click('#palette-delete')
 }
 await state('delete')
 for(const direction of ['undo','redo']){
  for(let i=1;i<=7;i++){await click('#tool_'+direction);await state(direction+' '+i)}
 }
 await click('#tool_undo');await state('undo delete');await click('#tool_undo');await state('undo remove');await click('#tool_undo');await state('undo sort')
 const file=dir+'/colors.json';log('export1',await exp(file));await imp(file);await state('duplicate import');await shot('duplicate')
 await cycle('duplicate')
 await save('area');await p.reload();await A.ready();await panel();await state('reload');await p.close()
 const again=await fresh(null,'quay',site,c);await pal(again).panel();await again.state('restart');await again.close()
 const B=await fresh('bay.svg','beak'),b=pal(B);await B.pick('beak');await b.make(name,['#26A7B4','#80C72B']);await B.state('original B');await b.imp(file);await B.state('B received');await b.paint(blue);await B.state('B painted');await B.shot('B');await b.change(null,[3,'#D2C995']);await B.state('B edit')
 await B.p.locator('#palette-list').selectOption({label:name});await b.paint('#26A7B4');await B.state('B original paint');await b.change(null,[2,'#FC7546']);await B.state('B original edit')
 const bfile=await B.save('handover');await B.p.close();const againB=await fresh(null,'beak',site,B.c);await pal(againB).panel();await againB.state('B restart');await againB.p.locator('#palette-list').selectOption({index:2});await againB.state('B other');await againB.close()
 const C=await fresh(bfile,'beak'),cc=pal(C);await C.pick('beak');await cc.imp(file);await C.state('C import');await cc.paint(blue);await C.state('C paint');await C.cycle('C swatch');await C.save('edited')
})
