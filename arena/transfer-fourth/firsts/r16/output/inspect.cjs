const {exercise}=require('./browser.cjs');
exercise(async page=>{
 const p=await page();
 console.log(await p.locator('body').innerText());
 await p.screenshot({path:'output/desktop.png',fullPage:true});
 const m=await page(390,844,true);
 await m.screenshot({path:'output/mobile.png',fullPage:true});
 for(const width of [320,360,375,390,412,490,572,640,760,948,949,1024,1120,1280,1366,1440,1680]){
  await p.setViewportSize({width,height:width>960?820:820});
  await p.waitForTimeout(55);
  const layout=await p.evaluate(()=>({
    w:innerWidth, pageHeight:document.body.scrollHeight,
    spill:Array.from(document.querySelectorAll('body,header,.bar,main,section,.section-bar,.listing,td,th,#summary,h1,h2,#plots,.plot,.response-wrap input')).filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+1).map(el=>el.tagName+'.'+(el.className||el.id)+':'+el.scrollWidth+'>'+el.clientWidth)
  }));
  console.log(JSON.stringify(layout));
 }
});
