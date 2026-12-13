const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const http = require('node:http');
const {execFileSync}=require('node:child_process');
const base = path.resolve(__dirname, '..');
const sample = JSON.parse(fs.readFileSync('input/product/sample.json','utf8'));
const run = process.argv[2] || 'check';
const results = [];
const out = path.join(__dirname,run);
fs.mkdirSync(out,{recursive:true});
const log = (name,details='')=>{
  results.push({name,details});
  console.log(name,details);
  fs.writeFileSync(out+'/checks.json',JSON.stringify(results,null,2));
};
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json'};
let folder = 'site';
const server = http.createServer((req,res)=>{
  const name = req.url.replace('/studio/editor/','') || 'index.html';
  const filename = path.join(base,folder,name);
  if(!types[path.extname(name)] || !fs.existsSync(filename)) {res.writeHead(404).end();return}
  res.setHeader('Content-Type',types[path.extname(name)]);
  res.setHeader('Cache-Control','no-store');
  fs.createReadStream(filename).pipe(res);
});
let browser, origin, url, current;
const errors = [];
async function context(width,height){
  const mobile = width<800;
  const ctx = await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'en-US',deviceScaleFactor:1,acceptDownloads:true});
  await ctx.route('**/*',route=>{
    if(route.request().url().startsWith(origin+'/'))return route.continue();
    errors.push('outside '+route.request().url());
    return route.abort();
  });
  const page = current = await ctx.newPage();
  page.setDefaultTimeout(3500);
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(url);
  await page.waitForSelector('#paper [data-id]');
  const viewport = await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.language, navigator.maxTouchPoints>0]);
  assert.deepEqual(viewport,[width,height,1,'en-US',mobile]);
  const prefix = width+'x'+height;
  const shot = name=>page.screenshot({path:out+'/'+prefix+'-'+name+'.png'});
  const text = s=>page.locator(s).textContent();
  const tabTo = async selector=>{
    for(let i=0;i<55;i++) {
      if(await page.evaluate(s=>document.activeElement.matches(s),selector))return;
      await page.keyboard.press('Tab');
    }
    throw Error('Unreachable by Tab '+selector+' at '+await page.evaluate(()=>document.activeElement.outerHTML.slice(0,150)));
  };
  const press = async selector=>{
    if(mobile) await page.locator(selector).tap();
    else {
      await tabTo(selector);
      await page.keyboard.press('Enter');
    }
  };
  const field = async (name,value)=>{
    const selector = 'input[name="'+name+'"]';
    if(mobile)await page.locator(selector).tap();
    else await tabTo(selector);
    await page.keyboard.press('Control+a');
    await page.keyboard.type(String(value));
    await page.keyboard.press('Enter');
    assert.equal(await page.locator(selector).inputValue(),String(value));
  };
  const pick = async i=>{
    if(mobile) await press('#picker');
    await press('#list button:nth-child('+i+')');
  };
  const expect = async (number,x,other={})=>{
    assert.equal(await text('#number'),'#'+number);
    assert.equal(await page.locator('input[name=x]').inputValue(),String(x));
    for(const k of Object.keys(other))assert.equal(await page.locator('input[name="'+k+'"]').inputValue(),String(other[k]));
  };
  const layout = async ()=>{
    const dim = await page.evaluate(()=>{
      const box = document.querySelector('#paper').getBoundingClientRect();
      const selected = [...document.querySelectorAll('#edit input')].filter(f=>f.offsetHeight).map(f=>f.getBoundingClientRect().bottom);
      return {width:box.width,height:box.height,top:box.top,bottom:box.bottom,maxBottom:Math.max(...selected),overflow:document.documentElement.scrollWidth-innerWidth,scroll:scrollY};
    });
    assert(Math.abs(dim.width/dim.height-210/297)<0.001 && dim.width>100 && dim.top>=0 && dim.bottom<=height);
    assert(dim.maxBottom<=height && dim.overflow<=0 && dim.scroll===0,JSON.stringify(dim));
    return dim;
  };
  const saveFile = async (kind,label)=>{
    const done = page.waitForEvent('download');
    if(kind==='json')await press('summary');
    await press(kind==='json'?'#export':'#download');
    const d = await done;
    const file = out+'/'+prefix+'-'+label+'.'+kind;
    await d.saveAs(file);
    return file;
  };
  const load = async file=>{
    await press('summary');
    const chosen = page.waitForEvent('filechooser');
    await press('#import');
    const chooser = await chosen;
    await chooser.setFiles(file);
    await page.waitForFunction(expected=>{
      const toast = document.querySelector('#toast');
      return !toast.hidden && toast.textContent.includes(expected);
    },file.name==='bad.json'?'Choose a':'imported');
  };
  const reload=async()=>{await page.reload();await page.waitForSelector('#paper [data-id]')};
  return {ctx,page,press,text,field,pick,expect,layout,shot,prefix,saveFile,load,reload,mobile,viewport,tabTo};
}
async function test(width,height) {
  const p = await context(width,height);
  const {page,press,text,field,pick,expect,shot,layout,prefix,saveFile,load,reload,mobile,viewport}=p;
  await shot('initial');
  log(prefix+' viewport', {viewport,sheet:await layout()});
  await expect(1,12,{date:'2027-03-20'});
  assert.equal(await text('#status'),'Ready to print');
  await pick(2);
  await expect(2,108,{date:'2027-03-21'});
  await field('x',102);
  assert.equal(await text('#status'),'Ready to print');
  await field('x',101.9);
  assert.equal(await text('#status'),'2 flagged');
  assert.match(await text('#warning'),/Overlaps #1/);
  await field('x',38.5);
  await shot('overlap');
  await layout();
  await press('#status');
  assert.equal(await page.locator('#list button:visible').count(),2);
  await shot('flagged');
  await press('#list button:nth-child(2)');
  await press('#fix');
  await expect(2,102);
  assert.equal(await text('#status'),'Ready to print');
  if(mobile)await press('#undo'); else await page.keyboard.press('Control+z');
  await expect(2,38.5);
  assert.equal(await text('#status'),'2 flagged');
  await press('#fix');
  log(prefix+' same wording, legal edge, 0.1 mm intrusion, flagged filter, nearest move and undo passed');
  await field('x',103.5);
  await field('y',11.7);
  await field('width',80.2);
  await field('height',39.8);
  await field('rotation',-12.5);
  await press('#right');
  await expect(2,103.5,{rotation:77.5});
  await press('#left');
  await expect(2,103.5,{rotation:-12.5});
  if(mobile) await press('#moveMode');
  await press('[data-move=ArrowRight]');
  await expect(2,104.5);
  if(mobile) await press('#typeMode');
  await field('text','Open press');
  await field('date','2027-05-04');
  if(mobile) await press('#typeMode');
  const edits={x:104.5,y:11.7,width:80.2,height:39.8,rotation:-12.5,text:'Open press',date:'2027-05-04'};
  await expect(2,104.5,edits);
  await shot('edited');
  if(mobile){
    const cdp=await page.context().newCDPSession(page);
    const box = await page.locator('#paper').boundingBox();
    async function touch(type,x,y) {
      const touchPoints=type==='touchEnd' ? [] : [{x:box.x+x*box.width/210,y:box.y+y*box.height/297}];
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    }
    await touch('touchStart',42,84);
    await page.waitForTimeout(100);
    await touch('touchMove',56,95);
    await page.waitForTimeout(100);
    await touch('touchMove',65,115);
    await page.waitForTimeout(90);
    await touch('touchEnd');
    await page.waitForTimeout(450);
    await expect(3,35,{y:100});
    await press('#undo');
    await expect(3,12,{y:69});
    log(prefix+' native touch drag and single undo passed');
  }else{
    await p.tabTo('#list button:nth-child(2)');
    await page.keyboard.press('ArrowRight');
    await expect(2,105.5);
    await page.keyboard.press('Control+z');
    await expect(2,104.5);
    log(prefix+' arrow nudge and keyboard undo passed');
  }
  await press('#pages button:nth-child(2)');
  await pick(4);
  await field('x',2.6);
  await field('rotation',22.75);
  assert.match(await text('#warning'),/safe area/);
  await expect(4,2.6,{text:'Help desk',rotation:22.75});
  await shot('spare');
  if(mobile) await press('#save');else await page.keyboard.press('Control+s');
  assert.match(await text('#toast'),/Saved/);
  await reload();
  await expect(4,2.6,{text:'Help desk',rotation:22.75});
  assert.equal(await text('#pages [aria-pressed=true]'),'Spare');
  log(prefix+' geometry, quarter turns, wording, nudge, safe area, save and reload passed');
  const json = await saveFile('json','portable');
  const data = JSON.parse(fs.readFileSync(json));
  assert.equal(data.version,1);
  assert.equal(data.pages.length,2);
  assert.deepEqual(data.pages[0].stickers[1],{...sample.pages[0].stickers[1],...edits});
  assert.deepEqual(data.selection,{page:'p-spare',sticker:'desk'});
  const native = await saveFile('svg','spare');
  const xml = fs.readFileSync(native,'utf8');
  assert(xml.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297"'));
  assert(!/data-id|hatch|clipPath|dasharray|#253bd6|flagged|safe area/.test(xml));
  for(const s of data.pages[1].stickers){
    assert(xml.includes('translate('+s.x+' '+s.y+') rotate('+s.rotation+' '+s.width/2+' '+s.height/2+')'));
    assert(xml.includes(s.color)&&xml.includes('>'+s.text+'</text>'));
  }

  const pdf = out+'/'+prefix+'-spare.pdf';
  await page.pdf({path:pdf,preferCSSPageSize:true,printBackground:true});
  const info = execFileSync('pdfinfo',[pdf]).toString();
  const extracted=execFileSync('pdftotext',[pdf,'-']).toString();
  assert(/Pages:\s+1\b/.test(info));
  assert(/Page size:\s+59[45](\.\d+)? x 84[12]/.test(info),info);
  assert(/Welcome/.test(extracted)&&/Thank you/.test(extracted)&&!/Paperform|Studio pass|safe area|flagged/.test(extracted),extracted);
  await reload();
  await press('#print');
  const printSeen = await page.locator('#output svg').count();
  assert.equal(printSeen,1);
  log(prefix+' SVG and print', {printSeen,size:info.match(/Page size:.+/)[0],pages:1});
  const fresh = await context(width,height);
  await fresh.load(json);
  await fresh.expect(4,2.6,{rotation:22.75});
  assert.equal(await fresh.text('#pages [aria-pressed=true]'),'Spare');
  await fresh.press('#undo');
  await fresh.expect(1,12,{date:'2027-03-20'});
  await fresh.load(json);
  await fresh.expect(4,2.6,{rotation:22.75});
  await fresh.press('#save');
  await fresh.reload();
  await fresh.expect(4,2.6,{rotation:22.75});
  await fresh.press('#pages button:nth-child(1)');
  await fresh.pick(2);
  await fresh.expect(2,104.5,edits);
  await fresh.load({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  assert.match(await fresh.text('#toast'),/Choose a/);
  await fresh.expect(2,104.5,edits);
  await fresh.shot('bad-file');
  await fresh.load(path.join(base,'input/product/sample.json'));
  await fresh.expect(1,12,{text:'Studio pass'});
  await fresh.ctx.close();
  await p.ctx.close();
  log(prefix+' clean-context transfer, import undo, save, both pages, invalid file and v1 import passed');
}
async function stress(width,height) {
  const p=await context(width,height);
  const {page,field,press,pick,expect,shot,prefix,text,mobile,saveFile}=p;
  await field('x',108);
  await expect(1,108);
  await shot('coincident');
  if(mobile) {
    const box = await page.locator('#paper').boundingBox();
    const pt = (x,y)=>({x:box.x+x*box.width/210,y:box.y+y*box.height/297});
    const point=pt(153,37);
    await page.touchscreen.tap(point.x,point.y);
    await expect(2,108);
    await page.touchscreen.tap(point.x,point.y);
    await expect(1,108);
    await pick(1);
    const cdp=await page.context().newCDPSession(page);
    for(const [type,x] of [['touchStart',153],['touchMove',115],['touchMove',57],['touchEnd',57]]) {
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[pt(x,37)]});
      await page.waitForTimeout(105);
    }
    await expect(1,12);
    assert.equal(await text('#status'),'Ready to print');
    await shot('separated');
    await pick(2);
    await expect(2,108);
    log(prefix+' native touch cycle and drag of completely obscured label passed');
  }
  await press('#pages button:nth-child(2)');
  await pick(4);
  await field('x',2.6);
  await field('rotation',22.75);
  await press('#fix');
  await shot('fixed-rotated');
  assert.equal(await text('#status'),'Ready to print');
  assert.equal(await page.locator('input[name=rotation]').inputValue(),'22.75');
  await field('width',330);
  await press('#fix');
  assert.match(await text('#toast'),/No free spot/);
  assert.equal(await page.locator('input[name=width]').inputValue(),'330');
  await press('#undo');
  assert.equal(await page.locator('input[name=width]').inputValue(),'60');
  assert.equal(await text('#status'),'Ready to print');
  await pick(5);
  await press('#save');
  const svg=await saveFile('svg','fixed-new');
  folder='input/product';
  await p.reload();
  const legacy=await saveFile('svg','fixed-original');
  assert.equal(fs.readFileSync(svg,'utf8'),fs.readFileSync(legacy,'utf8'));
  folder='site';
  await p.reload();
  await p.expect(5,132);
  await p.ctx.close();
  log(prefix+' rotated Find space, impossible size, unchanged SVG compared with supplied editor passed');
}
async function upgrade() {
  folder='input/product';
  const p=await context(1440,900);
  await p.press('#pages button:nth-child(2)');
  await p.pick(5);
  await p.field('width',51.7);
  await p.field('rotation',13.2);
  await p.field('text','Original saved');
  await p.press('#save');
  folder='site';
  await p.reload();
  await p.expect(5,132,{width:51.7,rotation:13.2,text:'Original saved'});
  await p.shot('upgrade');
  await p.ctx.close();
  log('Same address old editor save → new editor reload passed');
}
(async()=>{
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  origin='http://127.0.0.1:'+server.address().port;
  url=origin+'/studio/editor/';
  browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--use-mock-keychain','--password-store=basic']});
  for(const f of (process.argv[3]==='stress' ? [()=>stress(320,480),()=>stress(390,640),()=>stress(1440,900)] : [()=>test(390,640),()=>test(320,480),()=>test(1440,900),upgrade])) {
    try{await f()}catch(err){
      log('FAILED',err.stack);
      if(current&&!current.isClosed())await current.screenshot({path:out+'/failed-'+results.length+'.png'});
      process.exitCode=1;
    }
  }
  log('Page errors and outside requests',errors);
  if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()});
