const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const fs =require('node:fs')
const url='https://susuky.github.io/productive-ui/'
;(async()=>{
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
try {
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const rr=await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000})
 console.log(rr.status(),page.url(),browser.version())
 await page.waitForTimeout(650)
 const tree=await page.locator('body').ariaSnapshot()
 fs.writeFileSync('visible-tree.txt',tree)
console.log(tree.slice(0,3300));console.log('case links',await page.getByRole('link').evaluateAll(ls=>ls.filter(l=>l.href.includes('case')).map(l=>[l.innerText,l.href])));
 await page.screenshot({path:'landing-mobile.jpg',quality:78})
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
