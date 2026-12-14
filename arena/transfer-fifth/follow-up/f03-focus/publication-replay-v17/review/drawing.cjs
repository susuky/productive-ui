const {run}=require('./h.cjs')
run('drawing',async({fresh,log,w,dir})=>{
 const e=await fresh(),{p,k,pick,tap,drag,state,click,cycle,draft,shot,save}=e
 await pick('quay');await pick('cliff',true);await state('pair')
 await click('#tool_group_elements');await state('grouped');await cycle('group')
 await tap(30,25);await k.press('ArrowDown');await state('group moved')
 await click('#tool_ungroup');await state('ungroup');await cycle('ungroup')
 await tap(75,184);await state('selected line');await draft('line_x1','0.61in');await k.press('Enter');await state('line units');await cycle('line')
 await click('#tool_line');await drag([60,134],[138,134]);await state('draw line');await cycle('draw line')
 await click('#tools_rect');await drag([79,55],[120,76]);await state('draw rect');await cycle('draw rect')
 const open=()=>click('se-text#sidepanel_handle')
 await open();await click('#layerlist .layername:text-is("Map")');await state('switch');await shot('switch')
 await click('#layerlist tr.layer:first-child .layervis');await state('hidden');await shot('hidden');await click('#layerlist tr.layer:first-child .layervis');await state('shown')
 p.removeAllListeners('dialog');const names=['Bouys','Buoys']
 p.on('dialog',async d=>{const input=names.shift();log('dialog',{prompt:d.message(),input});await d.accept(input)})
 await click('#layer_new');await e.settle();await state('added');await click('#layer_rename');await e.settle();await state('renamed');await shot('layer')
 await open();await click('#tools_rect');await drag([151,143],[184,167]);await state('new layer rectangle');await cycle('new layer rectangle')
 const f=await save('layers');await e.close();const r=await fresh(f);await r.state('reopen');await r.tap(162,150);await r.k.press('ArrowRight');await r.state('resumed');await r.shot('resumed')
})
