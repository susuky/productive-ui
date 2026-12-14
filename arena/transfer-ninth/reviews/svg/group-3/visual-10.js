function R(name,role='button'){return page.getByRole(role,{name,exact:typeof name==='string'}).first()}
async function activate(loc,m='Enter'){if(mob){log('tap',await loc.ariaSnapshot());await loc.tap()}else{let i=0;while(!(await loc.evaluate(e=>e===document.activeElement))&&i++<36){await key('Tab');await page.waitForTimeout(18)}if(i>36)throw Error('tab cycle '+await loc.ariaSnapshot());await key(m)}await wait(390)}
const btn=name=>activate(R(name)),aria=async()=>console.log((await page.locator('body').ariaSnapshot()).slice(0,2000));
async function download(n){
 let loc=R(/download/i,'link');if(!await loc.isVisible())loc=R(/download/i);
 const d=page.waitForEvent('download',{timeout:7000}).catch(()=>null);await activate(loc);
 const dl=await d;if(!dl)throw Error('download missing');fs.mkdirSync(folder+'/'+n,{recursive:true});const fn=folder+'/'+n+'/'+dl.suggestedFilename();await dl.saveAs(fn);log('download',fn);return fn}
async function menu(which,value){if(await page.getByRole('combobox').first().isVisible()){const ix=value==='basic'?0:1,loc=page.getByRole('combobox').nth(ix);await activate(loc,'Space');await key('Home');for(let n=0;n<(ix?4:1);n++)await key('ArrowDown');await key('Enter');await wait(380);if(!(await loc.ariaSnapshot()).includes('"'+value+'" [selected]'))throw Error('dropdown');return}await btn(which);const item=R(value,'menuitemradio');if(await item.isVisible()){
if(mob)await activate(item);else{for(let i=0;i<15;i++){if(await item.evaluate(e=>e===document.activeElement)){await key('Enter');await wait(380);return}await key('ArrowDown');await page.waitForTimeout(55)}throw Error('menu navigation')}}else await btn(value)}
async function deliver(fn){ctx=await newCtx();await open(require('node:url').pathToFileURL(p.resolve(fn)).toString());await capture(4,'獨立工作階段直接開啟第二個實際下載檔，原始位置。')}
await btn(/character set: extended/);await aria()
