const assert=require('node:assert/strict');
const fs=require('fs');
const sample=JSON.parse(fs.readFileSync('input/sample.json','utf8'));
const note='Café "B", Peña ½ — 花園\nCase, chargeur et batterie.';
const width=Number(process.argv[2]||1440);
const round=process.argv[3]||'1';
const mobile=width<500;
const height=mobile?(width===390?640:480):900;
let p;
const key=k=>p.keyboard.press(k);
const type=t=>p.keyboard.type(t);
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const active=()=>p.evaluate(()=>[document.activeElement.id,document.activeElement.getAttribute('aria-label'),document.activeElement.dataset.id]);
const isFocus=async sel=>p.evaluate(sel=>document.activeElement.matches(sel),sel);
async function tabTo(sel,reverse=false) {
 let count=0;
 while(count<30 && !(await isFocus(sel))) {await key(reverse?'Shift+Tab':'Tab');count++}
 assert(await isFocus(sel),'Focus missed '+sel+' after '+count+' tabs. Active '+JSON.stringify(await active()));
 return count;
}
const reach=async sel=>{await tabTo(sel);await key('Enter')};
const unique=async text=>{assert(await isFocus('#find'),'Expected search, reached '+JSON.stringify(await active()));await type(text);await key('Enter')};
const shot=async suffix=>{await p.screenshot({path:'output/'+suffix+'-'+width+'.jpg',quality:83})};
async function tap(sel){
 const b=p.locator(sel);await b.tap({timeout:2500});
}
const act=async sel=>mobile?tap(sel):reach(sel);
const chooser=async file=>{
 const [dialog]=await Promise.all([p.waitForEvent('filechooser'),act('#importWork')]);
 await dialog.setFiles(file);
};
async function exportFile(sel) {
 const [down]=await Promise.all([p.waitForEvent('download'),act(sel)]);
 const data=fs.readFileSync(await down.path(),'utf8');
 console.log('download',down.suggestedFilename(),data.length);
 return data;
}
async function sameViewport() {
 const v=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints]);
 assert.deepEqual(v,[width,height,width,1,mobile?1:0]);
}
async function checkStatus(name,ids) {
 await act('[data-view="'+name+'"]');
 assert.deepEqual(await p.locator('tbody tr').evaluateAll(rs=>rs.map(r=>r.dataset.id)),ids);
}
function checkCsv(csv,lib){
 const rows=[['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']];
 for(const l of lib.loans){
  for(const i of l.items) rows.push([l.id,l.memberId,lib.members.find(m=>m.id===l.memberId).name,i.assetId,lib.assets.find(a=>a.id===i.assetId).name,l.borrowedOn,l.dueOn,i.returnedOn?'Returned':'On loan',i.returnedOn||'',l.note]);
 }
 const expected=rows.map(row=>row.map(f=>'"'+f.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
 assert.equal(csv,expected);console.log('CSV exact all '+(rows.length-1)+' loan items, dates, IDs, escaped notes');
}
async function run(test) {
 await require('./server.cjs')(async (open,url)=>{
  try{
   p=await open(width,height); await sameViewport();
   await test(open,url);
   await sameViewport();
   console.log('PASS',width,height);
  }catch(e){
   console.error(e.stack.slice(0,1000));
   if(p && !p.isClosed()) {
    console.log('active',await active(),'date',await p.locator('#due').inputValue());await shot('failed-'+round);
   }
   process.exitCode=1
  }
 });
}
run(async (open,url)=>{
 const tag=id=>'#results [data-id="'+id+'"]';
 await tap('#newLoan');await tap(tag('M-003'));
 const cdp=await p.context().newCDPSession(p);
 async function swipe(){
   const point=y=>[{x:134,y}];
   const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
   await send('touchStart',point(362));
   for(let y=342;y>=178;y-=20){await send('touchMove',point(y));await p.waitForTimeout(12)}
   await send('touchEnd',[]);await p.waitForTimeout(430);
 }
 const available=await p.locator('#results button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.id));assert.equal(available.length,17);
 await swipe();const offset=await p.locator('#results').evaluate(e=>e.scrollTop);assert(offset>0);console.log('tool list touch swipe offset',offset);
 for (const id of available) await tap(tag(id));
 await tap('#showBasket');assert.equal(await p.locator('#basket .item').count(),17);
 await swipe();const review=await p.locator('#review').evaluate(e=>e.scrollTop);assert(review>0);
 console.log('basket swipe offset',review);
 const rect=await p.locator('#submitLoan').boundingBox();assert(rect.y+rect.height<=height);
 await sameViewport();await tap('#submitLoan');
 assert.equal((await read()).loans[0].items.length,17);
 await tap('[aria-label*="Return"][aria-label*="T-024"]');const partial=await read();
 assert.equal(partial.loans[0].items.filter(i=>!i.returnedOn).length,16);
 await tap('#newLoan');await tap(tag('M-002'));await tap(tag('T-024'));
 await tap('#showBasket');await tap('#submitLoan');const next=await read();
 assert.equal(next.loans[0].memberId,'M-002');assert.equal(next.loans[0].items[0].assetId,'T-024');
 await tap('#filesButton');const raw=await exportFile('#exportWork');checkCsv(await exportFile('#exportRows'),next);
 await p.context().close();p=await open(width,height);await tap('#filesButton');
 await chooser({name:'long.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await p.waitForSelector('#files',{state:'hidden'});assert.deepEqual(await read(),next);
 await tap('#undo');assert.deepEqual(await read(),partial);
 await tap('#undo');assert.equal((await read()).loans[0].items.filter(i=>!i.returnedOn).length,17);
 await tap('#undo');assert.deepEqual(await read(),sample);
 console.log('all 17 copies, partial, re-lend, transfer, three undos pass');
});
