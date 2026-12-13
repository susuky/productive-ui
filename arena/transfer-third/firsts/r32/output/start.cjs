const {chromium}=require("playwright")
const path=require("node:path")
;(async()=>{
 let browser
 try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--use-mock-keychain','--password-store=basic']})
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',error=>console.log(error))
 await page.goto('file://'+path.resolve('site/index.html'))
 await page.screenshot({path:'output/start-desktop.png'})
 await page.getByRole('button',{name:'試用 4 道範例'}).click({timeout:2000})
 await page.screenshot({path:'output/first-import.png'})
 }finally {if(browser)await browser.close()}
})()
