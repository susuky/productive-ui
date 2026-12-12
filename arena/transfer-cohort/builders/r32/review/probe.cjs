const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--disable-gpu']});
try {
const p=await b.newPage({viewport:{width:1366,height:786}});
p.setDefaultTimeout(2300);
p.on('pageerror',e=>console.error('ERR', e));
p.on('console',msg=>{if(msg.type()==='error') console.error(msg.text())});
await p.goto('file://'+path.resolve('app/index.html'));
await p.locator('#fileInput').setInputFiles('app/handout.md');
await p.waitForTimeout(200);
console.log(await p.evaluate(()=>[editor.getValue().length,document.body.innerText.slice(0,1300),document.activeElement.tagName]));
await p.screenshot({path:'review/desktop.png'});
await p.locator('#chapters button').nth(5).click();
await p.keyboard.press('Alt+b');
await p.locator('#name').fill('Evening notes');
await p.keyboard.press('Enter');
await p.waitForTimeout(300);
console.log(await p.evaluate(()=>[workspace(),editor.getCursor(),editor.getScrollInfo(),out.scrollTop]));
await p.screenshot({path:'review/active.png'});
await p.setViewportSize({width:320,height:568});
await p.locator('#navtoggle').click();
await p.screenshot({path:'review/phone.png'});
await p.locator('#marks .jump').click();
await p.locator('#readbutton').click();
await p.screenshot({path:'review/read.png'});
} finally {await b.close()}})()
