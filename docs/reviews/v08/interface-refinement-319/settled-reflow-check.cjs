await startChrome('working');globalThis.devMode=true;for(const k of ['morrow','borrowed','manri'])await openProduct(k);
screen=async(name,full=false)=>{
 await page.bringToFront();
 await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))));
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const session=await context.newCDPSession(page),args={format:'png',fromSurface:true,captureBeyondViewport:full};
 if(full){const m=await session.send('Page.getLayoutMetrics');args.clip={x:0,y:0,width:m.cssContentSize.width,height:m.cssContentSize.height,scale:1};}
 const capture=await session.send('Page.captureScreenshot',args),target=path.join(E,'screens',name+'.png');
 fs.writeFileSync(target,Buffer.from(capture.data,'base64'));await session.detach();
 log('screenshot',{path:target,paint:'Existing finite animations completed, then two animation frames; unchanged viewport and text scale'});return target;
};
const rows=[];
layout=async()=>page.evaluate(()=>({width:innerWidth,clientWidth:document.documentElement.clientWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale,scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('button,input,textarea,select,nav,main,dialog')].filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,id:e.id,text:(e.innerText||e.getAttribute('aria-label')||'').slice(0,100),x:e.getBoundingClientRect().x,right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width})).filter(e=>e.x<-.5||e.right>document.documentElement.clientWidth+.5)}));
for(const k of ['morrow','borrowed','manri']){
 await use(k);await page.reload({waitUntil:'networkidle'});await page.setViewportSize({width:320,height:568});
 if(k==='borrowed'){
  await page.locator('[data-select="T10"]').click();
  await page.locator('[data-action="reserve"][data-tool="T10"]').filter({visible:true}).click();
  await textScale('root-and-spacing');
  await screen('borrowed-settled-draft-footer-320');
  const footer=await page.locator('#operation-form .form-footer').evaluate(e=>({text:e.innerText,rect:e.getBoundingClientRect().toJSON()}));
  await page.locator('#operation-form textarea').click();
  await page.keyboard.press('Tab');
  const focus=await page.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return{text:e.textContent,rect:r.toJSON(),centerPainted:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}});
  rows.push({product:k,stage:'draft-footer',footer,focus,layout:await layout()});
  await page.keyboard.press('Escape');await page.reload({waitUntil:'networkidle'});
 }
 if(k==='morrow'){
  await textScale('root-and-spacing');await screen('morrow-settled-reflow-320');
  const glyphs=await page.evaluate(()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),rows=[];let n;while(n=w.nextNode()){if(!n.textContent.trim()||!n.parentElement.checkVisibility())continue;const r=document.createRange();r.selectNodeContents(n);for(const b of r.getClientRects())if(b.right>document.documentElement.clientWidth+.5)rows.push({text:n.textContent.slice(0,100),rect:b.toJSON()});}return rows;});
  rows.push({product:k,stage:'job',layout:await layout(),glyphs});
  await page.reload({waitUntil:'networkidle'});
 }
 const summary=k==='borrowed'?page.locator('#data-menu summary'):k==='manri'?page.getByLabel('移轉詢問追蹤',{exact:true}):page.locator('.workspace-menu summary');
 await summary.click();await textScale('root-and-spacing');await screen(k+'-settled-menu-320');
 const menu=k==='borrowed'?'#data-menu .menu-popup':k==='manri'?'#studio-transfer>div':'.workspace-menu>.menu';
 const menuRead=await page.locator(menu).evaluate(e=>({text:e.innerText,rect:e.getBoundingClientRect().toJSON(),scrollHeight:e.scrollHeight,clientHeight:e.clientHeight}));
 const control=k==='manri'?page.locator('#studio-export'):page.locator('#export');
 const downloaded=await nativeDownload(k+'-settled-root200-native-menu',()=>control.click());
 rows.push({product:k,stage:'menu',menu:menuRead,layout:await layout(),download:downloaded});
}
fs.writeFileSync(path.join(E,'reflow-settled-319.json'),JSON.stringify(rows,null,2));

await closeChrome();await startChrome('first-use');globalThis.devMode=true;
await openProduct('bookshop');await page.setViewportSize({width:320,height:568});
await page.locator('#cartButton').click();
await screen('bookshop-settled-first-reservation-320');
const dialog=await page.locator('#modal').evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),text:e.innerText,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}));
const fields=await page.locator('#modal input').evaluateAll(es=>es.map(e=>({id:e.id,name:e.name,type:e.type,min:e.min,value:e.value,labels:[...e.labels].map(l=>l.textContent.trim())})));
fs.writeFileSync(path.join(E,'bookshop-cart-width-and-fields.json'),JSON.stringify({dialog,fields},null,2));
return {reflow:rows.map(x=>({product:x.product,stage:x.stage,layout:x.layout})),dialog,fields};

