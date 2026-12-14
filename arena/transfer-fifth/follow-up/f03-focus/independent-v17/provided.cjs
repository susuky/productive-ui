const {run,base}=require('./h.cjs'),{pal}=require('./palette.cjs')
run('provided',async({fresh,dir,w,log})=>{
 for(const [sample,action] of [['tags','#tool_save_as'],['tags-implicit','#tool_save']]){
  const e=await fresh(base+'/'+sample+'.svg','tag'),b=pal(e)
  await b.imp((process.env.OUT||'raw')+'/harbor1440/Inlet.json')
  await e.pick('tag');await e.pick('seal',true);await e.state(sample+' selected')
  await b.paint('#1273A8');await b.panel(false);await e.state(sample+' fill');await e.shot(sample+'-filled');await e.cycle(sample+' fill')
  const file=await e.save(sample,action);await e.close()
  const r=await fresh(file,'tag');await r.state(sample+' reopened')
  for(const name of ['tag','seal','ribbon','pin']){await r.pick(name);await r.k.press('ArrowRight');await r.state(sample+' edited '+name);await r.click('#tool_undo')}
  await r.click('#tools_rect');await r.drag([98,90],[112,98]);await r.state(sample+' rectangle');await r.cycle(sample+' rectangle');await r.tap(105,94);await r.state(sample+' new selection')
  await r.click('#palette #js-se-palette [data-rgb="#ff0000"]');await r.state(sample+' fixed red');await r.shot(sample+'-drawn');await r.save(sample+'-red');await r.close()
 }
})
