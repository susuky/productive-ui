const {run}=require('./run.cjs')
const exportPal=async a=>{let d=a.p.waitForEvent('download');await a.ui('#palette-export');d=await d;let file='files/'+a.tag+'-palette.json';await d.saveAs(file);a.downloads.push({file,original:d.suggestedFilename(),mode:'export'});await a.settle();return file}
const importPal=async (a,file)=>{let chooser=a.p.waitForEvent('filechooser');await a.ui('#palette-import');await (await chooser).setFiles(file);await a.settle()}
const make=async a=>{await a.ui('#palette-new');await a.input('#palette-name','Tidal '+a.w);await a.input('[aria-label="Hex color 1"]','#41D7AA');await a.ui('#palette-add');await a.input('[aria-label="Hex color 2"]','#EB691C');await a.ui('#palette-add');await a.input('[aria-label="Hex color 3"]','#602CBD');await a.ui('#palette-save');await a.settle()}
const dock=async a=>{if(!(await a.p.locator('#palette-new').isVisible()))await a.ui('#palette-toggle')}
const close=async a=>{if(await a.p.locator('#palette-new').isVisible())await a.ui('#palette-toggle')}
const swatch=async(a,col)=>{await a.ui('#palette-swatches [data-color="'+col+'"]');await a.settle()}
module.exports={exportPal,importPal,make,dock,close,swatch}
if(require.main===module)run('pal',async a=>{
let s=async label=>{await a.settle();return a.state(label)}
await a.open();await a.pick('ice');await dock(a);await s('before');await make(a);await s('create');await swatch(a,'#EB691C');await s('paint1');await a.shot('fill')
await a.ui('#palette-edit');await a.input('#palette-name','Fjord '+a.w);await a.input('[aria-label="Hex color 2"]','#4281EA');await a.ui('[aria-label="Move color 2 up"]');await a.ui('[aria-label="Remove color 3"]');await a.ui('#palette-save');await s('rename-recolor-order-remove')
let j=await exportPal(a);await a.ui('#palette-edit');await a.ui('#palette-save');await s('unchanged')
await close(a);await a.pick('ice');await a.keys('ArrowRight');await s('move')
await dock(a);await swatch(a,'#4281EA');await s('paint2')
await importPal(a,j);await s('duplicate');await a.shot('duplicate')
await a.ui('#palette-edit');await a.ui('#palette-delete');await a.settle()
if(await a.p.locator('#palette-delete').isVisible())await a.ui('#palette-delete')
let st=await s('deleted')
for(let i=1;i<st.history[0];i++){await a.undo();await s('undo '+i)}
for(let i=1;i<st.history[0];i++){await a.redo();await s('redo '+i)}
await close(a);await a.save('cycle');await a.init(false);await dock(a);await s('persistence')
await a.init();await a.open();await a.pick('red');await dock(a);await importPal(a,j);await s('new-import');await swatch(a,'#4281EA');await s('text-painted');await a.shot('text')
await a.undo();await s('undo-text');await a.redo();await s('redo-text')
await close(a);let file=await a.save('reimport');await a.init();await a.open(file);await s('fresh');await a.pick('ice');await a.keys('ArrowDown');await s('continue');await a.save('continued','save')
})
