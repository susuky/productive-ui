import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {fileURLToPath} from 'node:url';
const b = await chromium.launch(),base = fileURLToPath(new URL('.',import.meta.url));
const input = JSON.parse(readFileSync(base+'../app/load.json'));
const errors=[];
async function open(width=1440,height=900,hasTouch=false){
  const p=await b.newPage({viewport:{width,height},hasTouch,isMobile:hasTouch});
  p.setDefaultTimeout(3500);p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(new URL('../app/index.html',import.meta.url).href);
  return p;
}
const data=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')));
const read=(p,id)=>data(p).then(v=>v?.pieces.find(q=>q.id===id));
const snap=(p,name)=>p.screenshot({path:base+name+'.png'});
const coord=async (p,s,x,y)=>{
 const r=await p.locator('[data-shelf='+s+']').boundingBox();
 return [r.x+x*r.width/420,r.y+y*r.height/360];
};
async function drag(p,id,s,x,y,save=false,off=.5){
 const a=await p.locator('[data-piece='+id+']').boundingBox();
 const item=input.pieces.find(q=>q.id===id);
 const start=[a.x+a.width*off,a.y+a.height*off],end=await coord(p,s,x+item.width*off,y+item.depth*off);
 await p.mouse.move(...start);await p.mouse.down();await p.mouse.move(...end,{steps:8});
 if(save) await snap(p,'drag');await p.mouse.up();
}
async function move(p,s,x,y){
 await p.selectOption('#shelf',s);await p.fill('#x',String(x));await p.fill('#y',String(y));await p.press('#y','Enter');
}
async function importLoad(p,load){
 await p.setInputFiles('#import',{name:'load.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(load))});
 await p.waitForTimeout(100);
}
let p;
try {
 p=await open();
 await p.evaluate(load=>localStorage.setItem('ceramic-shelves-v1',JSON.stringify(load)),input);
 await p.reload();assert.deepEqual(await data(p),input);
 await drag(p,'P01','S1',30,185,true,.15);
 assert.equal((await read(p,'P01')).x,30);assert.equal((await read(p,'P01')).y,185);
 await drag(p,'P01','S2',100,220);
 assert.equal((await read(p,'P01')).shelfId,'S2');
 const stable=await data(p);
 console.log('Legacy state, off-center drag and cross-shelf drag passed');
 await drag(p,'P02','S1',20,20);
 assert.match(await p.textContent('[data-shelf=S1] .error'),/clearance/);
 assert.deepEqual(await data(p),stable);
 await drag(p,'P01','S2',170,45);assert.match(await p.textContent('[data-shelf=S2] .error'),/overlaps/);
 await snap(p,'rejected');
 await drag(p,'P01','S2',-10,100);assert.match(await p.textContent('[data-shelf=S2] .error'),/outside/);
 assert.deepEqual(await data(p),stable);
 await move(p,'S1',71,180);assert.match(await p.textContent('#placement-error'),/overlaps/);
 await move(p,'S1',70,241);assert.match(await p.textContent('#placement-error'),/outside/);
 await move(p,'S1','',240);assert.match(await p.textContent('#placement-error'),/Enter/);
 assert.deepEqual(await data(p),stable);
 await move(p,'S1',70,240);
 const edge=await read(p,'P01');assert.equal(edge.x,70);assert.equal(edge.y,240);assert.equal(edge.shelfId,'S1');
 console.log('Height, overlap, bounds, blank field, touching edge and bottom passed');
 await p.reload();await p.click('#undo');assert.deepEqual((await data(p)).pieces,stable.pieces);
 await p.click('#placement button');assert.equal(await p.isEnabled('#redo'),true);
 await p.reload();await p.click('#redo');assert.deepEqual(await read(p,'P01'),edge);
 await p.press('[data-piece=P01]','ArrowLeft');assert.equal((await read(p,'P01')).x,69);
 await p.keyboard.press('Control+z');assert.deepEqual(await read(p,'P01'),edge);
 await p.click('[data-note=P03]');const note=' 新的 🌿\n"keep"  & <no>\n\nlast  ';
 await p.fill('textarea',note);await p.click('[value=save]');
 assert.equal((await read(p,'P03')).note,note);
 console.log('Undo/redo, no-op, keyboard, multiline note passed; focus',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,95)));
 await p.reload();assert.equal((await read(p,'P03')).note,note);
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);
 await download.saveAs(base+'transfer.json');
 const transfer=JSON.parse(readFileSync(base+'transfer.json'));
 assert.deepEqual(transfer,await data(p));assert.deepEqual(transfer.shelves,input.shelves);
 assert.deepEqual(transfer.pieces[3],input.pieces[3]);
 const device=await open(390,844,true);await importLoad(device,transfer);
 assert.deepEqual(await data(device),transfer);await device.reload();await device.click('#undo');
 assert.deepEqual(await read(device,'P03'),input.pieces[2]);await device.click('#undo');
 assert.deepEqual((await data(device)).pieces,stable.pieces);
 await device.click('#redo');await device.click('#redo');await device.reload();assert.deepEqual(await data(device),transfer);
 console.log('Independent browser transfer, full values, undo and redo passed');
 const fail=()=>{window.restore=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}};
 await p.evaluate(fail);await move(p,'S1',0,0);
 assert.match(await p.textContent('#placement-error'),/save failed/);assert.deepEqual(await data(p),transfer);
 await p.evaluate(()=>Storage.prototype.setItem=window.restore);await p.click('#placement button');
 assert.equal((await read(p,'P01')).x,0);
 await p.click('[data-note=P01]');await p.fill('textarea','draft');await p.evaluate(fail);await p.click('[value=save]');
 assert.equal(await p.inputValue('textarea'),'draft');assert.equal(await p.isVisible('dialog'),true);
 await p.evaluate(()=>Storage.prototype.setItem=window.restore);await p.click('[value=save]');assert.equal((await read(p,'P01')).note,'draft');
 await importLoad(p,{...input,pieces:[]});assert.equal(await p.locator('.board').count(),2);assert.equal(await p.isVisible('#open-empty'),true);
 await snap(p,'empty');await importLoad(p,input);assert.deepEqual(await data(p),input);
 await importLoad(p,{});assert.deepEqual(await data(p),input);
 console.log('Move and note write failure/retry, empty load, reopen, bad import passed');
 for(const width of [320,390]){
   const mobile=await open(width,width===320?568:844,true);
   await importLoad(mobile,input);
   await mobile.evaluate(()=>window.scrollTo(0,document.querySelector('.board').getBoundingClientRect().y-25));
   const client=await mobile.context().newCDPSession(mobile);
   const touch=async(type,c)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:c?[{x:c[0],y:c[1]}]:[]});
   const a=await coord(mobile,'S1',80,80),z=await coord(mobile,'S2',320,153);
   await touch('touchStart',a);
   for(let i=1;i<=7;i++)await touch('touchMove',a.map((v,k)=>v+(z[k]-v)*i/7));
   await touch('touchEnd');const v=await read(mobile,'P01');
   console.log('touch',width,v.shelfId,v.x,v.y);
   assert.equal(v.shelfId,'S2');assert.ok(Math.abs(v.x-260)<2);assert.ok(Math.abs(v.y-93)<2);
   await snap(mobile,'touch'+width);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS');
} catch (e) {await snap(p,'failure');console.error(e,errors);process.exitCode=1} finally{await b.close()}
