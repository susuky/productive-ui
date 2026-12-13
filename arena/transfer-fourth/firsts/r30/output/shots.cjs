require('./run.cjs')(async setup=>{
 const p=await setup();
 for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844],['laptop',1024,768],['small',320,660]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(130);
   await p.screenshot({path:'output/'+name+'.png',fullPage:true});
   console.log(name,await p.evaluate(()=>({height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,actual:innerWidth,stats:document.querySelector('#stats').innerText,tableOverflow:Array.from(document.querySelectorAll('.scroller')).map(e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])})));
 }
})
