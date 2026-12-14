const run=require('./runner.cjs');
run(async({open,devices,assert,sample,fs})=>{
 const p=await open();
 const btn=(id,txt)=>p.locator('article[data-id='+id+']').getByRole('button',{name:txt});
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 await p.screenshot({path:'output/starter.png'});
 const file=p.waitForEvent('filechooser');await p.click('#open');await(await file).setFiles('input/session.json');
 await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Opened'));
 assert.deepEqual(await read(),sample);
 console.log('Original session loaded');
 let box=await p.locator('#recording').boundingBox();
 await p.mouse.click(box.x+25,box.y+box.height/2);
 await p.waitForFunction(()=>!document.querySelector('audio').paused&&document.querySelector('audio').currentTime>0.08);
 await p.mouse.click(box.x+25,box.y+box.height/2);
 await btn('R03','Seek').click();
 console.log('After play and seek',await p.locator('audio').evaluate(a=>[a.paused,a.currentTime]));
 await p.click('#add');await p.fill('#label','Carts');await p.fill('#start','11100');await p.fill('#end','11990');await p.fill('#note','wheel');await p.click('button[type=submit]');
 await btn('R06','Edit').click();await p.fill('#start','11111');await p.click('button[type=submit]');
 await btn('R06','Delete').click();await p.click('#undo');
 let result=await read();assert.equal(result.regions.at(-1).startMs,11111);
 console.log('Add edit delete Undo',result.history,result.regions.at(-1));
 await p.fill('#find','east');assert.equal(await p.locator('article').count(),1);
 const download=p.waitForEvent('download');await p.click('#save');await(await download).saveAs('output/starter.json');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/starter.json')),result);
 console.log('Starter saved filtered session',result.regions.length);
},true)
