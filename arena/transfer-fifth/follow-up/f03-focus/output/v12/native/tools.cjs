const {suite,by}=require('./h3.cjs')
suite('native',{
async remove(d){
 const {tap,state,choose,inspect,ok,field,undo,redo}=d
 await choose('Cove.svg');await tap('#palette-toggle');await tap('#palette-new');await field('#palette-name','Sage 37');await field('[aria-label="Hex color 1"]','#8AA884');await tap('#palette-save');let orig=await state('added')
 await tap('#palette-edit');await tap('#palette-delete');await tap('#palette-delete');let gone=await inspect('removed')
 ok('delete palette',gone.pal!=='Sage 37',gone.pal)
 let redoDelete=d.p.getByRole('button',{name:/Undo/i});d.notes.push(['undo-count',await redoDelete.count()])
 if(await redoDelete.count()>1){let button=redoDelete.first();if((await button.getAttribute('id'))==='tool_undo')button=redoDelete.last();if(d.m)await button.tap();else await button.click();let re=await state('undo-palette');ok('restore palette',re.pal===orig.pal&&re.swatches[0]===orig.swatches[0],re.pal)}
},
async draw(d){
 const {choose,tap,draw,state,inspect,ok,save,undo,redo,prop,settle,fresh}=d
 await choose('Cove.svg');await tap('#tools_rect');await draw([108,85],[174,120]);let r=await state('rectangle')
 const rect=r.shape.find(x=>x.kind==='rect'&&!['drum','bar'].includes(x.id));ok('rectangle',!!rect,rect?.rect)
 await tap('#tool_line');await draw([110,144],[177,173]);let l=await state('line');let line=l.shape.find(x=>x.kind==='line');ok('line',!!line,line?.attr)
 await tap('#tool_select');await draw([101,73],[191,182]);let sel=await inspect('both')
 ok('two selection',sel.selection.length===2,sel.selection)
 await tap('#tool_group');let g=await state('group');let group=g.shape.find(x=>x.kind==='g'&&x.id!=='Harbor');ok('group',!!group,group?.id)
 await undo('ungroup-by-undo');await redo('group-by-redo')
 await tap('se-text#sidepanel_handle');await tap('#layer_new');await settle();let layers=await state('new-layer')
 ok('layer',layers.layers.includes('Customs'),layers.layers)
 await tap('se-text#sidepanel_handle');await tap('#tools_rect');await draw([146,23],[190,59]);await state('new-item')
 let file=await save('tools',true);await fresh();await choose(file,'drum');await tap('se-text#sidepanel_handle');await inspect('fresh-layers')
},
async group(d){
 await d.choose('Quay.svg');await d.tap('#svgcontent #drum');let a=await d.state('group')
 await d.tap('#tool_ungroup');let b=await d.state('ungroup');d.ok('ungroup',!by(b,'Harbor')&&b.selection.length>=2,b.selection)
 await d.undo('undo-ungroup');await d.redo('redo-ungroup')
}
})
