const {chromium}=require("playwright"),fs=require("node:fs")
const base="https://susuky.github.io/productive-ui/arena/", study=base+"transfer-fourth-study.html"
const save=(file,object)=>fs.writeFileSync(file,JSON.stringify(object,null,2)+"\n")
async function launch(test){
 const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 const visit=async (dest=study,w=1366,h=(w===320?480:w===390?844:834))=>{
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<500,isMobile:w<500,acceptDownloads:true})
   ctx.setDefaultTimeout(6500)
   const page=await ctx.newPage()
   await page.goto(dest,{waitUntil:'domcontentloaded'})
   return page
 }
 try{await test(visit,browser)}finally{await browser.close()}
}
async function links(page){return page.locator("a[href]").evaluateAll(el=>el.map(a=>[a.innerText.trim().slice(0,80),a.getAttribute("href"),a.target]))}
async function shot(page,file){await page.screenshot({path:file+".png",animations:"disabled"})}
async function info(page){return await page.evaluate(()=>({url:location.href,title:document.title,w:innerWidth,sw:document.documentElement.scrollWidth,h:innerHeight,sh:document.documentElement.scrollHeight}))}
module.exports={base,study,launch,visit:undefined,links,save,shot,info}
if(require.main===module)launch(async(visit)=>{
 const page=await visit()
 let all=await links(page)
 console.log(await info(page),(await page.locator("body").innerText()).slice(0,3000),all.length,all.slice(0,16),all.filter(a=>a[1].includes("r12")),all.slice(-12))
 save("first-study-nav.json",all);await shot(page,"first-study")
})
