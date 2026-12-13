import {run,fs,assert} from './host.mjs';
const prefix='output/'+(process.argv[2]||'walk');
const sample=JSON.parse(fs.readFileSync('input/product/sample.json'));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const active=p=>p.locator('#list button[aria-pressed=true]').innerText();
const field=(p,name)=>p.locator('input[name='+name+']');
const value=(p,name)=>field(p,name).inputValue();
const change=async (p,name,n)=>{
 const f=field(p,name);
 await f.fill(String(n));await f.press('Enter');
 assert.equal(await f.inputValue(),String(n));
};
async function exportAs(p,id,path) {
 const promise=p.waitForEvent('download');
 await p.locator('#'+id).click();
 const file=await promise;await file.saveAs(path);
 return fs.readFileSync(path,'utf8');
}
async function openFile(p,path){
 await p.locator('summary').click();
 const chooser=p.waitForEvent('filechooser');
 await p.locator('#import').click();
 await (await chooser).setFiles(path);
 await p.locator('#toast').waitFor({state:'visible'});
}
async function checkFrame(p,w,h){
 const data=await p.evaluate(()=>['#paper','#warning','#identity','#pages','#undo','[name=x]','[name=width]','[name=rotation]'].map(selector=>{
   const el=document.querySelector(selector),rect=el.getBoundingClientRect();
   return {selector,x:rect.x,y:rect.y,end:rect.right,bottom:rect.bottom,visible:rect.width>0&&rect.height>0};
 }));
 for (const box of data) assert(box.visible&&box.x>=0&&box.y>=0&&box.end<=w+1&&box.bottom<=h+1,JSON.stringify(box));
 const doc=await p.evaluate(()=>[document.documentElement.scrollWidth,scrollY,innerWidth,innerHeight]);
 assert.deepEqual(doc,[w,0,w,h]);
}
await run(async client=>{
 let p;
 try{
 for (const [w,h] of [[320,480],[390,640],[1440,900]]) {
   p=await client(w,h);
   const go=async sel=>{const el=typeof sel==='string'?p.locator(sel):sel;return w<700?el.tap():el.click()};
   await checkFrame(p,w,h);
   assert.equal(await p.locator('#list button').count(),9);
   assert.equal(await p.locator('#pages button').count(),2);
   await go('#issues');assert.match(await active(p),/Host/);
   assert.match(await p.locator('#warning').innerText(),/3 mm gap to #4/);
   await go('#warning button');assert.match(await active(p),/Crew/);
   assert.equal(await p.locator('#warning button').count(),2);
   await checkFrame(p,w,h);
   await go('#paper [data-id=studio-21]');assert.match(await active(p),/2027-03-21/);
   await change(p,'x',94);
   assert.match(await p.locator('#warning').innerText(),/Overlaps #1/);
   assert.match(await p.locator('#warning').innerText(),/2027-03-20/);
   assert.equal(await p.locator('#paper clipPath').count(),1);
   await checkFrame(p,w,h);
   await go('#warning button');assert.match(await active(p),/2027-03-20/);
   assert.equal(await value(p,'x'),'12');
   await go('#warning button');assert.match(await active(p),/2027-03-21/);
   await go('#undo');assert.equal(await value(p,'x'),'108');
   await change(p,'x',102);assert.match(await p.locator('#warning').innerText(),/Edge to edge/);
   await go('#nudge button:last-child');assert.equal(await value(p,'x'),'103');
   assert.match(await p.locator('#warning').innerText(),/1 mm gap/);
   await change(p,'width',88.125);await change(p,'height',47.75);
   await change(p,'rotation',13.5);await change(p,'y',3.125);
   assert.match(await p.locator('#warning').innerText(),/Outside 5 mm/);
   await go('#right');assert.equal(await value(p,'rotation'),'103.5');
   await go('#left');assert.equal(await value(p,'rotation'),'13.5');
   await go('#undo');assert.equal(await value(p,'rotation'),'103.5');
   await go('#undo');assert.equal(await value(p,'rotation'),'13.5');
   await p.screenshot({path:prefix+'-'+w+'-edge.png'});
   await checkFrame(p,w,h);
   await go('#save');
   await p.reload();await p.waitForSelector('#paper [data-id]');
   assert.match(await active(p),/2027-03-21/);
   for(const [name,n] of Object.entries({x:103,y:3.125,width:88.125,height:47.75,rotation:13.5}))assert.equal(await value(p,name),String(n));
   await go(p.locator('#pages button').nth(1));
   await go('#paper [data-id=staff]');assert.match(await active(p),/Volunteer/);
   await p.reload();await p.waitForSelector('#paper [data-id]');assert.match(await active(p),/Volunteer/);
   if(w<700)await go('#toggle');
   await change(p,'text','Welcome');await change(p,'date','2028-04-18');
   if(w<700)await go('#toggle');
   await change(p,'x',116.25);await change(p,'rotation',23.75);
   await checkFrame(p,w,h);
   await go('#save');await go('summary');
   const handed=JSON.parse(await exportAs(p,'export',prefix+'-'+w+'.json'));
   assert.deepEqual(handed.selection,{page:'p-spare',sticker:'staff'});
   const expected=structuredClone(sample);
   Object.assign(expected.pages[0].stickers[1],{x:103,y:3.125,width:88.125,height:47.75,rotation:13.5});
   Object.assign(expected.pages[1].stickers[4],{x:116.25,rotation:23.75,text:'Welcome',date:'2028-04-18'});
   assert.deepEqual(handed,{...expected,selection:handed.selection});
   const drawing=await exportAs(p,'download',prefix+'-'+w+'.svg');
   assert.match(drawing,/width="210mm" height="297mm" viewBox="0 0 210 297"/);
   assert.match(drawing,/translate\(116.25 72\) rotate\(23.75 30 15\)/);
   assert.equal((drawing.match(/<rect/g)||[]).length,5);assert(!/data-id|stroke-dasharray|hatch|clipPath/.test(drawing));
   if(w===1440){
     const pdf=await p.pdf({path:prefix+'-spare.pdf',preferCSSPageSize:true,printBackground:true});
     const text=pdf.toString('latin1');
     console.log('Print page',text.match(/MediaBox[^\n]*/)?.[0]);assert.equal(text.match(/\/Type \/Page\b/g)?.length,1);
     assert.equal(await p.evaluate(()=>new XMLSerializer().serializeToString(document.querySelector('#output svg'))),drawing);
   }
   await p.context().close();
   p=await client(w,h);
   await openFile(p,prefix+'-'+w+'.json');
   assert.match(await active(p),/2028-04-18/);
   assert.equal(await value(p,'rotation'),'23.75');assert.equal(await value(p,'x'),'116.25');
   await go('#nudge button:last-child');assert.equal(await value(p,'x'),'117.25');
   await go('#undo');assert.equal(await value(p,'x'),'116.25');
   await go('#undo');assert.match(await active(p),/2027-03-20/);
   console.log(w,'pass · dashboard, issue navigation, touch/keyboard controls, undo, edge contact, rotated safe area, persistence, JSON all values, SVG, clean reimport and undo');
   await p.context().close();
 }
 p=await client(1440,900);
 const second=p.locator('#list button').nth(1);await second.focus();await p.keyboard.press('Enter');
 await p.keyboard.press('ArrowLeft');assert.equal(await value(p,'x'),'107');await p.keyboard.press('Control+z');assert.equal(await value(p,'x'),'108');
 await field(p,'x').fill('97.123');await p.keyboard.press('Control+s');assert.equal(await p.evaluate(()=>document.activeElement.name),'x');
 await p.keyboard.type('96');assert.equal(await value(p,'x'),'96');await p.keyboard.press('Control+z');assert.equal(await value(p,'x'),'97.123');
 const box=await p.locator('#paper [data-id=guest]').boundingBox();
 await p.mouse.move(box.x+24,box.y+18);await p.mouse.down();await p.mouse.move(box.x+48,box.y+34,{steps:6});await p.mouse.up();
 await p.waitForFunction(()=>!document.querySelector('#paper').classList.contains('dragging'));assert.match(await active(p),/Guest/);assert.notEqual(await value(p,'x'),'108');
 await p.keyboard.press('Control+z');assert.equal(await value(p,'x'),'108');assert.equal(await value(p,'y'),'106');
 console.log('Keyboard, repeated edits and desktop drag pass');
 await p.context().close();
 const old=structuredClone(sample);old.name='Turnkey';old.pages[1].stickers[3].rotation=-11.125;old.pages[0].stickers[0].date='2028-05-07';
 p=await client(390,640,q=>q.addInitScript(data=>localStorage.setItem('paperform:'+location.pathname,JSON.stringify(data)),{project:old,page:'p-spare',sticker:'desk'}));
 assert.match(await active(p),/Help desk/);assert.equal(await value(p,'rotation'),'-11.125');
 await p.locator('summary').tap();const legacy=JSON.parse(await exportAs(p,'export',prefix+'-legacy.json'));assert.deepEqual(legacy,{...old,selection:{page:'p-spare',sticker:'desk'}});
 fs.writeFileSync(prefix+'-invalid.json','{bad');await openFile(p,prefix+'-invalid.json');
 assert.match(await p.locator('#toast').innerText(),/Choose/);assert.match(await active(p),/Help desk/);
 await openFile(p,'input/product/sample.json');await p.waitForFunction(()=>document.querySelector('#project').textContent==='Open studio');assert.match(await active(p),/Studio pass/);
 console.log('Legacy key and snapshot, invalid import recovery and unmodified v1 import pass');
 }catch(e){if(p&&!p.isClosed())await p.screenshot({path:prefix+'-failure.png'});throw e}
});
