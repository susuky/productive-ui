const sample=require('../input/sample.json'),legacy=require('./legacy.json');
const name=process.argv[2]||'first';
const note='Peña, "A" à côté\n歸還工具 — mañana';
require('./rig.cjs')(async({screen,fs,assert,serve,url})=>{
const pg=await screen();
const download=async(p,sel,file)=>{
 const [data]=await Promise.all([p.waitForEvent('download'),p.locator(sel).click()]);
 await data.saveAs('output/'+file);
};
const imported=async(p,file)=>{
 await p.locator('#filesButton').click();await p.locator('#upload').setInputFiles('output/'+file);
 await p.locator('#files').waitFor({state:'hidden'});
};
const saved=async(p)=>{await p.locator('#editor').waitFor({state:'hidden'});return p.data()};
const changed=async(p,n)=>p.waitForFunction(n=>JSON.parse(localStorage.getItem('northbank:'+location.pathname))?.history.length===n,n);
const tests={
 async keyboard(){
 const p=pg;
 await p.key('Tab');await p.key('Tab');assert.equal((await p.focused())[1],'newLoan');
 await p.key('Enter');await p.type('jamie');assert.equal(await p.locator('.option').count(),2);
 await p.key('Tab');await p.key('Enter');assert.match(await p.locator('#member').innerText(),/M-001/);
 assert.ok(await p.locator('#submitLoan').isDisabled());
 await p.type('T-001');await p.key('Enter');assert.ok(await p.locator('.option').isDisabled());assert.equal(await p.data(),null);
 await p.key('Control+a');await p.type('T-003');await p.key('Enter');
 await p.type('T-002');await p.key('Enter');await p.type('T-004');await p.key('Enter');
 assert.equal(await p.locator('#basket .item').count(),3);
 await p.key('Tab');assert.equal((await p.focused())[1],'due');
 for(let i=0;i<6&&(await p.focused())[1]!=='note';i++)await p.key('Tab');
 assert.equal((await p.focused())[1],'note');await p.type(note);
 await p.key('Tab');assert.equal((await p.focused())[1],'submitLoan');
 await p.key('Tab');if(!(await p.focused()||[])[1])await p.key('Tab');
 console.log('member correction focus',await p.focused());assert.equal((await p.focused())[1],'member');
 await p.key('Enter');await p.type('M-007');await p.key('Enter');
 assert.match(await p.locator('#member').innerText(),/M-007/);assert.equal(await p.locator('#note').inputValue(),note);
 await p.type('T-004');await p.key('ArrowDown');await p.key('Space');assert.equal(await p.locator('#basket .item').count(),2);
 await p.key('Tab');assert.equal((await p.focused())[1],'due');
 await p.keyboard.type('12252026');console.log('typed due',await p.locator('#due').inputValue());
 for(let i=0;i<8&&(await p.focused())[1]!=='submitLoan';i++)await p.key('Tab');
 assert.equal((await p.focused())[1],'submitLoan');await p.key('Enter');
 const data=await saved(p);
 assert.deepEqual(data.loans[0],{id:'L-009',memberId:'M-007',borrowedOn:sample.asOf,dueOn:'2026-12-25',note,items:[{assetId:'T-003',returnedOn:null},{assetId:'T-002',returnedOn:null}]});
 assert.deepEqual({...data,loans:data.loans.slice(1),history:[]},sample);
 assert.equal((await p.focused())[1],'newLoan');await p.key('Enter');assert.equal((await p.focused())[1],'find');assert.equal(await p.locator('#find').inputValue(),'');await p.key('Escape');
 await p.key('/');await p.type('T-003');assert.equal(await p.locator('#loans tr').count(),1);await p.key('Tab');console.log('Return focus',await p.focused());
 await p.key('Enter');await changed(p,2);assert.equal((await p.focused())[1],'undo');await p.key('Enter');await changed(p,1);assert.deepEqual(await p.data(),data);
 },
 async transfer(){
 const a=await screen(390);
 await a.locator('#newLoan').tap();await a.type('M-007');await a.locator('.option').tap();
 await a.type('drill');for(const id of ['T-003','T-002','T-004'])await a.locator('[data-id="'+id+'"]').tap();
 await a.locator('#review').tap();await a.locator('#basket .remove').last().tap();
 await a.locator('#note').fill(note);await a.locator('#due').fill('2026-12-12');await a.locator('#submitLoan').tap();assert.equal(await a.data(),null);
 await a.shot(name+'-invalid');await a.locator('#due').fill('2026-12-20');
 await a.locator('#member').tap();await a.type('M-001');await a.locator('.option').tap();
 assert.equal(await a.locator('#note').inputValue(),note);assert.equal(await a.locator('#due').inputValue(),'2026-12-20');
 const button=await a.locator('#submitLoan').boundingBox();
 await a.touchscreen.tap(button.x+button.width-3,button.y+button.height/2);
 const full=await saved(a);assert.equal(full.loans[0].memberId,'M-001');
 await a.locator('[data-loan="L-009"] .return').first().tap();await changed(a,2);
 const part=await a.data();assert.equal(part.loans[0].items[1].returnedOn,null);
 assert.equal(part.loans[0].items[0].returnedOn,sample.asOf);
 await a.reload();assert.deepEqual(await a.data(),part);
 await a.locator('#status').selectOption('partial');assert.equal(await a.locator('tbody tr').count(),2);
 await a.locator('#status').selectOption('late');assert.equal(await a.locator('tbody tr').count(),2);
 await a.locator('#status').selectOption('returned');assert.equal(await a.locator('tbody tr').count(),2);
 await a.locator('#search').fill('M-004');assert.equal(await a.locator('tbody tr').count(),1);
 await a.locator('#filesButton').tap();await download(a,'#exportWork','transferred.json');await download(a,'#exportRows','items.csv');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/transferred.json')),part);
 const b=await screen(320);assert.equal(await b.data(),null);
 await imported(b,'transferred.json');assert.deepEqual(await b.data(),part);await b.reload();
 await b.locator('#undo').tap();await changed(b,1);assert.deepEqual(await b.data(),full);
 for(let i=0;i<2;i++){await b.locator('[data-loan="L-009"] .return').first().tap();await changed(b,i+2)}
 await b.locator('#status').selectOption('returned');assert.equal(await b.locator('tbody tr').count(),3);
 await b.locator('#newLoan').tap();await b.type('M-002');await b.locator('.option').tap();await b.type('T-003');await b.locator('.option').tap();await b.locator('#review').tap();await b.locator('#submitLoan').tap();
 const again=await saved(b);assert.equal(again.loans[0].id,'L-010');assert.equal(again.loans[0].items.length,1);assert.equal(again.loans[0].items[0].assetId,'T-003');
 await b.locator('#filesButton').tap();await download(b,'#exportWork','second.json');const c=await screen();await imported(c,'second.json');assert.deepEqual(await c.data(),again);
 for(let n=3;n>=0;n--){await c.locator('#undo').click();await changed(c,n)}
 assert.deepEqual(await c.data(),sample);
 },
 async upgrade(){
 serve('input/product');const p=await screen();await imported(p,'legacy.json');assert.deepEqual(await p.data(),legacy);
 serve('site');await p.reload();assert.deepEqual(await p.data(),legacy);
 await p.locator('#undo').click();await changed(p,0);assert.deepEqual(await p.data(),sample);
 const malformed=structuredClone(sample);malformed.loans[0].items.push({assetId:'T-001',returnedOn:null});
 await p.locator('#filesButton').click();await p.locator('#upload').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(malformed))});
 await p.locator('#fileError').waitFor();assert.deepEqual(await p.data(),sample);
 },
 async twoTabs(){
 serve('site');const a=await screen(),b=await a.context().newPage();await b.goto(url);
 for(const p of [a,b]){await p.locator('#newLoan').click();await p.locator('[data-id="M-006"]').click();await p.locator('[data-id="T-004"]').click()}
 await a.locator('#submitLoan').click();const data=await saved(a);
 await b.locator('#problem').waitFor({timeout:2200});assert.ok(await b.locator('#submitLoan').isDisabled());assert.deepEqual(await b.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname))),data);
 }
};
for(const [k,fn] of Object.entries(tests)){try{await fn();console.log('PASS',k)}catch(e){console.error('FAIL',k,e);process.exitCode=1}}
}).catch(e=>{console.error(e);process.exitCode=1})
