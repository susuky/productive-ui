const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const chrome=process.env.HEAT_CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const run=async()=>{
const out=path.join(__dirname,process.argv[2]||('inspect-'+Date.now()));fs.mkdirSync(out);
const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-gpu']});
for(let alias of ['Y02','Y19','Y32','Y07']) for(let [width,height] of [[1440,900],[390,640],[320,480]]) {
 const root=path.resolve(__dirname,'../..',alias);
 const cx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:width<500,hasTouch:width<500,serviceWorkers:'block'});
 await cx.route('**/*',route=>{const u=new URL(route.request().url()); const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(u.origin!=='http://product.test'||!file.startsWith(root+'/')||!fs.existsSync(file))return route.abort();return route.fulfill({path:file})})
 const p=await cx.newPage();p.setDefaultTimeout(2000);
 const f=path.join(out,alias+'-'+width)
 try{
 await p.goto('http://product.test/');await p.waitForTimeout(300)
 const data=await p.evaluate(()=>({innerWidth,innerHeight,visualViewport:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale}}));
 fs.writeFileSync(f+'.json',JSON.stringify(data));await p.screenshot({path:f+'-meet.png'});
 const click=async t=>width<500?t.tap():t.click()
 await click(p.getByText('00:36.15',{exact:true}).first())
 const inp=p.locator('input:visible').last();await inp.fill('00:31.86');await p.waitForTimeout(800)
 await p.screenshot({path:f+'-pending.png'})
 console.log(alias, width,await inp.inputValue())
 }catch(e){console.log(alias,width,e.message)}
 await cx.close()
}
await browser.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
