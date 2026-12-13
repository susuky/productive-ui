const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict');
const server=http.createServer((req,res)=>{
 const file='site/'+new URL(req.url,'http://test').pathname.replace('/demo/path/','');
 const path=file==='site/'?'site/index.html':file;
 if(!fs.existsSync(path)||!fs.statSync(path).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(path));
});
server.listen(0,'127.0.0.1',async()=>{
 let b;
 try{
 b=await chromium.launch({headless:true,args:['--no-sandbox','--disable-gpu']});
 async function page(mobile=false){
 const p=await b.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1360,height:810}});
 p.setDefaultTimeout(2600);
 p.on('pageerror',e=>console.log('PAGEERROR',e.message,e.stack?.slice(0,420)));
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 return p;
 }
 const url='http://127.0.0.1:'+server.address().port+'/demo/path/';
 const p=await page();await p.goto(url);await p.waitForTimeout(500);
 await p.click('#items [data-node-id=review_design]');
 await p.fill('#note','Design');
 await p.click('.branch.out button');
 assert.equal(await p.innerText('#node-id'),'print_queue');
 await p.click('#back');assert.equal(await p.inputValue('#note'),'Design');
 await p.click('.branch.in [data-node-id=draft]');await p.selectOption('#depth','all');
 await p.click('[data-mode=in]');assert.equal(await p.locator('.branch.in button').count(),1);
 await p.fill('#find','review');assert.equal(await p.locator('#items button').count(),2);
 await p.click('#items [data-node-id=review_design]');await p.click('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText('digraph broken {');await p.waitForSelector('#error');
 await p.keyboard.press('Control+z');await p.waitForSelector('#error',{state:'hidden'});assert.equal(await p.inputValue('#note'),'Design');
 const box=await p.locator('#review').boundingBox();
 await p.mouse.move(box.x+60,box.y+50);await p.mouse.down();await p.mouse.move(box.x+100,box.y+70,{steps:6});await p.mouse.up();await p.waitForTimeout(300);
 const pos=await p.locator('.selected').boundingBox();await p.reload();await p.waitForSelector('.selected');await p.waitForTimeout(300);const pos2=await p.locator('.selected').boundingBox();console.log('position',pos,pos2);
 assert.ok(Math.abs(pos.x-pos2.x)<3);
 console.log('Navigation, directional traversal, search, error and undo, pan reload OK');
 }catch(e){console.log(e.stack);process.exitCode=1}finally{await b?.close();server.close()}
});
