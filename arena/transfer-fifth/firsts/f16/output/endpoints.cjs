const run=require('./runner.cjs'),assert=require('node:assert/strict');
run(async(b,url)=>{
const ctx=await b.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
const p=await ctx.newPage();p.setDefaultTimeout(3200);await p.goto(url);
const tap=s=>p.locator(s).tap();
for(const [lo,hi,state,expected] of [[0,7,'Touching to clearance',['0.000','0.000','0.007']],[-12,0,'Interference to touching',['-0.012','0.000','0.000']],[3,12,'Clearance',['0.003','0.000','0.012']],[-18,-11,'Interference',['-0.018','0.000','-0.011']]]){
 const a={name:'Endpoint',id:'e1',dimensions:[{name:'Duplicate',id:'one',direction:1,nominal:100,lower:lo,upper:hi,unit:'µm'},{name:'Duplicate',id:'two',direction:-1,nominal:.1,lower:0,upper:0,unit:'mm'}]};
 await tap('nav [data-do=import]');
 await p.locator('#upload').setInputFiles({name:'endpoint.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(a))});
 await tap('dialog button[type=submit]');
 assert.equal(await p.locator('#gap .state').innerText(),state);
 assert.deepEqual(await p.locator('#gap dd').allInnerTexts(),expected);
}
console.log('PASS min = 0, max = 0, and positive/negative offsets that both exclude nominal');
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
const last=p.locator('.part').last(),box=await last.boundingBox();
assert(box.y+box.height<=568);
console.log("before tap",box,await p.evaluate(r=>document.elementFromPoint(r.x+r.width-4,r.y+r.height-4)?.outerHTML.slice(0,100),box));
await p.touchscreen.tap(box.x+box.width-4,box.y+box.height-4);
assert.equal(await p.locator('#part-id').inputValue(),'two');
await tap('label[for=upper]');
assert.equal(await p.evaluate(()=>document.activeElement.id),'upper');
await p.locator('#upper').fill('0.050');
assert.equal(await p.locator('#preview [data-gap=min]').evaluate(x=>x.firstChild.textContent),'-0.068');
await tap('dialog .footer [data-do=close]');
assert.equal(await p.locator('#gap [data-gap=min]').innerText(),'-0.018');
await last.tap();
await p.locator('#upper').fill('0.050');
await tap('dialog .footer button[type=submit]');
assert.equal(await p.locator('#gap [data-gap=min]').innerText(),'-0.068');
await tap('#undo');
assert.equal(await p.locator('#gap [data-gap=min]').innerText(),'-0.018');
console.log('PASS bottom-right inner edge tap, label focus, live negative endpoint, Cancel draft, repeat, apply and Undo');
await ctx.close();
});
