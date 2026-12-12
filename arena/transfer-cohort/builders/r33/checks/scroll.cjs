const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({args:['--disable-gpu']});
try{
const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file://'+process.cwd()+'/app/index.html');
await p.evaluate(()=>{editor.setValue(Array.from({length:60},(_,i)=>'## Chapter '+i+'\n\nA short exercise.\n').join('\n'));editor.scrollTo(null,editor.heightAtLine(80,'local')-22)});
const first=await p.evaluate(()=> position().line);
await p.keyboard.press('Alt+r');
const second=await p.evaluate(()=>position().line);
console.log('After editor scroll and entering reader',first,second);
assert.ok(first>=79 && first<=81 && first===second);
await p.evaluate(()=>preview.scrollTop=blockTop(headings[40])-22);
await p.waitForFunction(()=>position().line===160,null,{timeout:2000});
await p.keyboard.press('Alt+r');
const target=await p.evaluate(()=>editor.getCursor().line);
console.log('After reader scroll and returning to editor',target);
assert.equal(target,160);
await p.keyboard.press('Alt+b');await p.fill('#markName','  ');await p.click('#submitMark');
assert.equal(await p.locator('#markDialog').isVisible(),true);
await p.keyboard.press('Escape');assert.equal(await p.locator('.markRow').count(),0);
console.log('Empty bookmark validation, cancel passed');
}finally{await b.close()}
})();
