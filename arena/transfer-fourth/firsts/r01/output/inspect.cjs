const server=require('./server.cjs');
server(async(b,url)=>{
 const page=await b.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',console.error); page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 page.setDefaultTimeout(3000);
 await page.goto(url); await page.waitForSelector('li');
 for(const [width,height] of [[390,844],[320,600],[768,900],[830,780],[1010,780],[1280,880],[1440,900]]){
   await page.setViewportSize({width,height});
   await page.waitForTimeout(80);
   const layout=await page.evaluate(()=>({
     outer:document.documentElement.scrollWidth,
     inner:innerWidth,
     rows:document.querySelectorAll('li').length,
     issues:[...document.querySelectorAll('button,.org,.name,.head,.panel,.slot,.ticket,header,.top,.stub,.tools,.numbers')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.className)
   }));
   console.log(layout);
   await page.screenshot({path:'output/p'+width+'.png'});
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('[data-id=p011] .open').click();
 await page.screenshot({path:'output/sheet.png'});
});
