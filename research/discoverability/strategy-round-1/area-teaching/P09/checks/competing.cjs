const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
 try{
 for(const url of ['https://teach.peabody.kids/area-shapes','https://class.interactivelessons.nl/worksheets/cut-and-move','https://www.thecorestandards.org/Math/Content/6/G/']){
  const p=await browser.newPage()
  try{
   const res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:12000})
   console.log(new Date().toISOString(),res.status(),p.url(),await p.title())
   console.log(await p.evaluate(()=>[...document.querySelectorAll('h1,h2,main button,main a,main select,main iframe')].map(n=>[n.localName,n.innerText?.trim().slice(0,64),n.getAttribute('href')||n.getAttribute('src')]).filter(([k,t,u])=>k==='iframe'||k==='h1'||k==='h2'||/parallelogram|triangle|trapezoid|pdf|related application|6.g.a.1|play/i.test(t)).slice(0,12)))
   for(const f of p.frames()){
    console.log(f.url().slice(0,100),await f.locator('button:visible,select:visible').allTextContents().then(x=>x.map(t=>t.trim().slice(0,40)).filter(t=>/triangle|trapezoid|parallelogram|play/i.test(t)).slice(0,5)))
    if(url.includes('peabody')&&await f.getByRole('button',{name:'Trapezoid',exact:true}).count()===1){
      const b=f.getByRole('button',{name:'Trapezoid',exact:true})
      console.log('before',await b.evaluate(n=>n.outerHTML.slice(0,160)))
      await b.click({timeout:3500})
      console.log('after',await b.evaluate(n=>n.outerHTML.slice(0,160)),f.url().slice(0,120))
    }
   }
  }catch(e){console.log(e.message.slice(0,150))}
  await p.close()
 }
 }finally{await browser.close()}
})()
