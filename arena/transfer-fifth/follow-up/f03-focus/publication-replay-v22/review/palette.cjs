const pal=async key=>{await act('#palette-'+key);await calm()}
const dock=async()=>{if(await q('#palette-toggle').getAttribute('aria-expanded')!=='true')await pal('toggle')}
const col=(i,v)=>edit('[aria-label="Hex color '+i+'"]',v)
const sw=async code=>{await act('[data-color="'+code+'"]');await calm()}
const A='#236A9E',B='#D32675',C='#5B864C',D='#664EB2'
async function create(){
 await dock();await pal('new');await edit('#palette-name','Estuary');await col(1,A);await pal('add');await col(2,B);await pal('add');await col(3,C);await pal('save')
}
async function change(fn){await pal('edit');await fn();await pal('save')}
suite(async()=>{
 await check('weave',async()=>{
 await boot(W);await open();await shape('barge');await snap('base')
 await create();await snap('new',true);await sw(B);await snap('dye')
 await pal('toggle');await shape('barge');await key('ArrowRight');await snap('nudge')
 await dock();await change(()=>edit('#palette-name','Delta 19'));await snap('rename')
 await change(()=>col(1,D));await snap('hue')
 await change(()=>act('[aria-label="Move color 3 up"]'));await snap('order')
 await change(()=>act('[aria-label="Remove color 3"]'));await snap('remove')
 await change(async()=>{});await snap('untouched')
 let file=await download('#palette-export','Delta19.json')
 await choose('#palette-import',file);await snap('sameImport',true)
 await pal('edit');await pal('delete');await snap('deletion',true);if(await q('#palette-dialog').isVisible())await pal('delete');await snap('deleted')
 let h=(await snap('beforeUndo')).history[0]-1
 for(let i=1;i<=h;i++){await undo();await snap('undo'+i)}
 for(let i=1;i<=h;i++){await redo();await snap('redo'+i)}
 await save('woven');await p.close();await page();await dock();await snap('persisted',true)
 })
 await check('select',async()=>{
 await boot(W);await open();await shape('swell');await dock();await choose('#palette-import','palette-'+W+'/Delta19.json');await snap('import')
 await sw(C);await snap('single',true);await undo();await snap('unsingle');await redo();await snap('resingle');await undo();await snap('restored')
 await pal('multi')
 for(let id of ['hull','stern','mast','low','stern','hull','swell']){await shape(id);await snap('multi-'+id)}
 await sw(D);await snap('multiPaint',true);await undo();await snap('multiUndo');await redo();await snap('multiRedo');await save('multi')
 await pal('toggle');await shape('barge')
 for(let id of ['hull','low','stern','mast','swell','stern','mast','low']){await shape(id,{modifiers:['Shift']});await snap('shift-'+id)}
 await dock();await sw(C);await snap('shiftPaint',true);await undo();await snap('shiftUndo');await redo();await snap('shiftRedo');let file=await save('shift')
 await reopen(file);await snap('fresh',true);await shape('barge');await key('ArrowDown');await snap('continued');await save('revised','save')
 })
})
