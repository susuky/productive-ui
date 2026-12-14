require('./host.cjs')(async open=>{
  for(const width of [320,390,1440]){
    const {page,ctx,viewport,click,shot,menu,choose,errors,outside}=await open(width);
    console.log('viewport',viewport,errors,outside)
    await shot('original');
    try{
      await choose(()=>menu('File','Open','Open File'),'input/fixtures/harbor-draft.json')
      console.log(await page.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT,AppConfig.TOOL.name,AppConfig.layer.name,AppConfig.ZOOM]))
      await shot('loaded');
      if(width===320){await click('#mobile_menu_button');await shot('layers');await click('#mobile_menu_button')}
      await menu('File','Export');
      await shot('export')
    }catch(e){console.log(e.message);await shot('issue')}
    await ctx.close()
  }
});
