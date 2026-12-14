const fs=require('fs'),assert=require('node:assert/strict');
const run=require('./runtime.cjs');
const ready=async p=>{await p.locator('#review g.node').first().waitFor();await p.waitForTimeout(270)};
const get=async p=>p.evaluate(()=>[GraphvizOnline.editor.getValue(),document.querySelector('#engine select').value,document.querySelector('#selected').textContent]);
const value=async(p,dot)=>{await p.evaluate(dot=>GraphvizOnline.editor.session.setValueAndRenderGraphImmediately(dot),dot);await p.waitForTimeout(300)};
const graph='digraph Demo {a [pos="0,0!"]; b [pos="144,0!"]; c [pos="70,110!"]; a->b->c}';
async function engines(t){
 const {p,hit,width}=t;
 await ready(p);await value(p,graph);
 await hit('g.node[aria-label=b]');await p.fill('#note','node b');
 for(const engine of await p.locator('#engine select option').allTextContents()) {
   await p.selectOption('#engine select',engine);await p.waitForTimeout(250);
   const result=await p.evaluate(()=>({engine:document.querySelector('#engine select').value,error:document.querySelector('#error').textContent,count:document.querySelectorAll('g.node').length,note:document.querySelector('#note').value}));
   console.log(width,engine,result);
   assert.equal(result.error,'');assert.equal(result.note,'node b');assert.equal(result.count,3);
 }
 console.log(width,'all layout options PASS');
}
async function navigation(t){
 const {p,hit,phone,width,shot}=t;
 await ready(p);
 await shot(process.argv[2]+'-default');
 const matrix=async()=>p.locator('#review .svg-pan-zoom_viewport').getAttribute('transform');
 const beforePan=await matrix();
 const box=await p.locator('#review').boundingBox();
 const from={x:Math.round(box.x+box.width*.4),y:Math.round(box.y+box.height*.2)};
 if(phone){
   const cdp=await p.context().newCDPSession(p);
   const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
   await touch('touchStart',[from]);
   for(let i=1;i<=5;i++)await touch('touchMove',[{x:from.x+i*10,y:from.y+i*3}]);
   await touch('touchEnd',[]);
 }else{
   await p.mouse.move(from.x,from.y);await p.mouse.down();await p.mouse.move(from.x+70,from.y+32,{steps:6});await p.mouse.up();
 }
 await p.waitForTimeout(250);assert.notEqual(await matrix(),beforePan);
 await hit('#fit');await p.waitForTimeout(250);
 console.log(width,'actual drag pan PASS');
 await hit('g.node[aria-label*="check_west"]');
 await hit('#note');await p.keyboard.insertText('one\nsecond');
 await hit('#collapse');await p.waitForTimeout(100);
 await shot(process.argv[2]+'-expanded');
 await hit('#collapse');
 await hit('#notes');
 await hit('#results button');
 await hit('#choose');await p.fill('#filter','east');
 await hit('#results button');
 assert.equal(await p.innerText('#locate').catch(()=>''),'check_east');
 if(phone)await hit('#toggle-btn');
 await hit('#locate');await p.waitForTimeout(220);
 assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()),'check_east');
 console.log(width,'collapse, picker filter, notes list and locate in source PASS');
 const many='digraph Demo {\n'+Array.from({length:150},(_,i)=>'  node_'+i+' -> node_'+(i+1)).join(';\n')+'\n}';
 await value(p,many);
 await hit('#editor .ace_content');await p.keyboard.press('Control+End');await p.waitForTimeout(270);
 const scroll=()=>p.evaluate(()=>[GraphvizOnline.editor.getCursorPosition(),GraphvizOnline.editor.session.getScrollTop()]);
 const a=await scroll();
 if(phone)await hit('#diagram-btn');else await hit('#toggle-btn');
 await p.waitForTimeout(180);await hit('#toggle-btn');await p.waitForTimeout(350);
 const b=await scroll();
 console.log(width,'Ace scroll state before, after',a,b);
 assert.deepEqual(a,b);
 if(!phone){
   const split=await p.locator('#splitter').boundingBox();
   await p.mouse.move(split.x+2,split.y+100);await p.mouse.down();await p.mouse.move(split.x+90,split.y+100,{steps:6});await p.mouse.up();
   await p.waitForTimeout(120);
   assert((await p.locator('#splitter').boundingBox()).x>split.x+65);
   console.log(width,'drag splitter PASS');
 }
}
run(async(make,url)=>{
 let failures=0;
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
   for(const action of w===1440?[engines,navigation]:[navigation]){
     const t=await make(w,h);
     try{await action(t)}
     catch(e){failures++;console.log('FAIL',w,action.name,e.stack);await t.shot(process.argv[2]+'-failed-'+action.name)}
     finally{await t.ctx.close()}
   }
 }
 const sample=fs.readFileSync('input/dependencies.dot','utf8');
 for(const [query,expected] of [
   ['?raw='+encodeURIComponent(graph),graph],
   ['?engine=fdp#'+encodeURIComponent(graph),graph],
   ['?url=dependencies.dot',sample],
   ['?presentation=editable,hide-options,show-download',sample]
 ]){
   const t=await make(1440,900,url+query);
   try{
     await ready(t.p);assert.equal((await get(t.p))[0],expected);
     if(query.includes('presentation')){
       assert(await t.p.locator('#download').isVisible());
       assert(!await t.p.locator('#engine').isVisible());
       assert(!await t.p.locator('#editor-pane').isVisible());
       await t.hit('#toggle-btn');assert(await t.p.locator('#editor-pane').isVisible());
     }
     console.log(query.slice(0,35),'PASS');
   }catch(e){failures++;console.log('FAIL',query,e.stack)}
   finally{await t.ctx.close()}
 }
 console.log('Failed scenarios',failures);
 if(failures)process.exitCode=1;
});
