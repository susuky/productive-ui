const fs=require("node:fs"),http=require("node:http"),{chromium}=require('playwright'),assert=require('node:assert/strict');
const server=http.createServer((req,res)=>{let path=decodeURI(req.url.split('?')[0]).slice(1); if(!path.startsWith("upstream/src/")||path.includes("..")||!fs.existsSync(path)){res.writeHead(404).end();return;}res.setHeader('Content-Type',{'html':'text/html','js':'text/javascript','css':'text/css','woff':'font/woff','json':'application/json','png':'image/png','mp3':'audio/mpeg'}[path.split('.').pop()]||'application/octet-stream');fs.createReadStream(path).pipe(res)});
const sizes=[[1440,900],[390,640],[320,480]];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r)); const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
const url="http://127.0.0.1:"+server.address().port+"/upstream/src/index.html";
const create=async([width,height],mob=width<600)=>{let ctx=await browser.newContext({viewport:{width,height},hasTouch:mob,isMobile:mob,userAgent:mob?"Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/134.0 Mobile Safari/537.36":undefined});const p=await ctx.newPage();p.on("pageerror",e=>console.log('error',e.message));p.setDefaultTimeout(8000);await p.goto(url+"?skipintro=1");return p};
const open=async(p,name='sample.wav',mode='')=>{const picked=p.waitForEvent("filechooser");await p.evaluate(()=>editor.fireEvent('RequestLoadLocalFile'));await (await picked).setFiles({name,mimeType:'audio/wav',buffer:fs.readFileSync('sample.wav')});if(mode)await p.getByText(mode,{exact:true}).click();await p.waitForFunction(()=>editor.engine.is_ready&&editor.engine.wavesurfer.getDuration()>0);await p.waitForTimeout(350)};
const sel=async(p,a,b)=>p.evaluate(([a,b])=>editor.fireEvent('RequestSelect',false,[a,b]),[a,b]);
const current=async p=>p.evaluate(()=>{const r=editor.engine.wavesurfer.regions.list[0];return r&&[r.start,r.end]});
const toggle=p=>p.locator('.pk_reviews_toggle');const field=p=>p.locator('.rv_new input');const add=async(p,name,a,b)=>{if(a!==undefined)await sel(p,a,b);await field(p).fill(name);await field(p).press('Enter')};
const points=p=>p.locator('.rv_pick');const importData=async(p,data)=>{await p.locator('#pk_reviews [type=file]').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))});await p.waitForTimeout(80)};
const download=async(p)=>{const [d]=await Promise.all([p.waitForEvent('download'),p.locator('.rv_export').click()]);return JSON.parse(fs.readFileSync(await d.path(),'utf-8'))};
await Promise.all(sizes.map(async size=>{
const p=await create(size);const w=size[0];await open(p);
await p.evaluate(()=>{window.original=editor.engine.wavesurfer.backend.buffer;window.originalSamples=original.getChannelData(0).slice()});
if(w===1440)await p.keyboard.press('Alt+r');else await toggle(p).tap();
await add(p,'Nothing');assert.equal(await points(p).count(),0);
await add(p,'   ',1,2);assert.equal(await points(p).count(),0);
const a={name:'Bonjour, test',start:0.326789101,end:1.745368173};
const b={name:'Closing',start:4.4321,end:8};
await p.locator('.rv_range').click();await p.locator('.rv_bounds input').nth(0).fill(String(a.start));await p.locator('.rv_bounds input').nth(1).fill(String(a.end));await p.locator('.rv_bounds input').nth(1).press('Enter');assert.deepEqual(await current(p),[a.start,a.end]);
await add(p,a.name);await add(p,b.name,b.start,b.end);assert.equal(await points(p).count(),2);
await points(p).first().click();assert.deepEqual(await current(p),[a.start,a.end]);
await p.locator('#pk_reviews [title=Rename]').first().click();let edit=p.locator('.rv_edit input');await edit.press('Control+a');await edit.press('Backspace');await edit.press('Enter');assert.ok(await edit.isVisible());a.name='開場 "X" <&>';await edit.fill(a.name);await edit.press('Enter');
await p.locator('#pk_reviews [title=Delete]').first().click();assert.equal(await points(p).count(),1);await p.locator('.rv_undo').click();const data={source:'sample.wav',regions:[a,b]};assert.deepEqual(await download(p),data);console.log(w,'rename delete undo export passed');
for(const bad of ['{',null,{},[a,{...b,name:' '}],[a,{...b,start:'2'}],[a,{...b,start:-1}],[a,{...b,end:4.4321}],[a,{...b,end:9}],{...data,source:'different.wav'}]) {await importData(p,bad);assert.equal(await points(p).count(),2);assert.ok(await p.locator('.rv_error').count())}
assert.deepEqual(await download(p),data);await importData(p,[b]);assert.deepEqual(await download(p),{source:'sample.wav',regions:[b]});await importData(p,data);assert.deepEqual(await download(p),data);assert.ok(await p.evaluate(()=>original===editor.engine.wavesurfer.backend.buffer&&original.getChannelData(0).every((s,i)=>s===originalSamples[i])));
console.log(w,'atomic import, original audio passed');
await p.reload();await open(p);await toggle(p).click();assert.deepEqual(await download(p),data);
await open(p,'other.wav','OPEN NEW');assert.equal(await points(p).count(),0);await add(p,'Other',2,3);await open(p,'sample.wav','OPEN NEW');assert.deepEqual(await download(p),data);await points(p).first().click();assert.deepEqual(await current(p),[a.start,a.end]);
console.log(w,'reload, file switch passed');await p.evaluate(()=>editor.fireEvent('RequestPlay'));await p.waitForTimeout(150);assert.ok(await p.evaluate(()=>editor.engine.wavesurfer.isPlaying()));await p.evaluate(()=>editor.fireEvent('RequestPause'));assert.ok(await p.evaluate(()=>!editor.engine.wavesurfer.isPlaying()));
await p.keyboard.press('Control+x');await p.waitForFunction(()=>editor.engine.wavesurfer.getDuration()<8);await p.keyboard.press('Control+z');await p.waitForFunction(()=>editor.engine.wavesurfer.getDuration()===8);assert.deepEqual(await download(p),data);console.log(w,'play pause cut undo passed');}));
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})

