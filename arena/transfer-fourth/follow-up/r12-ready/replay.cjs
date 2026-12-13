'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const output = path.join(__dirname, 'replayed');
const source = path.resolve('arena/transfer-fourth/follow-up/r12-correction/site');
const fixed = path.join(__dirname, 'site');
const input = 'arena/transfer-fourth/inputs/map-rounds/samples/round.json';
const sample = JSON.parse(fs.readFileSync(input));
const chrome = '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const save = (name, value) => fs.writeFileSync(path.join(output, name), JSON.stringify(value, null, 2) + '\n');
const mime = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png'};
const server = http.createServer((req, res) => {
  const [, phase, ...parts] = new URL(req.url, 'http://localhost').pathname.split('/');
  const file = path.join(phase === 'before' ? source : fixed, ...parts);
  fs.readFile(file, (error, data) => {
    if (error) return res.writeHead(404).end();
    res.writeHead(200, {'Content-Type':mime[path.extname(file)], 'Content-Length':data.length});
    res.end(data);
  });
});

// Observe the public DOM, real input events and image readiness. No application handler is replaced.
function observe() {
  const el = id => document.getElementById(id);
  const tick = () => Math.round(performance.now());
  const visible = node => !!node?.offsetWidth && getComputedStyle(node).visibility === 'visible';
  const image = () => document.querySelector('img.leaflet-image-layer');
  const first = ['import', 'export', 'add', 'home'];
  window.trace = {input:[], changes:[]};
  window.snapshot = () => ({
    ms:tick(), state:document.readyState, floorComplete:image()?.complete ?? null,
    controls:Object.fromEntries([...first, 'expand'].map(id => {
      const b = el(id);
      return [id, {visible:visible(b), disabled:b?.disabled, handler:typeof b?.onclick === 'function', opacity:b && getComputedStyle(b).opacity}];
    }))
  });
  function firstLayout() {
    if (!visible(el('import'))) return requestAnimationFrame(firstLayout);
    trace.firstLayout = snapshot();
  }
  requestAnimationFrame(firstLayout);
  for (const type of ['pointerdown','click','dblclick']) document.addEventListener(type, e => {
    const b = e.target.closest('button,input,.point-pin,#map');
    if (b) trace.input.push({type, ms:tick(), target:b.id || b.title || b.className, trusted:e.isTrusted,
      disabled:b.disabled, bound:typeof b.onclick === 'function', floorComplete:image()?.complete ?? null});
  }, true);
  new MutationObserver(records => {
    for (const {target} of records) if (first.includes(target.id)) {
      trace.changes.push({id:target.id, ms:tick(), disabled:target.disabled, bound:typeof target.onclick === 'function'});
    }
  }).observe(document, {attributes:true, attributeFilter:['disabled'], subtree:true});
  document.addEventListener('DOMContentLoaded', () => {trace.domReady=snapshot()});
  window.addEventListener('load', () => {trace.loaded=snapshot()});
}
async function trial(browser, phase, width, rate) {
  const mobile = width === 320, before = phase === 'before';
  const viewport = {width, height:mobile ? 480 : 900};
  const context = await browser.newContext({viewport, isMobile:mobile, hasTouch:mobile, acceptDownloads:true});
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const cdp = await context.newCDPSession(page);
  const network = {offline:false, latency:240, downloadThroughput:rate, uploadThroughput:85000};
  const folder = phase + '/' + width + '-' + rate;
  const dest = name => path.join(output, folder, name);
  fs.mkdirSync(dest('.'), {recursive:true});
  const log = {phase, viewport, network, folder, choosers:0, errors:[], downloads:[]};
  const shot = name => page.screenshot({path:dest(name+'.png')});
  const hit = async selector => {
    const b = await page.locator(selector).boundingBox();
    assert(b, selector+' has no visible box');
    const x=b.x+b.width/2, y=b.y+b.height/2;
    assert(await page.evaluate(([s,x,y])=>document.elementFromPoint(x,y)?.closest(s)!=null, [selector,x,y]), selector+' obscured');
    if (mobile) await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
  };
  page.on('filechooser', () => log.choosers++);
  page.on('pageerror', e => log.errors.push(String(e)));
  try {
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', network);
    await page.addInitScript(observe);
    const url='http://127.0.0.1:'+server.address().port+'/'+phase+'/index.html';
    await page.goto(url, {waitUntil:'commit'});
    await page.locator('#import').waitFor();
    if (rate === 55000) {
      log.condition = 'FCP + 350 ms';
      await page.waitForFunction(()=>performance.getEntriesByName('first-contentful-paint').length);
      await page.waitForTimeout(350);
    } else {
      log.condition = 'visible + 300 ms';
      await page.waitForTimeout(300);
    }
    log.early = await page.evaluate(()=>snapshot());
    await shot('early');
    await hit('#import');
    await shot('early-input');
    if (!before) for(const id of ['export','add','home']) await hit('#'+id);
    log.earlyChoosers = log.choosers;
    await page.waitForFunction(()=>!!window.trace.domReady);
    log.ready = await page.evaluate(()=>snapshot());
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), hit('#import')]);
    log.readyChoosers = log.choosers;
    const trace = await page.evaluate(()=>window.trace);
    const earlyInputs = trace.input.filter(e=>e.target==='import'&&!e.bound&&e.trusted);
    const firstInput = trace.input.find(e=>e.target==='import'&&e.bound&&e.trusted&&e.type==='click');
    assert.equal(log.earlyChoosers,0);
    assert.equal(log.readyChoosers,1);
    assert.equal(earlyInputs.filter(e=>e.type==='click').length, before?1:0);
    assert.equal(earlyInputs.filter(e=>e.type==='pointerdown').length, 1);
    assert.equal(firstInput.floorComplete,false);
    for (const id of ['import','export','add','home']) {
      for (const state of [trace.firstLayout,log.early]) {
        assert.equal(state.controls[id].visible,true);
        assert.equal(state.controls[id].disabled,!before);
        assert.equal(state.controls[id].handler,false);
      }
      assert.equal(log.ready.controls[id].disabled,false);
      assert.equal(log.ready.controls[id].handler,true);
      if (!before) {
        assert(trace.changes.some(c=>c.id===id&&!c.disabled&&c.bound));
        assert(trace.input.some(e=>e.target===id&&e.type==='pointerdown'&&e.trusted&&e.disabled));
        assert(!trace.input.some(e=>e.target===id&&e.type==='click'&&!e.bound));
      }
    }
    assert.equal(log.ready.controls.expand.visible,false);
    if (!before) {
      assert.equal(log.early.controls.expand.visible,false);
      await chooser.setFiles(path.resolve(input));
      await page.locator('.point-pin').last().waitFor();
      await workflow({page,cdp,hit,shot,dest,log,mobile,rate});
    } else {
      await chooser.setFiles([]);
      await page.waitForLoadState('load');
      await shot('ready');
    }
    assert.deepEqual(log.errors,[]);
    log.passed = true;
  } catch(e) {
    log.passed = false;
    log.error = e.stack;
    console.error(folder, e.message);
    await shot('stop');
  } finally {
    log.trace = await page.evaluate(()=>({
      ...window.trace, fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      resources:performance.getEntriesByType('resource').filter(r=>/\.(js|svg)$/.test(r.name)).map(r=>({name:r.name.split('/').at(-1),start:r.startTime,end:r.responseEnd}))
    }));
    save(folder+'/trace.json',log);
    await context.close();
  }
  console.log(folder,log.passed,log.trace.fcp,log.early?.ms,log.ready?.ms,log.trace.loaded?.ms,log.earlyChoosers,log.readyChoosers);
  return log;
}

async function workflow({page,cdp,hit,shot,dest,log,mobile,rate}) {
  const visible = s => page.locator(s).isVisible();
  async function download(label) {
    await hit('#export');
    assert(await visible('#transfer[open] #json'));
    const [d] = await Promise.all([page.waitForEvent('download'),hit('#json')]);
    const file = label+'.json';
    await d.saveAs(dest(file));
    log.downloads.push({file, suggestedFilename:d.suggestedFilename()});
    return JSON.parse(fs.readFileSync(dest(file)));
  }
  const imported = await download('imported');
  assert.deepEqual(imported,sample);
  log.firstExport = await page.evaluate(()=>trace.input.find(e=>e.target==='export'&&e.type==='click'));
  assert(log.firstExport.trusted && log.firstExport.bound);
  assert.equal(await visible('#expand'),mobile);
  assert.equal(await visible('#empty'),false);
  log.importPreserved = true;
  await page.waitForLoadState('load');
  await hit('#home');
  await shot('all');
  const order = rate===55000 ? [6,3,4,2,1,5] : [1,2,3,4,5,6];
  log.selections = [];
  const zoom = await page.evaluate(()=>venueMap.getZoom());
  assert.notEqual(zoom,sample.view.zoom);
  for (const number of order) {
    await hit('.point-pin[title^="'+number+' 號"]');
    const selected=await page.evaluate(()=>({
      marker:Number(document.querySelector('.point-pin.active b').textContent),
      row:Number(document.querySelector('#list .locate[aria-pressed=true] b').textContent),
      zoom:venueMap.getZoom(), ms:Math.round(performance.now())
    }));
    log.selections.push({number,...selected});
    assert.equal(selected.marker,number);
    assert.equal(selected.row,number);
    assert.equal(selected.zoom,zoom);
  }
  await page.waitForTimeout(450);
  const original = await download('selected');
  const index = order.at(-1)-1, target = sample.points[index];
  assert.equal(original.selectedId,target.id);
  assert.deepEqual(original.points,sample.points);
  assert.equal(original.view.zoom,zoom);
  await hit('#list li.active .edit');
  assert.equal(await page.locator('#name').inputValue(),target.name);
  assert.equal(await page.locator('#note').inputValue(),target.note);
  const note=target.note+'\n交班確認，請保留 "原位" 標記。';
  await hit('#note');
  assert(await page.locator('#note').evaluate(el=>el===document.activeElement));
  await page.keyboard.press('Control+a');
  await page.keyboard.insertText(note);
  await shot('editing');
  await hit('#save');
  assert.equal(await visible('#editor'),false);
  await shot('saved');
  const edited = await download('edited');
  const expected = structuredClone(original);
  expected.points[index].note = note;
  assert.deepEqual(edited,expected);
  log.onlyEdit = {id:target.id, path:'points['+index+'].note', prior:target.note, now:note};
  if (rate===55000) await adjacent({page,cdp,hit,visible,shot,mobile,log});
}
async function adjacent({page,cdp,hit,visible,shot,mobile,log}) {
  if (mobile) {
    await hit('#expand');
    assert.equal(await page.locator('#expand').getAttribute('aria-expanded'),'true');
    await hit('#expand');
    assert.equal(await page.locator('#expand').getAttribute('aria-expanded'),'false');
    await page.waitForTimeout(100);
  }
  await hit('#add');
  assert(await visible('#aim'));
  assert(await page.locator('#here').isEnabled());
  await hit('#clearPosition');
  assert.equal(await visible('#positionBar'),false);
  const map=await page.locator('#map').boundingBox();
  const x=Math.round(map.x+map.width*0.48), y=Math.round(map.y+map.height*0.63);
  const tap=(x,y)=>mobile ? page.touchscreen.tap(x,y) : page.mouse.click(x,y);
  await tap(map.x+10,y);
  assert(await visible('#positionBar'));
  assert(await page.locator('#here').isDisabled());
  await hit('#clearPosition');
  log.controls = {expand:mobile?'expanded & collapsed':'hidden',add:'position mode',inside:'enabled',outside:'disabled'};
  const plan=async()=>({...await page.locator('img.leaflet-image-layer').boundingBox(), zoom:await page.evaluate(()=>venueMap.getZoom())});
  await page.waitForTimeout(420);
  const states=log.map={before:await plan(),x,y};
  assert(await page.evaluate(([x,y])=>document.elementFromPoint(x,y).id==='map',[x,y]));
  if (mobile) {
    await tap(x,y);
    await page.waitForTimeout(70);
    await tap(x,y);
  } else await page.mouse.dblclick(x,y,{delay:50});
  await page.waitForTimeout(720);
  states.doubled=await plan();
  assert(states.doubled.width>states.before.width*1.25);
  if (mobile) {
    const dispatch=(type,px)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y}]});
    await dispatch('touchStart',x);
    for(let i=1;i<=10;i++) {
      await dispatch('touchMove',x+5*i);
      await page.waitForTimeout(22);
    }
    await page.waitForTimeout(180);
    await dispatch('touchEnd');
  } else {
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+92,y,{steps:12});
    await page.waitForTimeout(160);
    await page.mouse.up();
  }
  await page.waitForTimeout(550);
  states.drag=await plan();
  assert(states.drag.x-states.doubled.x>20);
  assert.equal(states.drag.zoom,states.doubled.zoom);
  for(let i=0;i<30&&!(await page.evaluate(()=>document.activeElement.id==='map'));i++) await page.keyboard.press('Tab');
  assert(await page.evaluate(()=>document.activeElement.id==='map'));
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(500);
  states.arrow=await plan();
  assert(states.drag.x-states.arrow.x>10);
  await page.keyboard.press('=');
  await page.waitForTimeout(550);
  states.keyZoom=await plan();
  assert(states.keyZoom.width>states.arrow.width*1.25);
  await shot('keyboard');
}

async function main() {
  const phases = process.argv.length > 2 ? process.argv.slice(2) : ['before','after'];
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({headless:true,executablePath:chrome,args:['--disable-gpu']});
    for (const phase of phases) {
      assert(['before','after'].includes(phase));
      for (const width of [1440,320]) for (const rate of [55000,165000]) {
        const result = await trial(browser,phase,width,rate);
        if (!result.passed) process.exitCode=1;
      }
    }
    const records = [];
    for (const phase of ['before','after']) for (const width of [1440,320]) for (const rate of [55000,165000]) {
      const name = phase+'/'+width+'-'+rate+'/trace.json';
      const file = path.join(output,name);
      if (!fs.existsSync(file)) continue;
      const a = JSON.parse(fs.readFileSync(file)), t=a.trace;
      const clicks=t.input.filter(e=>e.type==='click'&&e.trusted&&e.target==='import');
      records.push({phase, width, rate, passed:a.passed, trace:name,
        fcp:t.fcp, firstLayout:t.firstLayout?.ms, firstImportDisabled:t.firstLayout?.controls.import.disabled,
        earlyPointer:t.input.find(e=>e.target==='import'&&!e.bound&&e.type==='pointerdown')?.ms,
        unboundClick:clicks.find(e=>!e.bound)?.ms??null, earlyChoosers:a.earlyChoosers,
        ready:t.changes.find(c=>c.id==='import'&&!c.disabled)?.ms??t.domReady?.ms,
        importClick:clicks.find(e=>e.bound)?.ms, readyChoosers:a.readyChoosers, firstExport:a.firstExport?.ms,
        floor:t.resources.find(r=>r.name==='floor.svg')?.end, selected:a.selections?.map(s=>s.marker),
        onlyEdit:a.onlyEdit?.path, nativeDownloads:a.downloads.length, adjacent:a.map?!!a.map.keyZoom:undefined,
        error:a.error});
    }
    save('checks.json',{input,chrome,units:'navigation ms, download bytes/s',records});
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e); process.exitCode=1});

