require('./lab.cjs')(async({browser,site,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const AxeBuilder=require('@axe-core/playwright').default;
 const results=[];
 for(const [width,height] of [[360,568],[1280,850],[320,480],[390,844],[926,720],[925,640],[610,660],[611,680]]){
 const c=await browser.newContext({viewport:{width,height},isMobile:width<=610,hasTouch:width<=610});
 const p=await c.newPage();p.setDefaultTimeout(3500);
 p.on('pageerror',err=>console.log('ERROR',err.message));
 const snap=async kind=>{
   const name='output/'+(process.argv[2]||'v1')+'-'+kind+'-'+width;
   await p.screenshot({path:name+'.png'});
   const report=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});
   const axe=width===360||width===1280?await new AxeBuilder({page:p}).analyze():null;
   fs.writeFileSync(name+'.json',JSON.stringify({report,axe}));
   const geometry=await p.evaluate(()=>({over:document.documentElement.scrollWidth-innerWidth,wide:[...document.querySelectorAll('body *')].filter(x=>x.clientWidth&&x.scrollWidth-x.clientWidth>1&&x.tagName!=='INPUT'&&!x.classList.contains('sr')).map(x=>x.id||x.className),rows:[...document.querySelectorAll('.row')].filter(x=>x.getBoundingClientRect().bottom<=innerHeight).length}));
   results.push({width,kind,...geometry,audit:report.findings?.length,axe:axe?.violations.map(x=>x.id),incomplete:axe?.incomplete.map(x=>x.id)});
 }
 await p.goto(site);
 if(width===360||width===1280)await snap('start');
 await p.locator('button[data-sample]:visible').click();await p.waitForSelector('.row');
 await snap('desk');
 if(width===360||width===1280){
 await p.locator('[data-id=p011] .open').click();
 await p.fill('#notes','今天換了座位\n已確認 2 人');await snap('edit');
 await p.click('#save');await p.click('#undo');await snap('undo');
 await p.keyboard.press('Escape');await p.click('#transfer');await snap('files');
 }
 await c.close();
 }
 console.log(JSON.stringify(results))
})
