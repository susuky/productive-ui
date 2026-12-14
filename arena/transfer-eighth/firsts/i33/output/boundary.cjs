const {run}=require('./host.cjs'),assert=require('node:assert/strict');
run(async({page,url})=>{
 const p=await page(320);
 const tap=async q=>p.locator(q).tap();
 await p.goto(url+'/site/#fixtures/workshop.sqlite');await p.waitForSelector('#result table');
 await tap('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText("SELECT count(*) AS count FROM bookings;");
 await tap('#workspace');await tap('#toolbar a[href="settings.html"]');await p.waitForSelector('#settings');await p.goBack();await p.waitForSelector('#saved:not(:empty)');
 await tap('#execute');assert.match(await p.locator('#result').innerText(),/17/);console.log('phone settings return OK');
 await p.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('sqlime.workspace.'))throw new Error('full');return window.originalSet.call(this,k,v)}});
 await tap('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText("SELECT 18;");await p.waitForSelector('#warning');console.log('failure surfaced',await p.locator('#saved').innerText());
 await p.evaluate(()=>{Storage.prototype.setItem=window.originalSet});await tap('#retry');await p.reload();await p.waitForSelector('#saved:not(:empty)');
 assert.equal(await p.locator('#editor').innerText(),'SELECT 18;');console.log('retry reload OK');
 for(const q of ['#stay','#replace']){
 await tap('#workspace');const picker=p.waitForEvent('filechooser');await tap('#open-workspace');await(await picker).setFiles('output/handoff-320.json');await tap(q);
 if(q==='#stay')assert.equal(await p.locator('#editor').innerText(),'SELECT 18;');
 else{assert.match(await p.locator('#editor').innerText(), /starts_on/);await tap('#execute');assert.match(await p.locator('#result').innerText(),/911/)}
 console.log('existing workspace import',q,'OK')
 }
 await tap('#switch-query');await p.screenshot({path:'output/list-320.png'});await tap('#close-queries');
 const cdp=await p.context().newCDPSession(p);
 const box=await p.locator('#result').boundingBox();
 if(box&&box.y<470){
 const y=Math.min(460,box.y+26);
 for(let x=308;x>=40;x-=24){await cdp.send('Input.dispatchTouchEvent',{type:x===308?'touchStart':'touchMove',touchPoints:[{x,y}]})}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 console.log('edge swipe completed',await p.locator('#result').evaluate(el=>[el.scrollLeft,el.scrollWidth,el.clientWidth]));
 }
 await p.context().close()
})
