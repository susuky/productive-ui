require('./lab.cjs')(async({browser,site,fs})=>{
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const {measureWorkspace}=await import('../guide/scripts/measure-workspace.mjs');
 const notes=[];
 for(const [width,height] of [[320,520],[390,600],[1100,800]]){
 const c=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
 const p=await c.newPage();p.setDefaultTimeout(4000);
 await p.goto(site);await p.locator('button[data-sample]:visible').click();await p.waitForSelector('.row');
 const detail=()=>p.evaluate(()=>({
    over:document.documentElement.scrollWidth-innerWidth,wide:[...document.querySelectorAll('body *')].filter(x=>x.clientWidth&&x.scrollWidth-x.clientWidth>1&&!['INPUT','svg'].includes(x.tagName)&&!x.classList.contains('sr')&&!x.classList.contains('stub')).map(x=>x.id||x.className).slice(0,5),fonts:['html','body','h1','#query','.name','.quick','#save'].map(sel=>getComputedStyle(document.querySelector(sel)).fontSize)
 }));
 for (const [label,value] of [['root',2],['fixed',{factor:2,includeRoot:false}],['direct',{factor:2,directText:true}]]){
   const test='output/'+(process.argv[2]||'large')+'-'+label+'-'+width;
   const base=await detail(),a=await p.evaluate(enlargeText,value);
   await p.screenshot({path:test+'.png'});const desk=await detail();
   const rows=await p.evaluate(measureWorkspace,{workspace:'#rows',records:'.row',text:'.name'});
   await p.locator('[data-id=p011] .open').click();await p.fill('#notes','待確認入場');const changed=await p.evaluate(observeEnlargedText,'editor');
   await p.evaluate(restoreText);const b=await p.evaluate(enlargeText,value);
   await p.screenshot({path:test+'-edit.png'});const edit=await detail();
   await p.locator('#save').scrollIntoViewIfNeeded();const save=await p.evaluate(measureWorkspace,{workspace:'#save'}).catch(e=>({error:String(e)}));
   await p.click('#save');const saved=await p.evaluate(observeEnlargedText,'saved');
   await p.evaluate(restoreText);const persisted=await p.evaluate(()=>JSON.parse(localStorage['checkin-desk/v1']).attendees[10].notes);
   notes.push({label,width,base,desk,edit,persisted});fs.writeFileSync(test+'.json',JSON.stringify({a,b,rows,save,changed,saved,base,desk,edit,persisted}));
   await p.click('#undo');await p.click('#apply');await p.evaluate(()=>scrollTo(0,0));
 }
 await c.close();
 }
 console.log(JSON.stringify(notes))
})
