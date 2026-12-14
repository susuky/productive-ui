const gesture=require('./gesture.cjs')
require('./host.cjs')(async open=>{
  await Promise.all([320,390,1440].map(async width=>{
    const h=await open(width),{page,ctx,click,shot,pause,choose,viewport}=h;
    const state=()=>page.evaluate(()=>({w:innerWidth,h:innerHeight,name:AppConfig.TOOL.name,id:AppConfig.layer.id,layers:AppConfig.layers.map(l=>[l.name,l.visible]),history:[State.action_history_index,State.action_history.length],split:document.querySelector('#proof-divider').ariaValueText}))
    try{
      console.log(width,viewport)
      await shot('start')
      await choose(()=>click('#proof-open'),'input/fixtures/harbor-draft.json')
      await shot('file')
      await click('#proof-pin')
      await shot('pinned')
      console.log(width,'start',await state());
      console.log(width,'stroke',await gesture(h,'#canvas_minipaint',.1,.25,.91,.25))
      console.log(width,'painted',await state());
      await click('#proof-review')
      await shot('review')
      console.log(width,'split',await gesture(h,'#proof-image',.50,.50,.72,.5))
      console.log(width,'moved',await state())
      await shot('moved')
      await click('[data-view="before"]')
      await shot('before')
      await click('#proof-replace')
      await shot('replacing')
      await click('#proof-question [value="cancel"]')
      await click('#proof-back')
      await pause(300)
      if(width<700)await click('#mobile_menu_button');
      await pause(320)
      await shot('layers')
      await click('#layers [id="visibility"]')
      await pause()
      await shot('hidden')
      console.log(width,'hidden',await state())
    }catch(e){console.log(width,e.stack);await shot('broken')}
    finally{await ctx.close()}
  }))
});
