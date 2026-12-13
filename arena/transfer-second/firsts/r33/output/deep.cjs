const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const assert=require('node:assert/strict');
const source=fs.readFileSync('input/exhibit.dot','utf8');
const server=http.createServer((req,res)=>{
 const target=decodeURIComponent(req.url.split('?')[0]).replace(/^\/workspace\//,'site/');
 const file=target.endsWith('/')?target+'index.html':target;
 if(!file.startsWith('site/')||file.includes('..')||!fs.existsSync(file)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.dot':'text/plain'})[path.extname(file)]||'text/plain');res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const url='http://127.0.0.1:'+server.address().port+'/workspace/';
 let browser;
 try{
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 const newPage=async(width,height,touch=false)=>{
   const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true});
   page.setDefaultTimeout(2600);
   page.on('pageerror',e=>console.log('PAGE ERROR',e.stack));
   page.on('console',e=>{if(e.type()==='error')console.log('console error',e.text())});
   return page;
 };
 const shot=async(p,n)=>p.screenshot({path:'output/'+n+'.png'});
 const prop=(page,id)=>page.locator(id).inputValue();
 const open=async(page,link=url)=>{
  await page.goto(link);
  await page.waitForTimeout(380);
  console.log('open',await page.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#status').textContent,document.querySelector('#error').textContent,document.querySelector('#node').value,document.querySelectorAll('.node').length,document.documentElement.scrollWidth]));
 };
 const p=await newPage(1366,820),m=await newPage(390,844,true);
 await open(p);await open(m);
 const setDOT=async(page,text)=>{await page.evaluate(text=>GraphvizOnline.editor.session.setValueAndRenderGraphImmediately(text),text);await page.waitForTimeout(120)};
 const ids=async side=>p.locator('#'+side+' .paths code').allTextContents();
 const edges=()=>p.locator('.edge[data-dir]').evaluateAll(list=>Object.fromEntries(list.map(g=>[g.querySelector('title').textContent,g.dataset.dir])));
 const status=async()=>console.log('status',await p.locator('#status').innerText(),await p.locator('#error').textContent());
 assert.deepEqual(await edges(),{'draft->review_design':'in','print_queue->review_design':'in','review_design->print_queue':'out'});
 await p.click('#all');
 assert.deepEqual(await ids('incoming'),['draft','print_queue','intake']);
 assert.deepEqual(await ids('outgoing'),['print_queue','install','open','archive']);
 console.log('PASS exact directed edges, cycle, reachability');
 await p.click('#outgoing .paths button:first-child');assert.equal(await prop(p,'#node'),'print_queue');
 await p.click('#back');assert.equal(await prop(p,'#node'),'review_design');
 await p.fill('#note','First'); await p.selectOption('#node','review_access');await p.fill('#note','Second');
 await p.reload();await p.waitForSelector('.node[data-dir=selected]');
 assert.equal(await prop(p,'#note'),'Second');
 await p.locator('[data-node-id=review_design]').focus();await p.keyboard.press('Enter');assert.equal(await prop(p,'#note'),'First');
 console.log('PASS follow, history, reload, keyboard activation');
 await setDOT(p,'digraph { a -> }');assert.ok(await p.locator('#error').isVisible());
 await setDOT(p,source.replaceAll('review_access','new_access').replace('label="Review"','label="Updated"'));
 assert.equal(await prop(p,'#note'),'First');
 await p.selectOption('#node','new_access');assert.equal(await prop(p,'#note'),'');
 await p.click('#notes');assert.match(await p.innerText('#note-list'),/Missing from graph/);await p.keyboard.press('Escape');
 await setDOT(p,source);await p.selectOption('#node','review_access');assert.equal(await prop(p,'#note'),'Second');
 console.log('PASS invalid DOT, rename, removed ID, undo/reappearance');
 await p.selectOption('#engine select','circo');await p.waitForTimeout(150);
 assert.equal(await prop(p,'#note'),'Second');await p.selectOption('#engine select','dot');await p.waitForTimeout(150);
 await p.check('#raw input');await p.waitForSelector('#text');assert.match(await p.innerText('#text'),/<svg/);await p.uncheck('#raw input');
 console.log('PASS engine switch and raw output');
 for(const fmt of ['svg','png','json','xdot','plain','ps']){
   await p.selectOption('#format select',fmt);
   await p.waitForTimeout(200);await status();
   const [file]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);
   assert.equal(file.suggestedFilename(),'graphviz.'+fmt);
   const data=fs.readFileSync(await file.path());assert.ok(data.length>150);
   if(fmt==='png')assert.equal(data[1],80);
   console.log('PASS download',file.suggestedFilename(),data.length);
 }
 await p.selectOption('#format select','svg');
 await p.waitForSelector('g.node');
 await p.fill('#note','<script>alert(1)</script>');
 await p.click('#share');await p.uncheck('#include');const only=await prop(p,'#shareurl');await p.keyboard.press('Escape');
 console.log('only',only.slice(0,110),await p.isChecked('#include'));await open(m,only);assert.equal(await m.locator('#count').innerText(),'0');
 await m.setInputFiles('#upload','output/handoff.json');await m.tap('#accept');
 await m.waitForTimeout(250);
 assert.equal(await prop(m,'#note'),'Access note');
 assert.equal(await m.evaluate(()=>GraphvizOnline.editor.getValue()),source);
 assert.ok(await m.isChecked('#all'));
 assert.equal(await m.getAttribute('#outgoing .direction','aria-pressed'),'true');
 await m.tap('#fit');await m.waitForTimeout(100);await m.tap('[data-node-id=review_design]');assert.equal(await prop(m,'#note'),'Design Ω 🐦');
 await m.tap('#toggle-btn');assert.ok(await m.isVisible('#editor'));await m.tap('#toggle-btn');
 await m.setInputFiles('#upload',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await m.waitForSelector('#importer[open]');assert.ok(await m.isDisabled('#accept'));await m.keyboard.press('Escape');assert.equal(await prop(m,'#note'),'Design Ω 🐦');
 console.log('PASS graph-only sharing, import JSON, malformed import, touch and editor toggle');
 await setDOT(p,'digraph { "a->b" [id="test",label="hey"]; "c d":n -> "a->b" [label="foo"]; "c d" -> "a->b"; "a->b" -> "a->b"; isolated }');
 await p.selectOption('#node','a->b'); console.log('quoted',await edges());assert.equal((await ids('incoming')).length,3);
 await p.selectOption('#node','isolated');assert.deepEqual(await ids('incoming'),[]);assert.deepEqual(await ids('outgoing'),[]);
 console.log('PASS quoted IDs, ports, parallel edges, self-loop, isolated node');
 await open(p,url+'?presentation=editable,hide-options,show-download#'+encodeURIComponent('digraph G { a -> b }'));
 assert.ok(await p.isVisible('#download'));assert.ok(!await p.isVisible('#share'));assert.equal(await p.locator('g.node').count(),2);
 console.log('PASS presentation and original DOT hash');
 await open(p,url+'?raw='+encodeURIComponent('digraph { x -> y }')+'&engine=neato');
 assert.equal(await p.locator('.node').count(),2);assert.equal(await prop(p,'#engine select'),'neato');
 console.log('PASS raw and engine query');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.log(e.stack);process.exitCode=1});

