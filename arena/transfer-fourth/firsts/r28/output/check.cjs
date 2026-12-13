const {chromium}=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const sample=JSON.parse(fs.readFileSync('input/samples/round.json','utf8'));
const failures=[], external=[];
const types = {html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',json:'application/json'};
const server=http.createServer((req,res)=>{
  const url=req.url.replace('/venue/offline/','')||'index.html';
  if(!/^[\w/.-]+$/.test(url)||url.includes('..')){res.writeHead(404).end();return;}
  fs.readFile('site/'+url,(e,data)=>{
    if(e)res.writeHead(404).end();else res.writeHead(200,{'Content-Type':types[url.split('.').pop()]}).end(data);
  });
});
let browser,base;
const pass=msg=>console.log('PASS',msg);
async function contextPage(mobile=false,w=390,h=844) {
  const page=await browser.newPage({viewport:mobile?{width:w,height:h}:{width:1366,height:768},isMobile:mobile,hasTouch:mobile,locale:'zh-TW',acceptDownloads:true});
  page.on('pageerror',e=>failures.push(e.message));
  page.on('console',m=>{if(m.type()==='error') failures.push(m.text())});
  await page.route('**/*',route=>{
    if(route.request().url().startsWith(base))return route.continue();
    external.push(route.request().url());return route.abort();
  });
  page.setDefaultTimeout(3500);
  await page.goto(base);
  await page.waitForSelector('#map.leaflet-container');
  await page.waitForTimeout(120);
  return page;
}
async function shot(p,name) {
  await p.waitForTimeout(200);
  await p.screenshot({path:'output/'+name+'.png'});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
}
async function download(p,type,tag) {
  const [file]=await Promise.all([p.waitForEvent('download'),p.click(type==='json'?'#export':'#csv')]);
  const path='output/'+tag+'.'+type;
  await file.saveAs(path);
  const text=fs.readFileSync(path,'utf8');
  return type==='json'?JSON.parse(text):text;
}
async function upload(p,file) {
  const [picker]=await Promise.all([p.waitForEvent('filechooser'),p.click('#import')]);
  await picker.setFiles(file);
  await p.waitForTimeout(150);
}
async function view(p) {
  return p.evaluate(()=>({center:[venueMap.getCenter().lat,venueMap.getCenter().lng],zoom:venueMap.getZoom(),layer:document.querySelector('.leaflet-control-layers-selector:checked').nextElementSibling.textContent.trim()}));
}
async function desktop() {
  const p=await contextPage();
  assert.equal(await p.evaluate(()=>venueMap.options.crs===L.CRS.Simple&&L.version==='1.9.4'),true);
  assert.match(await p.locator('.leaflet-control-attribution').innerText(),/Venue plan · Productive UI/);
  await upload(p,'input/samples/round.json');
  await p.waitForSelector('.record');
  assert.equal(await p.locator('.record').count(),6);
  assert.equal(await p.locator('.pin').count(),6);
  assert.equal(await p.locator('.entry.active .number').innerText(),'04');
  assert.deepEqual(await view(p),sample.view);
  assert.deepEqual(await download(p,'json','sample-roundtrip'),sample);
  pass('Leaflet 1.9.4 Simple, attribution, JSON file chooser + exported sample exact equality, view, selection, 6 markers');
  await p.waitForTimeout(570);
  await shot(p,'imported');
  for(const id of ['03','04']){
    const marker=p.locator('.pin').filter({hasText:id});
    await marker.click();
    assert.equal(await p.inputValue('#note'),sample.points[Number(id)-1].note);
    await p.click('#cancel');
  }
  pass('Both A-12 marker hit targets open their own records');
  await p.click('#home');
  await p.waitForTimeout(320);
  await shot(p,'plan');
  await p.locator('.record').nth(1).click();
  assert.equal(await p.inputValue('#note'),'東側讀卡機');
  await p.click('#cancel');
  await p.locator('.record').first().click();
  assert.equal(await p.inputValue('#note'),'西側門片\n先檢查下緣');
  await p.fill('#x','89.3097531');
  await p.fill('#y','289.14357737');
  await p.fill('#note','第一行，🌿\n"第二行", 位置\n第三行');
  await p.fill('#name','入口 "A",西');
  await p.check('#done');
  await shot(p,'edit');
  await p.click('#save');
  const after=await download(p,'json','edited');
  assert.deepEqual(after.points[0],{id:'west-entry',x:89.3097531,y:289.14357737,name:'入口 "A",西',done:true,note:'第一行，🌿\n"第二行", 位置\n第三行'});
  assert.deepEqual(after.points.slice(1),sample.points.slice(1));
  pass('Both duplicate-name records independent; exact decimals, quotes, emoji, multiline note, completion');
  await p.locator('.record').nth(2).click();
  await p.click('#delete');
  const deleted=await download(p,'json','deleted');
  assert.deepEqual(deleted.points,after.points.filter(o=>o.id!=='stand-a'));
  await p.click('#undo');
  assert.deepEqual((await download(p,'json','restored')).points,after.points);
  pass('Delete and undo preserve IDs, neighbours and order');
  await p.locator('.tick input').nth(3).check();
  await p.check('#pending');
  assert.equal(await p.locator('.record').count(),2);
  const csv=await download(p,'csv','all-points');
  assert.ok(csv.startsWith('id,name,x,y,note,done\r\n'));
  assert.ok(csv.includes('stand-b') && csv.includes('""第二行""'));
  await download(p,'json','csv-match');
  await p.uncheck('#pending');
  pass('Quick completion, pending filter, CSV includes filtered rows with doubled quotes');
  await p.click('#add');
  const rect=await p.locator('#map').boundingBox();
  const xy={x:Math.round(rect.width*.54),y:Math.round(rect.height*.52)};
  await p.evaluate(()=>venueMap.once('click',evt=>window.lastPoint=[evt.latlng.lng,evt.latlng.lat]));
  await p.locator('#map').click({position:xy});
  const coords=await p.evaluate(()=>window.lastPoint);
  assert.ok(Math.abs(Number(await p.inputValue('#x'))-coords[0])<.000001);
  assert.ok(Math.abs(Number(await p.inputValue('#y'))-coords[1])<.000001);
  await p.fill('#name','新巡點');
  await p.fill('#x','900.25');
  await p.click('#save');
  assert.ok(await p.isVisible('#editor'));
  await p.fill('#x','420.8125');
  await p.fill('#note','這是新增的巡點');
  await p.click('#save');
  assert.equal(await p.locator('.record').count(),7);
  pass('Add via map, Y-up position shown, invalid coordinates rejected');
  await p.locator('.leaflet-control-layers-selector').nth(1).click();
  await p.click('.leaflet-control-zoom-in');
  await p.waitForTimeout(430);
  await p.locator('#map').focus();
  const before=await view(p);
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(480);
  const move=await view(p);
  assert.notDeepEqual(move.center,before.center);
  assert.equal(move.layer,'分區圖');
  await p.mouse.move(rect.x+rect.width*.56,rect.y+rect.height*.48);
  await p.mouse.down();
  await p.mouse.move(rect.x+rect.width*.46,rect.y+rect.height*.54,{steps:16});
  await p.mouse.up();
  await p.waitForTimeout(850);
  assert.notDeepEqual((await view(p)).center,move.center);
  const payload=await download(p,'json','handoff');
  assert.deepEqual(payload.view,await view(p));
  assert.equal(payload.selectedId,payload.points[6].id);
  await p.reload();
  await p.waitForTimeout(300);
  assert.deepEqual(await download(p,'json','reloaded'),payload);
  assert.deepEqual(await view(p),payload.view);
  pass('Layer switch, zoom control, Home, keyboard + mouse pan, local reload exact equality');
  await upload(p,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});
  assert.match(await p.innerText('#message'),/JSON/);
  assert.deepEqual(await download(p,'json','after-error'),payload);
  await upload(p,'input/samples/round.json');
  await p.click('#decline');
  assert.deepEqual(await download(p,'json','cancelled'),payload);
  pass('Broken JSON and cancelled replacement preserve prior work');
  await p.close();
  const q=await contextPage();
  assert.equal(await q.locator('.record').count(),0);
  await upload(q,'output/handoff.json');
  assert.deepEqual(await view(q),payload.view);
  assert.deepEqual(await download(q,'json','received'),payload);
  await q.locator('.record').nth(6).click();
  await q.check('#done');
  await q.click('#save');
  assert.equal((await download(q,'json','continued')).points[6].done,true);
  pass('Fresh context import of downloaded handoff, exact view and all data, continued editing');
  await q.close();
}
async function extra() {
  const p=await contextPage();
  const initial=await view(p);
  await p.locator('#map').dblclick();
  await p.waitForTimeout(430);
  assert.ok((await view(p)).zoom>initial.zoom);
  assert.equal(await p.isVisible('#editor'),false);
  await p.click('#home');
  await p.waitForTimeout(450);
  await p.click('#sample');
  await p.waitForSelector('.record');
  await p.locator('.pin').filter({hasText:'04'}).focus();
  await p.keyboard.press('Enter');
  await p.waitForSelector('#editor');
  assert.equal(await p.inputValue('#note'),'共用展示架，勿移動');
  await p.fill('#name','新的名字');
  await p.locator('.record').nth(4).click();
  await p.click('#decline');
  assert.equal(await p.inputValue('#name'),'新的名字');
  await p.click('#cancel');
  await p.check('#pending');
  assert.equal(await p.locator('.pin').count(),4);
  const invalid=structuredClone(sample);
  invalid.points[1].id=invalid.points[0].id;
  await upload(p,{name:'duplicates.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
  assert.match(await p.innerText('#message'),/第 2 筆/);
  assert.deepEqual(await download(p,'json','after-duplicate'),sample);
  pass('Double-click zoom, sample action, keyboard marker, unsaved edits, filter map, invalid duplicate-ID file');
  await p.close();
}
async function mobile(){
  const p=await contextPage(true);
  await p.tap('#add');
  await p.locator('#map').tap();
  await p.waitForSelector('#editor');
  await p.fill('#name','入口');
  await p.fill('#note','行動裝置\n交接事項');
  await p.fill('#x','421.00001');
  await p.fill('#y','280.06');
  await shot(p,'mobile-new');
  await p.tap('#save');
  await p.locator('.record').first().tap();
  await p.check('#done');
  await p.tap('#save');
  assert.equal((await download(p,'json','mobile')).points[0].done,true);
  await upload(p,'input/samples/round.json');
  await p.tap('#accept');
  await p.tap('#home');
  await p.waitForTimeout(380);
  await shot(p,'mobile-list');
  for (const id of ['03','04']) {
    await p.locator('.pin').filter({hasText:id}).tap();
    assert.equal(await p.inputValue('#note'),sample.points[Number(id)-1].note);
    await p.tap('#cancel');
    await p.waitForTimeout(150);
  }
  await p.locator('.record').nth(3).tap();
  await p.tap('#delete');
  await p.tap('#undo');
  assert.deepEqual((await download(p,'json','mobile-restored')).points,sample.points);
  await p.setViewportSize({width:320,height:568});
  await p.locator('.record').nth(4).tap();
  await p.fill('#note','測試'.repeat(100));
  await shot(p,'mobile-small');
  await p.tap('#save');
  await p.waitForTimeout(300);
  await shot(p,'mobile-small-list');
  assert.equal((await download(p,'json','mobile-small')).points[4].note,'測試'.repeat(100));
  pass('Touch add, edit, replace, marker selection, undo on 390x844; 320x568 long notes');
  await p.close();
}
(async()=>{
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    base='http://127.0.0.1:'+server.address().port+'/venue/offline/';
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    if(process.argv[2]!=='mobile')await desktop();
    if(process.argv[2]!=='desktop')await mobile();
    await extra();
    assert.deepEqual(external,[]);
    assert.deepEqual(failures,[]);
    pass('No off-origin requests or browser errors');
  }catch(err){console.error(err,failures,external);process.exitCode=1}
  finally{
    if (browser) await browser.close();
    server.close();
  }
})()
