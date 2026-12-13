const {deepStrictEqual:eq,ok}=require('node:assert'),fs=require('fs');
const source=require('../input/samples/round.json');
const out=path=>'output/'+path;
const errors=[],external=[];
require('./testbase.cjs')(async(browser,url)=>{
 async function fresh(touch=false){
   const ctx=await browser.newContext({hasTouch:touch,viewport:touch?{width:375,height:615}:{width:1366,height:800}});
   const pg=await ctx.newPage();pg.setDefaultTimeout(2200);
   pg.on('pageerror',e=>errors.push(e.message));
   await pg.route('**/*',route=>{
     if(route.request().url().startsWith(url))route.continue();else{external.push(route.request().url());route.abort()}
   });
   await pg.goto(url);return pg;
 }
 const click=(s)=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v);
 const active=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.className);
 const map=()=>p.evaluate(()=>{const c=venueMap.getCenter();return {center:[c.lat,c.lng],zoom:venueMap.getZoom(),layer:document.querySelector('.leaflet-image-layer').src.endsWith('zones.svg')?'分區圖':'平面圖'}});
 async function send(file){
   const chooser=p.waitForEvent('filechooser');await click('#import');await (await chooser).setFiles(file);
   await p.locator('#message').waitFor();
 }
 async function get(name,format='json'){
   await click('#export');
   const download=p.waitForEvent('download');
   await click('#'+format);
   const path=out(name+'.'+format);
   await (await download).saveAs(path);
   const raw=fs.readFileSync(path,'utf8');
   return format==='json'?JSON.parse(raw):raw;
 }
 let p=await fresh();
 console.log('keyboard entry');
 for(let i=0;i<3;i++){await p.keyboard.press('Tab');console.log(await active())}
 eq(await active(),'map');
 const full=await map();await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
 ok(full.center[1]<(await map()).center[1]);await p.keyboard.press('+');await p.waitForTimeout(350);
 ok(full.zoom<(await map()).zoom);
 await click('#home');eq(await map(),full);
 await p.locator('.leaflet-control-layers label').nth(1).click();
 eq((await map()).layer,'分區圖');
 await p.keyboard.press('Enter');
 if(await active()!=='name'){await p.locator('#map').focus();await p.keyboard.press('Enter')}
 eq(await active(),'name');
 await p.keyboard.insertText('巡樓 甲');
 await p.keyboard.press('Tab');eq(await active(),'note');
 await p.keyboard.insertText('檢查\n先開燈');
 await p.keyboard.press('Tab');eq(await active(),'x');
 await fill('#x','invalid');await p.keyboard.press('Enter');eq(await active(),'x');
 ok(await p.locator('#problem').textContent());
 await fill('#x','21.56789123');await fill('#y','59.12345');
 await p.reload();eq(await p.locator('#x').inputValue(),'21.56789123');eq(await p.locator('#note').inputValue(),'檢查\n先開燈');
 await p.keyboard.press('Enter');eq(await active(),'inspect');
 await p.keyboard.press('Tab');eq(await active(),'toggle');
 await p.keyboard.press('Space');eq(await active(),'toggle');
 const initial=await get('created');
 eq(initial.points[0],{id:initial.points[0].id,name:'巡樓 甲',x:21.56789123,y:59.12345,note:'檢查\n先開燈',done:true});
 console.log('keyboard edit + map movement + precise local draft + toggle OK');
 await send({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"oops":')});
 eq(await p.locator('#msgTitle').textContent(),'匯入失敗');await click('#apply');
 eq(await get('failed-import'),initial);
 await send('input/samples/round.json');await p.keyboard.press('Escape');eq(await get('cancel-import'),initial);
 await send('input/samples/round.json');await click('#apply');
 eq(await map(),source.view);eq(await get('sample-in'),source);
 await p.reload();eq(await map(),source.view);eq(await get('reopened'),source);
 eq(await p.locator('.selected').getAttribute('data-id'),'stand-b');
 for(const id of ['stand-a','stand-b','stand-a']){
   await click('.point-marker[data-id="'+id+'"]');
   eq(await p.locator('.selected').getAttribute('data-id'),id);
 }
 console.log('invalid file immunity, cancel, import, intact reload, distinct close marks OK');
 await click('.delete');
 await click('.edit');
 const note='明天測試, "A-12"\n共用展示架，勿移動 🌿\n  第三行  ';
 await fill('#note',note);await fill('#name','入口');await fill('#x','355.62512345');
 await click('#done');await click('#save');
 await p.reload();await click('#undo');
 const revised=await get('undo');const expected=structuredClone(source);
 Object.assign(expected.points[3],{name:'入口',x:355.62512345,note,done:true});
 expected.selectedId='stand-a';eq(revised,expected);
 console.log('delete, neighbor edit, reload and undo with correct order OK');
 await click('.record[data-id="east-entry"] .inspect');
 await p.locator('.leaflet-control-layers label').nth(1).click();
 await p.locator('.leaflet-control-zoom-in').click();await p.waitForTimeout(300);
 const final=await get('handoff');eq(final.view,await map());eq(final.view.layer,'分區圖');eq(final.selectedId,'east-entry');
 await get('handoff','csv');await p.context().close();
 p=await fresh(true);
 await send(out('handoff.json'));await p.locator('#apply').tap();
 eq(await map(),final.view);eq(await get('received'),final);
 await p.locator('.selected .toggle').tap();
 await p.locator('#home').tap();await p.waitForTimeout(200);
 await p.screenshot({path:out('touchHome.jpg'),quality:78});
 const box=await p.locator('#map').boundingBox();
 await p.touchscreen.tap(box.width/2,box.y+box.height*.7);
 console.log('coordinate',await p.locator('#position').textContent());
 ok(await p.locator('#location').isVisible());await p.locator('#createHere').tap();
 await fill('#name','手機交班');await fill('#note','接手後巡查');
 await p.setViewportSize({width:375,height:330});await p.locator('#note').focus();
 await p.screenshot({path:out('short.jpg'),quality:78});
 const save=await p.locator('#save').boundingBox();ok(save.y+save.height<=330);
 await p.touchscreen.tap(save.x+5,save.y+save.height/2);
 eq(await active(),'inspect');
 await p.setViewportSize({width:375,height:615});await p.waitForTimeout(180);
 const more=await get('continued');
 eq(more.points.length,7);eq(more.points[1].done,false);eq(more.points[6].name,'手機交班');
 await p.context().close();p=await fresh();
 await send(out('continued.json'));await click('#apply');
 eq(await get('again'),more);await click('.selected .toggle');
 eq(await p.locator('.selected .toggle').getAttribute('aria-checked'),'true');
 eq(external,[]);eq(errors,[]);
 console.log('touch add, reduced viewport, second fresh handoff and completion OK; no external requests/page errors');
});
