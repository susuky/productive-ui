const {chromium}=require("playwright"),fs=require("fs")
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const results=[]
 try{
 for(const [width,height,c,v] of [[320,568,'silver-room','narrow'],[390,844,'atlas','hrv-phone-12'],[1440,900,'atlas','atlas522-journal-1440']]){
 const p=await browser.newPage({viewport:{width,height},isMobile:false,hasTouch:width<600,deviceScaleFactor:1})
 await p.goto('https://susuky.github.io/productive-ui/cases/?case='+c+'&view='+v+'&mode=compare')
 const slider=p.locator('#reveal-position');await slider.focus()
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,i=>i.decode()))})
 for(const key of ['initial','End','Home','ArrowRight']){
 if(key!=='initial')await slider.press(key)
 const row=await p.evaluate(key=>{
 const knob=document.querySelector('.reveal-line > span').getBoundingClientRect()
 const root=document.documentElement
 const r={url:location.href,key,width:innerWidth,client:root.clientWidth,visualWidth:visualViewport.width,scroll:root.scrollWidth,overflow:root.scrollWidth-innerWidth,knob:[knob.left,knob.right],position:document.querySelector('#reveal-position').value}
 window.scrollTo({left:100,behavior:'instant'});r.maxScrollX=scrollX;window.scrollTo({left:0,behavior:'instant'})
 return r
 },key)
 results.push(row)
 if(row.overflow>0||(key==='Home'&&width===320))await p.screenshot({path:__dirname+'/edge-desktop-'+width+'-'+key+'.png'})
 }
 await p.close()
 }
 }finally{await browser.close();fs.writeFileSync(__dirname+'/edges-desktop.json',JSON.stringify(results,null,2)+'\n');console.log(results.map(({width,key,overflow,knob,maxScrollX})=>({width,key,overflow,knob,maxScrollX})))}
})().catch(e=>{console.log(e.message.slice(0,300));process.exitCode=1})
