const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright');
const fs=require('node:fs'), http=require('node:http'), path=require('node:path'), assert=require('node:assert/strict');
const target=path.join(__dirname,process.argv[2]||'checks');
fs.mkdirSync(target,{recursive:true});
const executablePath='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const samples=['chicken-rice','egg-rice','mushroom-omelet','tofu-soup'].map(s=>path.resolve('input/samples/'+s+'.json'));
const custom={id:'weekend',title:'青醬檸檬野菇義大利麵與香烤時蔬',servings:3,ingredients:[
 {itemId:'rice-white',name:'白米',variant:'蓬萊米',quantity:1.02,unit:'g'},
 {itemId:'a,b',name:'蘑菇,現採',variant:'香草"青醬"',quantity:0.6,unit:'g'},
 {itemId:'a,b',name:'蘑菇,現採',variant:'香草"青醬"',quantity:0.9,unit:'g'},
 {itemId:'long',name:'很長的名字ABC012345678901234567890123456789',variant:'測試',quantity:.125,unit:'g'}
]};
const event=(type,body)=>{const line=JSON.stringify({time:new Date().toISOString(),type,body});console.log(type,typeof body==='string'?body.slice(0,350):'');fs.appendFileSync(path.join(target,'results.ndjson'),line+'\n')};
const files=new Set(fs.readdirSync('site'));
const root='/nested/market/';
const app=http.createServer((req,res)=>{
  const name=req.url.slice(root.length)||'index.html';
  if(!req.url.startsWith(root)||!files.has(name)){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':({html:'text/html;charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml'})[name.split('.').pop()]});
  res.end(fs.readFileSync(path.resolve('site',name)))
});
let browser;
const errors=[];
const shot=(p,name,fullPage=false)=>p.screenshot({path:path.join(target,name+'.png'),fullPage});
const click=(p,sel)=>p.locator(sel).click();
async function file(p,button,files){
 const chooser=p.waitForEvent('filechooser');
 await click(p,button);
 await (await chooser).setFiles(files);
}
async function get(p,selector,saveAs){
 const down=p.waitForEvent('download');
 await click(p,selector);
 const d=await down;
 const dest=path.join(target,saveAs);
 await d.saveAs(dest);
 event('download',d.suggestedFilename()+' → '+saveAs);
 return fs.readFileSync(dest,'utf8')
}
async function make(screen,phone=false){
 const ctx=await browser.newContext({viewport:screen,acceptDownloads:true,hasTouch:phone,isMobile:phone,locale:'zh-TW'});
 const p=await ctx.newPage();
 p.setDefaultTimeout(3400);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('data:')&&r.url()!==require('node:url').pathToFileURL(path.resolve('site/index.html')).href)errors.push(r.url())});
 return p;
}
const list=async(p)=>p.locator('#cartRows label').evaluateAll(rows=>rows.map(el=>[el.querySelector('.ingredient').innerText.trim(),el.querySelector('.amount').innerText.trim()]));
async function inside(p,sel){
 const box=await p.locator(sel).boundingBox();
 const v=p.viewportSize();
 assert.ok(box&&box.y>=0&&box.y+box.height<=v.height&&box.x>=0&&box.x+box.width<=v.width,JSON.stringify({sel,box,v}));
}
async function active(p,title,n){
 assert.equal(await p.locator('#current h3').textContent(),title);
 assert.equal(await p.locator('#servings').inputValue(),String(n));
}
async function overflow(p){
 const sizes=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
 assert.equal(sizes[0],sizes[1],'page overflow '+JSON.stringify(sizes));
}
const desktopCsv=[
 'itemId,name,variant,quantity,unit',
 'rice-white,白米,蓬萊米,295,g',
 'chicken-thigh,雞腿肉,去骨,360,g',
 'shiitake-fresh,香菇,新鮮,120,g',
 'soy-light,醬油,薄鹽,31.25,ml',
 'water,水,,565,ml',
 'egg,雞蛋,,5.5,個',
 'scallion,青蔥,,22,g',
 'shiitake-fresh,香菇,新鮮,6,個',
 'olive-oil,橄欖油,,10,ml',
 'tofu-soft,豆腐,嫩豆腐,70,g',
 'shiitake-dried,香菇,乾燥,3,g',
 'pepper-white,白胡椒粉,,0.125,g'
];
const mobileCsv=desktopCsv.map(s=>s.replace(',,565,ml',',,805,ml').replace(',,5.5,個',',,6,個').replace(',,22,g',',,26,g').replace(',70,g',',140,g').replace(',乾燥,3,g',',乾燥,6,g').replace(',,0.125,g',',,0.25,g'));
async function verify(p,csv,expect){
  assert.deepEqual(csv.trim().split(/\r?\n/),expect);
  const ui=await list(p);
  event('ui values',ui);
  assert.deepEqual(ui.map(([name,qty])=>[name.replace(/\s/g,''),qty]),expect.slice(1).map(s=>{const [id,n,v,q,u]=s.split(',');return[n+v,q+' '+u]}));
}
async function run(){
 await new Promise(ok=>app.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+app.address().port+root;
 browser=await chromium.launch({executablePath,args:['--disable-gpu'],headless:true});
 const p=await make({width:1440,height:900});
 await p.goto(url);
 event('served',url);
 await file(p,'#importRecipe',samples.slice(0,1));
 await p.locator('[data-action=add]').first().waitFor();
 await file(p,'#importRecipe',samples.slice(1));
 await p.locator('[data-action=add][data-id=tofu-soup]').waitFor();
 await file(p,'#importRecipe',{name:'自訂.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(custom))});
 await p.locator('[data-id=weekend][data-action=add]').waitFor();
 await shot(p,'imported');
 event('pass','single, batch and custom imports');
 for(const [id,n] of [['chicken-rice',3],['egg-rice',1],['mushroom-omelet',2],['tofu-soup',1]]){
   await click(p,'[data-id='+id+'][data-action=add]');
   await p.locator('#servings').fill(String(n));
   await p.keyboard.press('Enter');
 }
 await active(p,'香菇豆腐蛋花湯',1);
 await verify(p,await get(p,'#csv','desktop.csv'),desktopCsv);
 assert.deepEqual(JSON.parse(await get(p,'#current [data-action=original]','original.json')),JSON.parse(fs.readFileSync(samples[3],'utf8')));
 event('pass','four per-dish yields, 12 grouped rows on screen and CSV, original single recipe preserved');
 await click(p,'[data-action=remove]');
 assert.equal(await p.locator('#cartRows label').count(),9);
 await shot(p,'removed');
 await click(p,'[data-action=undo]');
 await active(p,'香菇豆腐蛋花湯',1);
 await click(p,'#other [data-id=egg-rice]');
 await active(p,'蔥花蛋拌飯',1);
 await click(p,'#other [data-id=tofu-soup]');
 await active(p,'香菇豆腐蛋花湯',1);
 await p.reload();
 await verify(p,await get(p,'#csv','reopened.csv'),desktopCsv);
 await active(p,'香菇豆腐蛋花湯',1);
 event('pass','remove, undo, change selection twice, reload saved state');
 const w=JSON.parse(await get(p,'#exportWork','work.json'));
 assert.deepEqual(w.recipes,[...samples.map(x=>JSON.parse(fs.readFileSync(x,'utf8'))),custom]);
 assert.equal(w.active,'tofu-soup'); assert.equal(w.plan.length,4);
 await shot(p,'desktop');
 const m=await make({width:360,height:740},true);
 await m.goto(url+'index.html');
 await file(m,'#openWork',path.join(target,'work.json'));
 await m.locator('#servings').waitFor();
 await active(m,'香菇豆腐蛋花湯',1);
 await inside(m,'#current h3'); await inside(m,'#servings'); await inside(m,'[data-action=more]');
 await overflow(m);
 await shot(m,'phone-open');
 await m.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 await m.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await m.context().setOffline(true);
 await m.locator('[data-action=more]').tap();
 await active(m,'香菇豆腐蛋花湯',2);
 await m.locator('[data-action=shopping]').tap();
 await inside(m,'#csv');
 await shot(m,'phone-list');
 await verify(m,await get(m,'#csv','mobile.csv'),mobileCsv);
 await m.locator('#cartRows label').first().tap();
 assert(await m.locator('#cartRows input').first().isChecked());
 event('pass','fresh phone, visible selection, offline tap, checked item, updated CSV download');
 await m.reload();
 await active(m,'香菇豆腐蛋花湯',2);
 assert(await m.locator('#cartRows input').first().isChecked());
 await inside(m,'#current h3'); await inside(m,'#servings');
 event('pass','offline reload with service worker and persisted purchased state');
 await m.context().setOffline(false);
 await m.reload();
 await active(m,'香菇豆腐蛋花湯',2);
 await inside(m,'#servings');
 await m.locator('[data-action=less]').tap();
 await active(m,'香菇豆腐蛋花湯',1);
 await m.locator('#servings').focus();
 await m.setViewportSize({width:320,height:405});
 await m.locator('#servings').fill('2.5');
 await m.keyboard.press('Enter');
 await active(m,'香菇豆腐蛋花湯',2.5);
 await overflow(m);
 await m.setViewportSize({width:320,height:640});
 await shot(m,'narrow');
 await click(m,'[data-action=choose]');
 await click(m,'[data-action=add][data-id=weekend]');
 await active(m,custom.title,3);
 await overflow(m);
 await shot(m,'custom',true);
 const cust=await get(m,'#csv','custom.csv');
 assert(cust.includes('"a,b","蘑菇,現採","香草""青醬""",1.5,g'));
 event('pass','phone reload, reduced viewport, typed decimal servings, long name, repeated item, escaped CSV');
 await file(m,'#importRecipe',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});
 await m.getByText('檔案格式有誤',{exact:false}).waitFor();
 await active(m,custom.title,3);
 await shot(m,'bad-recipe');
 await file(m,'#openWork',samples[0]);
 await m.getByText('請選擇完整',{exact:false}).waitFor();
 await active(m,custom.title,3);
 await file(m,'#openWork',path.join(target,'work.json'));
 await click(m,'button[value=cancel]');
 await active(m,custom.title,3);
 await file(m,'#openWork',path.join(target,'work.json'));
 await click(m,'button[value=open]');
 await m.locator('#current h3').getByText('香菇豆腐蛋花湯',{exact:true}).waitFor();
 await active(m,'香菇豆腐蛋花湯',1);
 await inside(m,'#servings');
 event('pass','invalid recipe and work file preserve data, cancel and confirm replacement');
 for(const width of [320,375,390,540,741,768,840,1024,1100,1160,1280,1440]){
  await p.setViewportSize({width,height:800});await overflow(p);
  if([741,1100].includes(width)) await shot(p,'width'+width);
 }
 await m.evaluate(()=>window.scrollTo(0,0));
 await shot(m,'restored320');
 const local=await make({width:390,height:844},true);
 await local.context().setOffline(true);
 await local.goto(require('node:url').pathToFileURL(path.resolve('site/index.html')).href);
 await click(local,'[data-action=sample][data-id=chicken-rice]');
 await active(local,'香菇雞肉炊飯',2);
 await click(local,'[data-action=more]');
 await click(local,'[data-action=remove]');
 await inside(local,'[data-action=undo]');
 await click(local,'[data-action=undo]');
 await active(local,'香菇雞肉炊飯',3);
 await local.reload();
 await active(local,'香菇雞肉炊飯',3);
 const single=await get(local,'#csv','local.csv');
 assert(single.includes('chicken-thigh,雞腿肉,去骨,360,g'));
 event('pass','standalone index.html file offline sample, remove last dish, visible undo, reload and actual CSV');
 const b=await make({width:375,height:680},true);
 await b.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}});
 await b.goto(url);
 await click(b,'[data-action=sample][data-id=egg-rice]');
 await b.getByText('無法自動儲存',{exact:false}).waitFor();
 await b.evaluate(()=>scrollTo(0,0));
 await shot(b,'storage-failure');
 const backup=JSON.parse(await get(b,'#exportWork','manual.json'));
 assert.equal(backup.active,'egg-rice');
 assert.equal(backup.plan[0].servings,2);
 event('pass','storage write failure visible, actual manual download preserved plan');
 const extra=await make({width:390,height:844},true);
 await extra.goto(url);
 const odd={id:'pair',title:'米飯雙拼',servings:3,ingredients:[
  {itemId:'first',name:'米飯',variant:'',quantity:0.1,unit:'g'},
  {itemId:'first',name:'米飯',variant:'',quantity:0.2,unit:'g'},
  {itemId:'second',name:'米飯',variant:'',quantity:1.5,unit:'g'},
  {itemId:'second',name:'米飯',variant:'',quantity:0.3,unit:'個'}
 ]};
 const pair={name:'pair.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(odd))};
 await file(extra,'#importRecipe',pair);
 await click(extra,'[data-id=pair][data-action=add]');
 assert.equal(await extra.locator('#cartRows label').count(),3);
 const distinct=await get(extra,'#csv','distinct.csv');
 assert.deepEqual(distinct.trim().split(/\r?\n/).slice(1),['first,米飯,,0.3,g','second,米飯,,1.5,g','second,米飯,,0.3,個']);
 await file(extra,'#importRecipe',pair);
 await extra.locator('#book [data-id=pair][data-action=activate]').waitFor();
 assert.equal(await extra.locator('#book .book-row:not(.examples *)').count(),1);
 await extra.locator('#servings').fill('0');
 await extra.keyboard.press('Enter');
 await active(extra,'米飯雙拼',3);
 event('pass','duplicate labels distinct by ID and unit, stable recipe reimport, 0.1 + 0.2, invalid servings recovered');
 event('browser-errors',errors);
 assert.deepEqual(errors,[]);
 event('pass','12 viewport widths, no external requests, no browser errors');
}
run().catch(e=>{event('failure',String(e.stack));process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close();await new Promise(ok=>app.close(ok));event('closed','Chromium and local HTTP server');
});
