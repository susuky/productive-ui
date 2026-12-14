const {add,run,close,eq,fs}=require('./base.cjs')
const ink='#9470D1',fern='#237E52',mist='#B6DEE7',ruby='#AB305B',sky='#137AD9',title='Violet Tide',title2='Fog & Fern'
const hex=i=>'[aria-label="Hex color '+i+'"]',pick=s=>'#palette-swatches [data-color="'+s+'"]'
function tools(ctx){
 const {t,act,S,p,stat,settle,log,K,type,dir,same,check,shot}=ctx
 const fill=async(s,v)=>{await act(s);await K('Control+a');await type(v)}
 const create=async()=>{await act('#palette-new');await fill('#palette-name',title);for(const [i,c] of [ink,fern,mist].entries()){if(i)await act('#palette-add');await fill(hex(i+1),c)}await shot('new');await act('#palette-save');await settle()}
 const edit=async fn=>{await act('#palette-edit');await fn();await act('#palette-save');await settle()}
 const load=async file=>{let [ch]=await Promise.all([p().waitForEvent('filechooser'),act('#palette-import')]);log('choose JSON',file);await ch.setFiles(file);await settle()}
 const exportPal=async name=>{let [dl]=await Promise.all([p().waitForEvent('download'),act('#palette-export')]);let f=dir+'/'+name+'.json';await dl.saveAs(f);t.downloads.push({file:f,name:dl.suggestedFilename(),action:'export JSON'});return f}
 return {fill,create,edit,load,exportPal}
}
add('order',async ctx=>{
 const {t,act,S,p,stat,settle,log,K,type,dir,same,check,shot,fixture,fresh,target,save,hist,sel}=ctx
 let {fill,create,edit,load,exportPal}=tools(ctx)
 await fresh(fixture,'tile');await target('tile');await act('#palette-toggle')
 const compressed=o=>({palette:o.pal,filename:o.title,dimensions:o.doc,fill:o.shape.tile?.fill,fill2:o.shape.stern?.fill,pos:o.shape.stern?.bbox})
 let expected=[]
 const capture=async l=>{await settle();let s=await stat(l);expected.push(compressed(s));return s}
 let start=await capture('start')
 await create();let c=await capture('create');same('create palette',c.pal,[title,['Standard',title],[ink,fern,mist]])
 let file0=await exportPal('original');same('JSON original',JSON.parse(fs.readFileSync(file0)),{name:title,colors:[ink,fern,mist]})
 await act(pick(ink));let f=await capture('fill tile');same('apply first color',f.shape.tile.fill,'rgb(148, 112, 209)')
 await edit(()=>fill('#palette-name',title2));same('rename',(await capture('rename')).pal[0],title2)
 await target('stern');await K('ArrowRight');same('move',(await capture('move stern')).shape.stern.bbox[0],23)
 await edit(()=>fill(hex(2),ruby));same('replace color',(await capture('change color')).pal[2],[ink,ruby,mist])
 await edit(()=>act('[aria-label="Move color 3 up"]'));same('reorder',(await capture('sort')).pal[2],[ink,mist,ruby])
 await target('stern');await act(pick(ruby));same('fill stern',(await capture('fill stern')).shape.stern.fill,'rgb(171, 48, 91)')
 await edit(()=>act('[aria-label="Remove color 2"]'));same('remove color',(await capture('remove color')).pal[2],[ink,ruby]);await shot('sorted')
 let before=await stat('before noop');await edit(async()=>{});let after=await stat('noop');same('save unchanged content',compressed(after),compressed(before));same('save unchanged depth',after.hist,before.hist)
 let file=await exportPal('edited');same('JSON edited',JSON.parse(fs.readFileSync(file)),{name:title2,colors:[ink,ruby]})
 await load(file0);let imported=await capture('import');same('import',imported.pal, [title,['Standard',title2,title],[ink,fern,mist]])
 await act('#palette-edit');await act('#palette-delete');await act('#palette-delete');let removed=await capture('delete');same('delete',removed.pal[1],['Standard',title2])
 await target('stern');await K('ArrowDown');same('final move',(await capture('move down')).shape.stern.bbox[1],115)
 await save('beforeUndo',false)
 for(let i=expected.length-2;i>=0;i--){let u=await hist();same('undo to '+i,compressed(u),expected[i])}
 await shot('undone');await save('undone')
 for(let i=1;i<expected.length;i++){let r=await hist(true);same('redo to '+i,compressed(r),expected[i])}
 await shot('redone');await save('redone')
 same('download titles',t.downloads.filter(x=>x.file.endsWith('.svg')).map(x=>x.name),[fixture,fixture,fixture])
 await fresh(null,null,true);await act('#palette-toggle');let retained=await stat('same storage');check('same storage retains',retained.pal[1].includes(title2),retained.pal[1])
 await load(file);let dup=await stat('duplicate import');same('duplicate distinct name',dup.pal[0],title2+' (2)');same('duplicate colors',dup.pal[2],[ink,ruby]);await shot('duplicate')
 await fresh(fixture,'tile');await target('tile');await act('#palette-toggle');same('new storage',(await stat()).pal[1],['Standard']);await load(file);same('fresh import',(await stat('new import')).pal[2],[ink,ruby]);await act(pick(ruby));let newly=await stat('fresh recolor');same('fresh apply',newly.shape.tile.fill,'rgb(171, 48, 91)');let svg=await save('freshApplied')
 let opened=await ctx.fresh(svg,'tile');same('SVG reopens',opened.shape.tile.fill,'rgb(171, 48, 91)');await target('tile');await K('ArrowRight');same('continued',(await stat('continued')).shape.tile.bbox[0],18);await save('continued',false)
})
for(let shift of [false,true])add(shift?'shift':'multi',async ctx=>{
 const {t,act,S,p,stat,settle,log,K,type,dir,same,check,shot,fixture,fresh,target,save,hist,sel}=ctx
 let {fill,create,edit,load,exportPal}=tools(ctx)
 let first=await fresh(fixture,'tile');await target('tile');await act('#palette-toggle');await create()
 if(!shift)await act('#palette-multi')
 let want=['tile'];const toggle=async(hit,id)=>{await target(hit,shift);if(want.includes(id))want=want.filter(k=>k!==id);else want.push(id);let x=await stat('toggle '+hit);same('selection '+hit,x.sel,want.slice().sort())}
 for(let [hit,id] of [['iris','siblings'],['tagPart','tag'],['fin','fin'],['pupil','siblings'],['tagPart','tag'],['fin','fin'],['buoy','buoy']])await toggle(hit,id)
 await shot('exclude');await act(pick(fern));let painted=await stat('after exclusion')
 for(let k of ['tile','buoy'])same('fill '+k,painted.shape[k].fill,'rgb(35, 126, 82)')
 for(let k of ['iris','pupil','tagPart','fin','siblings','tag','stern'])same('unchanged '+k,painted.shape[k].fill,first.shape[k].fill)
 await save('excluded')
 let u=await hist();for(let k of ['tile','buoy'])same('undo '+k,u.shape[k].fill,first.shape[k].fill)
 let r=await hist(true);for(let k of ['tile','buoy'])same('redo '+k,r.shape[k].fill,painted.shape[k].fill)
 if(!shift&&await S('#palette-multi').getAttribute('aria-pressed')!=='true')await act('#palette-multi')
 want=[];await toggle('pupil','siblings');await toggle('tagPart','tag');await toggle('fin','fin');await act(pick(ink));let all=await stat('included');await shot('included');await save('included')
 for(let k of ['iris','pupil','tagPart','fin'])same('visible paint '+k,all.shape[k].fill,'rgb(148, 112, 209)')
})
run()
