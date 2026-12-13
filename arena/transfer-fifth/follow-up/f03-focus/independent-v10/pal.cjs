const {suite,by,put}=require('./h2.cjs')
suite('color',{
async work(d){
 let {state,tap,choose,field,save,fresh,key,undo,redo,ok,inspect,dir,settle}=d
 const title='Wharf 29',next='Daybreak 29'
 const shade=n=>'[aria-label="Hex color '+n+'"]',pick='[aria-label="Fill with #7134AD"]'
 await choose('Cove.svg');await tap('#palette-toggle');await tap('#palette-new');await field('#palette-name',title);await field(shade(1),'#7134AD');await tap('#palette-add');await field(shade(2),'#C31F25');await tap('#palette-add');await field(shade(3),'#9AAB1E');await inspect('palette-new')
 await tap('#palette-save');let a=await state('added');ok('add',a.pal===title,a.pal)
 await tap('#palette-edit');await field('#palette-name',next);await field(shade(2),'#F19438');await tap('[aria-label="Remove color 3"]');await tap('[aria-label="Move color 2 up"]');await tap('#palette-save');let r=await state('renamed')
 ok('edit',r.pal===next&&r.swatches.length===2&&r.swatches[0].endsWith('#F19438'),[r.pal,r.swatches])
 await fresh(true);await choose('Cove.svg');if(!await d.p.locator('#palette-list').isVisible())await tap('#palette-toggle');let persist=await state('persisted');ok('retained palette',persist.pal===next,persist.pal)
 await tap('#palette-multi');await tap('#svgcontent #drum');await tap('#svgcontent #bar');let sel=await state('multi');ok('multi',sel.selection.length===2,sel.selection)
 await tap(pick);let painted=await state('painted');let u=await undo('restored'),r2=await redo('repainted')
 const colors=s=>['drum','bar'].map(id=>by(s,id).fill).join('/')
 ok('apply',colors(painted)==='rgb(113, 52, 173)/rgb(113, 52, 173)'&&painted.undo===sel.undo+1,colors(painted));ok('single undo+redo',colors(u)===colors(sel)&&colors(r2)===colors(painted),[colors(u),colors(r2)])
 let file=await save('recolored',true)
 const incoming=d.p.waitForEvent('download').catch(()=>null);await tap('#palette-export');const dl=await incoming;if(!dl)throw Error('palette download absent')
 const palFile=dir+'palette.json';await dl.saveAs(palFile);d.downloads.push({file:palFile,mode:'Export',suggested:dl.suggestedFilename()})
 await tap('#palette-edit');await tap('#palette-delete');let del=await inspect('remove');d.notes.push(['remove',del.pal])
 let revert=d.p.getByRole('button',{name:'Undo',exact:true})
 if(await revert.count()>1){if(d.m)await revert.last().tap();else await revert.last().click();await state('undo-remove')}
 await fresh();await choose(file,'bar');if(!await d.p.locator('#palette-list').isVisible())await tap('#palette-toggle');let empty=await state('fresh')
 const choice=d.p.waitForEvent('filechooser').catch(()=>null);await tap('#palette-import');const fc=await choice;if(!fc)throw Error('palette chooser absent');await fc.setFiles(palFile);await settle();let imp=await inspect('received')
 ok('fresh transfer',empty.pal!==next&&imp.pal===next&&imp.swatches.join()===r.swatches.join(),[empty.pal,imp.pal,imp.swatches]);ok('saved svg',colors(imp)===colors(painted),colors(imp))
 await tap('#svgcontent #bar');await tap('[aria-label="Fill with #F19438"]');let solo=await state('individual');ok('individual',by(solo,'bar').fill==='rgb(241, 148, 56)'&&by(solo,'drum').fill==='rgb(113, 52, 173)',colors(solo));await save('single',true)
}
})
