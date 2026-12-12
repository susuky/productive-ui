const http = require('http'), fs=require('fs'), path=require('path'), assert=require('assert/strict'), {chromium} = require('playwright');
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 const file = path.resolve('upstream/src','.' + pathname);
 if (!file.startsWith(path.resolve('upstream/src')+'/') || !fs.existsSync(file)) return res.writeHead(404).end();
 const type={'.js':'application/javascript','.css':'text/css','.html':'text/html','.woff':'font/woff','.wasm':'application/wasm','.mp3':'audio/mpeg'}[path.extname(file)];
 res.setHeader('Content-Type', type || 'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/index.html?skipintro=1';
 let b=await chromium.launch({headless:true});
 async function fresh(width,height,real=false){
 let p=await b.newPage({viewport:{width,height},...(real?{isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/132.0 Mobile Safari/537.36'}:{})});
 p.on('pageerror',e=>console.error(e));p.setDefaultTimeout(3500);
 await p.goto(url);
 return p;
 }
 async function open(p,name='sample.wav'){
 const f=p.waitForEvent('filechooser');
 await p.locator('.pk_hdr .pk_btn > button').first().click();
 await p.locator('.pk_opt').nth(1).click();
 await (await f).setFiles({name,mimeType:'audio/wav',buffer:fs.readFileSync('sample.wav')});
 if(await p.locator('.pk_modal').count())await p.getByText('OPEN NEW',{exact:true}).click();
 await p.waitForFunction(()=>editor.engine.is_ready);
 await p.waitForTimeout(350);
 }
 async function drag(p,a=.15,z=.39){
 const r=await p.locator('.pk_av > wave').first().boundingBox();
 await p.mouse.move(r.x+r.width*a,r.y+r.height/2);
 await p.mouse.down();await p.mouse.move(r.x+r.width*z,r.y+r.height/2,{steps:15});await p.mouse.up();
 }

 try {
 await Promise.all([[1440,900],[390,640],[320,480]].map(async ([w,h])=>{
 const p=await fresh(w,h,w===320);
 const tap=async target=>w===320 ? target.tap() : target.click();
 const locator=s=>p.locator(s);
 const names=()=>locator('.rv_recall span').allTextContents();
 const getRange=()=>p.evaluate(()=>{const {start,end}=editor.engine.wavesurfer.regions.list[0];return {start,end}});
 const download=async()=>{
   const file=p.waitForEvent('download');
   await tap(locator('.rv_export'));
   return JSON.parse(fs.readFileSync(await (await file).path()));
 };
 const load=async value=>{
   const file=p.waitForEvent('filechooser');
   await tap(locator('.rv_import'));
   await (await file).setFiles({name:'regions.json',mimeType:'application/json',buffer:Buffer.from(typeof value==='string'?value:JSON.stringify(value))});
   await p.waitForTimeout(90);
 };
 await open(p);
 await tap(locator('.pk_review_toggle'));
 const name=locator('.rv_create input');
 await name.fill('First pass');
 assert(await locator('.rv_create button').isDisabled());
 await drag(p);
 const first=await getRange();
 await name.fill('    ');
 assert(await locator('.rv_create button').isDisabled());
 await name.fill('Host intro');
 await name.press('Enter');
 assert.deepEqual(await names(),['Host intro']);
 await tap(locator('.rv_selection'));
 await locator('.rv_range input').first().fill('4.156789');
 await locator('.rv_range input').last().fill('7.641234');
 await tap(locator('.rv_range .rv_primary'));
 assert.deepEqual(await getRange(),{start:4.156789,end:7.641234});
 await name.fill('Question 2');
 await tap(locator('.rv_create .rv_primary'));
 await tap(locator('.rv_recall').first());
 assert.deepEqual(await getRange(),first);
 await tap(locator('li [aria-label="Rename Host intro"]'));
 await locator('li input').fill('主持人 · Intro');
 await locator('li input').press('Enter');
 await tap(locator('.rv_delete').first());
 assert.deepEqual(await names(),['Question 2']);
 await tap(locator('.rv_undo'));
 assert.deepEqual(await names(),['主持人 · Intro','Question 2']);
 const expected={filename:'sample.wav',regions:[{name:'主持人 · Intro',...first},{name:'Question 2',start:4.156789,end:7.641234}]};
 assert.deepEqual(await download(),expected);
 console.log('Saved',w,expected);
 
 await p.reload();await open(p);await tap(locator('.pk_review_toggle'));
 assert.deepEqual(await download(),expected);
 for(const input of ['{',{regions:[{name:'ok',start:1,end:2},{name:'bad',start:0,end:9}]},{regions:[{name:' ',start:1,end:3}]},{regions:[{name:'Bad type',start:'1',end:2}]}]){
   await load(input);assert(await locator('.rv_error').textContent());assert.deepEqual(await names(),['主持人 · Intro','Question 2']);
 }
 assert.deepEqual(await download(),expected);
 await tap(locator('.rv_delete').first());
 await tap(locator('.rv_delete').first());
 await load(expected);
 assert.deepEqual(await download(),expected);
 await tap(locator('.rv_recall').last());
 assert.deepEqual(await getRange(),{start:4.156789,end:7.641234});
 await tap(locator('.pk_play'));await p.waitForTimeout(200);
 assert(await p.evaluate(()=>editor.engine.wavesurfer.isPlaying()));
 await tap(locator('.pk_pause'));
 assert(!await p.evaluate(()=>editor.engine.wavesurfer.isPlaying()));
 await p.keyboard.press('Shift+x');await p.waitForTimeout(100);
 assert(await p.evaluate(()=>editor.engine.wavesurfer.getDuration()<5));
 await p.keyboard.press('Shift+z');await p.waitForTimeout(100);
 assert.equal(await p.evaluate(()=>editor.engine.wavesurfer.getDuration()),8);
 assert.deepEqual(await download(),expected);
 await open(p,'separate interview.wav');assert.deepEqual(await names(),[]);
 await open(p);assert.deepEqual(await download(),expected);
 console.log('Final',w,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('.pk_av').clientHeight,document.querySelector('.pk_ftr').getBoundingClientRect().bottom]));
 await p.close();
}));
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close();server.close()}
});
