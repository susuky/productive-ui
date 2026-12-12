const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url='file://'+process.cwd()+'/app/index.html', old=JSON.parse(fs.readFileSync('app/load.json'));
(async()=>{
const browser=await chromium.launch();
try{
const p=await browser.newPage();
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')));
await p.goto(url); await p.evaluate(load=>localStorage.setItem('ceramic-shelves-v1',JSON.stringify(load)),old);await p.reload();
assert.deepEqual(await saved(),old);
for(const [width,height] of [[320,568],[320,640],[390,760],[390,844],[412,850],[600,800],[768,1024],[900,840],[1024,768],[1280,800],[1680,900]]){
 await p.setViewportSize({width,height});
 const result=await p.evaluate(()=>({
  right:document.documentElement.scrollWidth,
  bottom:document.querySelectorAll('.surface')[1].getBoundingClientRect().bottom,
  mobile:document.querySelector('#mobileEdit').getBoundingClientRect().top,
  headerHeight:document.querySelector('header').offsetHeight,
 }));
 console.log(width,height,result);
 assert.equal(result.right,width);if(width<500)assert.ok(result.bottom<result.mobile);
}
await p.click('[data-piece=P04]');
const b=await p.locator('[data-shelf=S1]').boundingBox();
await p.mouse.click(b.x+b.width*85/420,b.y+b.height*240/360);
assert.equal((await saved()).pieces[3].shelfId,'S1');
await p.fill('#x','0.125');await p.fill('#y','265.5');await p.click('#apply');
assert.equal((await saved()).pieces[3].x,.125);
await p.keyboard.press('Control+z');
assert.equal((await saved()).pieces[3].x,40);
await p.keyboard.press('Control+z');
assert.deepEqual((await saved()).pieces,old.pieces);
const current=await saved();
await p.click('[data-note=P03]');await p.fill('#note textarea','Cancelled');await p.click('button[value=cancel]');
assert.deepEqual(await saved(),current);
await p.setInputFiles('#import',{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{')});await p.waitForSelector('#files:not(:empty)');
assert.deepEqual(await saved(),current);
console.log('Pass old save, click placement, decimals, keyboard undo, cancelled note, invalid JSON');
}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
