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
 console.log('Initial',await p.locator('body').innerText().then(t=>t.slice(-730)));
 await p.screenshot({path:'output/desktop.png'});
 const node=id=>'g.node[data-node-id="'+id+'"]';
 await p.click(node('review_design'));console.log('Selected',await p.innerText('#detail'));
 await p.fill('#note','Print ✓ 測試');await p.click('#save');
 await p.click(node('review_access'));assert.equal(await p.inputValue('#note'),'');
 await p.fill('#note','Accessibility');await p.click('#save');await p.click(node('review_design'));
 assert.equal(await p.inputValue('#note'),'Print ✓ 測試');
 await p.selectOption('#depth','all');
 console.log('Both',await p.innerText('#relationships'));
 await p.click('[data-mode=out]');await p.click('#plus');await p.waitForTimeout(260);
 await p.screenshot({path:'output/selected.png'});
 await p.click('#share');const share=await p.inputValue('#shareurl');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#export')]);await dl.saveAs('output/example.json');
 await p.click('[value=dot]');const graphOnly=await p.inputValue('#shareurl');
 await p.click('#close');await p.reload();await p.waitForSelector('.selected');
 console.log('Reload',await p.innerText('#node-id'),await p.inputValue('#note'),await p.innerText('#fit'));
 const m=await page(true);await m.goto(share);await m.waitForSelector('.selected');await m.waitForTimeout(400);
 console.log('Mobile',await m.innerText('#detail'),await m.inputValue('#note'),await m.innerText('#fit'));
 assert.equal(await m.inputValue('#note'),'Print ✓ 測試');
 await m.screenshot({path:'output/mobile.png'});
 await m.tap('#fit');await m.tap(node('review_access'));assert.equal(await m.inputValue('#note'),'Accessibility');
 await m.tap('#delete');assert.equal(await m.inputValue('#note'),'');await m.tap('#undo');assert.equal(await m.inputValue('#note'),'Accessibility');
 await m.tap('#toggle-btn');await m.tap('#hide-code');
 await m.goto(graphOnly);await m.waitForSelector('.node');assert.equal(await m.innerText('#note-count'),'0');
 await m.setInputFiles('#file','output/example.json');await m.waitForSelector('.selected');assert.equal(await m.inputValue('#note'),'Print ✓ 測試');
 console.log('Device, note, links, file round trip OK');
 await p.selectOption('#engine select','circo');await p.waitForTimeout(150);assert.equal(await p.inputValue('#note'),'Print ✓ 測試');
 await p.selectOption('#engine select','dot');
 await p.check('#raw input');await p.waitForSelector('#text');await p.uncheck('#raw input');
 for(const fmt of ['png','json','xdot','plain','ps','svg']){
 await p.selectOption('#format select',fmt);await p.waitForFunction(fmt=>document.querySelector('#download').download==='graphviz.'+fmt,fmt);
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);
 console.log(fmt,fs.statSync(await d.path()).size);
 }
 await p.click('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText('digraph G { "a b" -> c -> d -> "a b"; review_design [label="Changed"] }');await p.waitForTimeout(600);
 console.log('Edit',await p.innerText('#detail'),await p.inputValue('#note'));
 await p.click('#notes');console.log('Notes list',await p.innerText('#items'));
 await p.goto(url+'?presentation=editable,hide-options,show-download&raw='+encodeURIComponent('digraph G { x -> y }'));await p.waitForSelector('.node');
 console.log('Presentation',await p.isVisible('#download'),await p.isVisible('#editor'),await p.isVisible('#toggle-btn'));
 console.log('done');
 }catch(e){console.log(e.stack);process.exitCode=1}finally{await b?.close();server.close()}
});
