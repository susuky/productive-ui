require('./runtime.cjs')(async(make,url)=>{
  for (const [w,h] of [[1440,900],[390,640],[320,480]]){
    const {p,ctx,hit,shot}=await make(w,h);
    await p.waitForTimeout(550);
    await shot(process.argv[2]||'first');
    console.log(w,await p.evaluate(()=>({
      viewport:[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints,navigator.language],
      body:[document.body.scrollWidth,document.body.scrollHeight],
      error:document.querySelector('#error').textContent,
      controls:[...document.querySelectorAll('#top,#details,#connections,#review,#note,#editor,.node')].map(el=>[el.id,el.clientWidth,el.clientHeight,el.scrollWidth,el.scrollHeight]),
      active:document.querySelector('#selected').textContent,
      visible:document.querySelectorAll('#review g.node').length
    })));
    if(await p.locator('g.node').count()){
      await hit('g.node[aria-label*="check_west"]');
      console.log('after',await p.locator('#nodebar').innerText());
      await p.fill('#note','West only\n回覆 ✓');
      await shot((process.argv[2]||'first')+'-west');
      if(w<780) {
        await hit('#toggle-btn');
        await shot((process.argv[2]||'first')+'-dot');
        await hit('#menu');
        await shot((process.argv[2]||'first')+'-menu');
      }
    }
    await ctx.close();
  }
})
