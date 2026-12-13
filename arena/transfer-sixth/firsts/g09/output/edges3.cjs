const run=require('./runner.cjs');
const tag=process.argv[2]||'arbitrary';
run(async({create,widths,url,assert,fs})=>{
 const initial='digraph "Quoted name" { subgraph cluster_x { "one:1" [label="Review"]; "two/2" [label="Review"]; } upstream -> {"one:1" "two/2"} -> output -> later; "two/2" -> archive; other; "one:1" -> "one:1"; }';
 const p=await create(1440,900,url+'?engine=dot&raw='+encodeURIComponent(initial));
 const id=()=>p.locator('#identity').textContent();
 const note='First\nsecond ⏳';
 const check=async (inIDs,outIDs)=>{
   const links=async id=>p.locator(id+' button').evaluateAll(els=>els.map(e=>e.title).sort());
   assert.deepEqual(await links('#incoming'),inIDs.sort());
   assert.deepEqual(await links('#outgoing'),outIDs.sort());
 };
 await p.waitForSelector('[data-node-id="one:1"]');
 const first=p.locator('[data-node-id="one:1"]');
 await first.focus();await p.keyboard.press('Enter');assert.equal(await id(),'one:1');
 await check(['upstream','one:1'],['output','one:1']);
 await p.locator('#note').fill(note);
 await p.locator('[data-node-id="two/2"]').click();
 assert.equal(await id(),'two/2');
 await check(['upstream'],['output','archive']);
 await p.locator('#note').fill('Second note');
 await p.shot(tag+'-quoted');
 const set=async s=>{await p.evaluate(s=>GraphvizOnline.editor.setValue(s,-1),s);await p.waitForTimeout(420)};
 await set(initial.replace(' -> archive',' -> review2').replace('"two/2" [label="Review"]','"two/2" [label="A renamed label"]'));
 await check(['upstream'],['output','review2']);
 assert.equal(await id(),'two/2');assert.equal(await p.locator('#label').textContent(),'A renamed label');
 assert.equal(await p.locator('#note').inputValue(),'Second note');
 await set('digraph G {');
 await p.waitForSelector('#error');assert.equal(await p.locator('#note').inputValue(),'Second note');
 await set(initial);
 assert.equal(await id(),'two/2');assert.equal(await p.locator('#note').inputValue(),'Second note');
 await set('digraph D { isolated; }');
 assert.equal(await p.locator('#note').inputValue(),'');
 await p.locator('[data-node-id="isolated"]').click();await check([],[]);
 await set(initial);await first.click();assert.equal(await p.locator('#note').inputValue(),note);
 await first.focus();await p.keyboard.press('Space');
 assert.equal(await id(),'one:1');
 console.log('PASS keyboard, raw query, clustered, subgraph edges, duplicate labels, punctuation, self-loop, branching, rename, edit, errors and restoration');
 await p.tapOrClick('#open');await p.tapOrClick('#dependencies');
 for(const engine of await p.locator('#engine option').allTextContents()){
   await p.locator('#engine select').selectOption(engine);
   await p.waitForTimeout(120);
   const result=await p.evaluate(()=>({selected:document.querySelector('#identity').textContent,nodes:document.querySelectorAll('g.node').length,error:document.querySelector('#error').hidden?'':document.querySelector('#error').textContent,bbox:document.querySelector('g.node')?.getBoundingClientRect().width}));
   console.log(engine,result);
   if(['nop','nop2'].includes(engine))assert.match(result.error,/position/);
   else {assert.equal(result.nodes,5);assert.equal(result.error,'');}
 }
 await p.locator('#engine select').selectOption('dot');
 const center=()=>p.locator('[data-node-id=intake]').boundingBox();
 const box=await p.locator('#review').boundingBox();
 const start=await center();
 await p.mouse.move(box.x+box.width/2,box.y+30);await p.mouse.down();await p.mouse.move(box.x+box.width/2+60,box.y+90,{steps:8});await p.mouse.up();await p.waitForTimeout(200);
 const end=await center();
 console.log('Desktop pan movement',end.x-start.x,end.y-start.y);
 assert(Math.abs(end.x-start.x)>40);
 await p.tapOrClick('#fit');
 await p.waitForTimeout(200);
 assert(Math.abs((await center()).x-start.x)<2);
 await set('digraph G { a [pos="5,20!"]; b [pos="120,100!"]; a -> b; }');
 for(const layout of ['nop','nop2']){
   await p.locator('#engine select').selectOption(layout);
   await p.waitForSelector('[data-node-id="b"]');
   assert.equal(await p.locator('#error').isVisible(),false);
   await p.tapOrClick('[data-node-id="a"]');
   await check([],['b']);
   console.log('PASS',layout,'with positions');
 }
 await p.context().close();
 for(const [w,h] of widths.slice(1)){
   const phone=await create(w,h);
   const area=await phone.locator('#review').boundingBox();
   const before=await phone.locator('[data-node-id=intake]').boundingBox();
   const cdp=await phone.context().newCDPSession(phone);
   const swipe=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((x,id)=>({x,y:area.y+area.height/2,id}))});
   await swipe('touchStart',[w*.4]);
   for(let i=1;i<=6;i++)await swipe('touchMove',[w*.4+i*9]);
   await swipe('touchEnd',[]);
   await phone.waitForTimeout(180);
   const after=await phone.locator('[data-node-id=intake]').boundingBox();
   console.log('Touch pan movement',after.x-before.x);
   assert(Math.abs(after.x-before.x)>30);
   await phone.tapOrClick('#fit');
   await swipe('touchStart',[w*.39,w*.61]);
   for(let i=1;i<=6;i++)await swipe('touchMove',[w*.39-i*5,w*.61+i*5]);
   await swipe('touchEnd',[]);
   await phone.waitForTimeout(220);
   console.log('Pinch result',await phone.locator('#scale').textContent());
   assert.notEqual(await phone.locator('#scale').textContent(),'100%');
   await phone.context().close();
 }
})
