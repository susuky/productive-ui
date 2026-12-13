const assert=require('node:assert/strict');
require('./lab.cjs')(async({browser,site,fs})=>{
 const context=await browser.newContext({viewport:{width:360,height:568},isMobile:true,hasTouch:true});
 const first=await context.newPage();first.setDefaultTimeout(3600);
 await first.goto(site);await first.tap('button[data-sample]:visible');await first.waitForSelector('.row');
 const evidence=[];
 for(const size of [{width:360,height:568},{width:1280,height:800}]){
  await first.setViewportSize(size);
  for(const [session,status] of [['下午','all'],['all','waiting']]){
   await first.selectOption('#session',session);await first.selectOption('#status',status);
   const colors=await first.evaluate(()=>{
    const l=c=>c.match(/\d+/g).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((r,v,i)=>r+[.2126,.7152,.0722][i]*v,0);
    return [...document.querySelectorAll('select')].map(el=>{
     const c=getComputedStyle(el);
     const ratio=(l(c.backgroundColor)+.05)/(l(c.color)+.05);
     const arrowLeft=el.clientWidth-26;
     const ctx=document.createElement('canvas').getContext('2d');ctx.font=c.font;
     const textRight=parseFloat(c.paddingLeft)+ctx.measureText(el.selectedOptions[0].textContent).width;
     return {type:el.id,ratio,arrowLeft,textRight,foreground:c.color,background:c.backgroundColor}
    })
   });
   for(const col of colors){assert(col.ratio>=4.5);assert(col.arrowLeft>col.textRight)}
   evidence.push({size,session,status,colors});
  }
 }
 console.log('minimum select contrast',Math.min(...evidence.flatMap(x=>x.colors.map(y=>y.ratio))));
 fs.writeFileSync('output/final-contrast.json',JSON.stringify(evidence,null,2));
 const data=async p=>p.evaluate(()=>JSON.parse(localStorage['checkin-desk/v1']));
 await first.fill('#query','C109');await first.click('[data-id=p009] .quick');
 const expected=await data(first);await first.close();
 const second=await context.newPage();second.setDefaultTimeout(3000);await second.goto(site);
 assert.deepEqual(await data(second),expected);assert.equal(await second.inputValue('#query'),'C109');
 await second.tap('#undo');await second.tap('#apply');
 assert.equal((await data(second)).attendees[8].checkedIn,false);
 assert.equal(await second.locator('.row').count(),1);
 console.log('same-origin new tab after closing first restored state and reversed C109 in waiting filter');
 await context.close()
})
