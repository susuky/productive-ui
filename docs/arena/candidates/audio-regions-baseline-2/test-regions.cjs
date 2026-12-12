const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const dir=path.resolve('upstream/src');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost').pathname, file=path.join(dir,url=='/'?'index.html':url);
 if(!file.startsWith(dir+'/')||!fs.existsSync(file))return res.writeHead(404).end();
 res.setHeader('content-type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.wasm':'application/wasm','.wav':'audio/wav','.png':'image/png'})[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
(async()=>{let b;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 b=await chromium.launch({headless:true});
 async function make(width,height,mobile=false) {
 const p=await b.newPage({viewport:{width,height},...(mobile?{userAgent:'Android',isMobile:true,hasTouch:true}:{})});
 p.on('pageerror',e=>console.error('PAGE',e));p.on('dialog',d=>d.accept());
 p.setDefaultTimeout(3500);
 await p.goto(url+'?skipintro=1');return p;}
 async function openAudio(p,name='sample.wav'){
 const chooser=p.waitForEvent('filechooser');
 await p.evaluate(()=>editor.fireEvent('RequestLoadLocalFile'));
 await (await chooser).setFiles({name,mimeType:'audio/wav',buffer:fs.readFileSync('sample.wav')});
 if(await p.getByText('OPEN NEW',{exact:true}).count())await p.getByText('OPEN NEW',{exact:true}).first().click();
 await p.waitForFunction(()=>editor.engine.is_ready && editor.engine.wavesurfer.getDuration()===8);
 await p.waitForTimeout(150);}

 async function range(p,a,b){await p.evaluate(([a,b])=>editor.fireEvent('RequestSelect',false,[a,b]),[a,b]);await p.waitForTimeout(60)}
 const audioInfo=p=>p.evaluate(()=>{let w=editor.engine.wavesurfer,r=w.regions.list[0];return [w.getDuration(),w.isPlaying(),r?.start,r?.end,w.getCurrentTime()]});
 const selected=p=>p.locator('.rr-recall[aria-pressed=true]');
async function add(p,name,a,b){await range(p,a,b);await p.locator('.pk_review [type=text]').fill(name);await p.locator('.rr-add').click({timeout:1900});assert.equal(await selected(p).locator('b').innerText(),name)}
const names=['Intro','Follow-up 訪談','Sign-off'];
async function populate(p){
 await openAudio(p);
 await p.locator('.pk_review_toggle').click();
 await add(p,names[0],.12345678,1.03);
 await add(p,names[1],1.125,4.375);
 await add(p,names[2],6.89,8);
 await p.locator('.rr-recall').nth(1).click();
 await p.waitForTimeout(300);
 assert.deepEqual((await audioInfo(p)).slice(2,4),[1.125,4.375]);
}
async function downloadJSON(p){const event=p.waitForEvent('download');await p.locator('.rr-export').click();const file=await event;const json=JSON.parse(fs.readFileSync(await file.path(),'utf8'));console.log('export:',file.suggestedFilename(),json);return json}
async function importJSON(p,raw){const event=p.waitForEvent('filechooser');await p.locator('.rr-import').click();
 await (await event).setFiles({name:'notes.json',mimeType:'application/json',buffer:Buffer.from(typeof raw==='string'?raw:JSON.stringify(raw))});
 await p.waitForTimeout(70);
}
const getList=p=>p.locator('.rr-recall b').allTextContents();
const toggle=p=>p.locator('.pk_review_toggle').click();
const p=await make(1440,900);await populate(p);
const first=await downloadJSON(p);
assert.equal(first.source,'sample.wav');
assert.equal(first.regions[0].start,.12345678);
assert.equal(first.regions[2].end,8);
await p.reload();await openAudio(p);await toggle(p);
assert.deepEqual(await getList(p),names);
await openAudio(p,'other.wav');assert.deepEqual(await getList(p),[]);
await add(p,'Unrelated',2,3);
await openAudio(p);assert.deepEqual(await getList(p),names);
console.log('reload and two names passed');
for(const bad of ['{',{},[...first.regions,{name:'outside',start:2,end:9}],[{name:'   ',start:1,end:2}],[{name:'oops',start:'1',end:2}],[{name:'oops',start:0,end:0}],{...first,source:'other.wav'}]){
 await importJSON(p,bad);assert.deepEqual(await getList(p),names);assert.ok(await p.locator('.rr-error').count());
}
console.log('bad inputs unchanged');
await p.getByRole('button',{name:'Delete Intro'}).click();assert.equal((await getList(p)).length,2);
await importJSON(p,first);assert.deepEqual(await downloadJSON(p),first);
await p.close();
const desktop=await make(1440,900);await openAudio(desktop);await toggle(desktop);
async function native(p){
 const wave=p.locator('.pk_av wave').first(),box=await wave.boundingBox();
 const at=.12*box.width+box.x;
 await p.mouse.move(at,box.y+78);await p.mouse.down();
 await p.mouse.move(at+box.width*.34,box.y+78,{steps:9});await p.mouse.up();
 console.log('drag',await audioInfo(p));assert.ok((await audioInfo(p))[3]>(await audioInfo(p))[2]);
 await p.locator('.pk_review [type=text]').fill('Spot');
 await p.locator('.rr-add').click();
 await p.locator('.rr-recall').first().click();
 await p.locator('.pk_tb .pk_play').first().click();await p.waitForTimeout(250);console.log('play',await audioInfo(p));
 await p.locator('.pk_tb .pk_pause').first().click();console.log('pause',await audioInfo(p));
 await p.locator('.pk_tb .icon-scissors').click();await p.waitForTimeout(120);console.log('cut',await audioInfo(p));
 await p.keyboard.press('Control+z');await p.waitForTimeout(120);console.log('undo',await audioInfo(p));
 await p.getByText('File',{exact:true}).first().click();
 await p.getByText('Export / Download',{exact:true}).first().click();
 await p.locator('label[for=k02]').click();
 const [download]=await Promise.all([p.waitForEvent('download',{timeout:9000}),p.locator('.pk_modal_a_accpt').filter({hasText:'Export'}).first().click()]);
 const wav=fs.readFileSync(await download.path());assert.equal(wav.readUInt32LE(40),44100*2*8);console.log('wav seconds',wav.readUInt32LE(40)/2/44100);
}

await native(desktop);await desktop.close();
 }finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
