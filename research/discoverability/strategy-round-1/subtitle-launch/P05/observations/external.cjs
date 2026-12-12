const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
  const b=await chromium.launch({headless:true,args:['--disable-gpu']});
  try{
    await Promise.all(['https://opensubs.app/subtitle-editor','https://plutado.github.io/vtt-studio/','https://tools.itlibra.com/en/subtitle-studio',process.env.LIVE].map(async(url,i)=>{
      const page=await b.newPage();
      try{
        const r=await page.goto(url,{timeout:18000,waitUntil:'domcontentloaded'});
        await page.waitForTimeout(1400)
        const ui=async()=>({url:page.url(),text:(await page.locator('body').innerText()).slice(0,1150),controls:await page.locator('a,button,input[type=file]').evaluateAll(xs=>xs.map(x=>[x.textContent.trim().slice(0,50),x.href||x.accept]).slice(0,25))});
        const obs={t:new Date(),url,status:r.status(),render:await ui()};
        if(!i){await page.getByText('Open the subtitle editor',{exact:true}).first().click({timeout:3500});await page.waitForTimeout(2200);obs.target=await ui()}
        fs.writeFileSync('observations/landing'+i+'.json',JSON.stringify(obs,null,2)); console.log(JSON.stringify(obs))
      }catch(e){console.log(url,e.message)}
    }))
  } finally{await b.close()}
})()
