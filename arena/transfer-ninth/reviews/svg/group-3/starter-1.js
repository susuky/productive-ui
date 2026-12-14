function R(name,role='button'){return page.getByRole(role,{name,exact:typeof name==='string'}).first()}
async function activate(loc,m='Enter'){log('control',await loc.ariaSnapshot());if(mob){log('tap',await loc.ariaSnapshot());await loc.tap()}else{let i=0;while(!(await loc.evaluate(e=>e===document.activeElement))&&i++<36){await key('Tab');await page.waitForTimeout(8)}if(i>36)throw Error('tab cycle '+await loc.ariaSnapshot());await key(m)}await wait(mob?370:130)}
const btn=name=>activate(R(name)),aria=async()=>console.log((await page.locator('body').ariaSnapshot()).slice(0,2000));
async function download(n){
 let loc=R(/download/i,'link');if(!await loc.isVisible())loc=R(/download/i);
 const d=page.waitForEvent('download',{timeout:7000}).catch(()=>null);await activate(loc);
 const dl=await d;if(!dl)throw Error('download missing');fs.mkdirSync(folder+'/'+n,{recursive:true});const fn=folder+'/'+n+'/'+dl.suggestedFilename();await dl.saveAs(fn);log('download',fn);return fn}
async function menu(which,value){if(await page.getByRole('combobox').first().isVisible()){const ix=value==='basic'?0:1,loc=page.getByRole('combobox').nth(ix);await activate(loc,'Space');await key('Home');for(let n=0;n<(ix?4:1);n++)await key('ArrowDown');await key('Enter');await wait(380);if(!(await loc.ariaSnapshot()).includes('"'+value+'" [selected]'))throw Error('dropdown');return}await btn(which);const item=R(value,'menuitemradio');if(await item.isVisible()){
if(mob)await activate(item);else{for(let i=0;i<15;i++){if(await item.evaluate(e=>e===document.activeElement)){await key('Enter');await wait(380);return}await key('ArrowDown');await page.waitForTimeout(55)}throw Error('menu navigation')}}else await btn(value)}
async function deliver(fn){ctx=await newCtx();await open(require('node:url').pathToFileURL(p.resolve(fn)).toString());await capture(4,'獨立工作階段直接開啟第二個實際下載檔，原始位置。')}

const textFile=(name,t)=>fs.writeFileSync(folder+'/'+name+'.txt',t),snap=(name)=>shot(folder+'/'+name),readClip=async()=>await page.evaluate(()=>navigator.clipboard.readText());
async function preview(){let l=R(/preview text|^\[preview\]$/i);await activate(l)}
async function txtLoc(){for(const loc of [page.getByTestId('export-text'),page.locator('pre').first(),R(/text preview/i,'region')])if(await loc.isVisible())return loc;return null}
async function txt(n,copy=false){let l=await txtLoc();if(!l){if(await R('Text export').isVisible())await btn('Text export');else if(await R('1:1').isVisible()&&await R('SVG preview').isVisible())await activate(page.getByRole('button',{name:'text',exact:true}).last());l=await txtLoc();if(!l){await preview();l=await txtLoc()}}
 if(!l)throw Error('native preview unavailable '+n);const v=await l.innerText();textFile(n,v);log('read preview',n,v.length);console.log(n,v.length,JSON.stringify(v.split('\n')[2]));if(copy){await btn(/copy.*(text|clipboard)/i);await wait(200);const t=await readClip();textFile(n+'-clipboard',t);console.log('copied',t===v)}return v}
async function undo(re=false){if(mob)await btn(re?'[redo]':'[undo]');else await key(re?'Control+Shift+z':'Control+z');await wait(260)}
async function svg(n){let l=page.getByRole('img').first();if(!await l.isVisible())await btn(/svg/i);await wait(n==='S05-extended'||n==='S09-basic'?1600:450);if(!await l.isVisible())throw Error('preview missing');
let rows=await page.locator('svg:visible text:visible').allTextContents();put(folder+'/'+n+'-preview.json',{at:stamp(),rows,preview:await l.ariaSnapshot(),viewport:await vp()});await snap(n+'-preview');return await download(n)}
async function canvasKeys(){let j=0;while(!(await page.evaluate(()=>document.activeElement===document.body))&&j++<22){await key('Tab');await page.waitForTimeout(20)}log('keyboard focus at page',await page.evaluate(()=>document.activeElement===document.body));}
async function readback(n,detail=false,stem='readback'){const file=meta.actions.filter(a=>a[1]==='download'&&a[2].includes('/'+n+'/')).at(-1)?.[2];if(!file)throw Error('missing file '+n);log('receive',file,detail);await require('./receive.cjs')(br,file,view,detail,stem);await page.bringToFront()}
async function full(n){await txt(n);await svg(n);await readback(n)}
async function mark(){await btn('text');await tap(80,256);await type('X7');await key('Enter');await wait(400)}
async function canvasFocus(){if(!mob){await btn('select');await tap(355,512)}}
async function list(){await btn('files');console.log((await page.locator('body').ariaSnapshot()).slice(-700))}

async function receiveStarter(a,w){
 alias=a;mob=w!==1440;view={width:w,height:({1440:900,390:640,320:480})[w]};const suffix=alias+'/'+w+'x'+view.height;const source='functional/'+suffix+'/S12-share.txt',link=fs.readFileSync(source,'utf8');orig=new URL(link).origin;const originalPath=orig+'/blind/svg/original/asciiflow-original-site/index.html'+link.slice(link.indexOf('#'));folder='starter-receiver/'+suffix;fs.mkdirSync(folder,{recursive:true});
 meta={alias,startedAt:stamp(),configuredViewport:view,isMobile:mob,hasTouch:mob,actualViewport:null,shareFile:source,share:link,originalPath,actions:[],origin:orig};ctx=await newCtx();await open(originalPath);await wait(3550);meta.actualViewport=await vp();save();await snap('received');await btn('export');const r=await txt('received');await btn('export');await btn('fork & edit');await btn('fork');await wait(500);await btn('export');const f=await txt('fork');await btn('export');await mark();await btn('export');const changed=await txt('recipient-change');await snap('recipient-change');meta.finishedAt=stamp();save();await ctx.close();console.log('starter',suffix,r===f,changed.includes('X7'))
}
for(const a of ['Z34','Z32','Z05','Z22'])for(const w of [1440,390,320]){
const h=({1440:900,390:640,320:480})[w],prefix='functional/'+a+'/'+w+'x'+h;let sleep=0;
while(!fs.existsSync(prefix+'/S12-recipient-change.txt')){if(sleep++>=900)throw Error('not yet completed '+prefix);await new Promise(r=>setTimeout(r,1000))}
try{await receiveStarter(a,w)}catch(e){console.log('starter issue',a,w,e.message);if(page&&!page.isClosed())await snap('blocked');if(ctx)await ctx.close()}
}
