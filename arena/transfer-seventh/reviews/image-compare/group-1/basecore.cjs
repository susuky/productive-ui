'use strict'
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const A=['W12','W20','W09','W04'], sizes=[[1440,900],[390,640],[320,480]]
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..')), out=__dirname
const stamp=()=>new Date().toISOString(), save=(file,d)=>fs.writeFileSync(file,JSON.stringify(d,null,2))
const C={
 W12:['#pin-before','#compare','#back-editor','#proof-pixels','#save-project','#export-proof','#new-pin'],
 W20:['#pin-before','#open-proof','#back-editor','#proof-image','#proof-project','#proof-export','#replace-before'],
 W09:['#pin-art','#compare-art','#back-to-edit','#proof-art','#save-project','#export-proof','#replace-pin'],
 W04:['#pin-before','#review-proof','#proof-back','#proof-images','#proof-project','#proof-export','#proof-repin']
}
const lookup=(a)=>Object.fromEntries(['pin','compare','edit','art','save','export','replace'].map((x,i)=>[x,C[a][i]]))
async function main(run) {
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1')
  const file=path.join(root,decodeURIComponent(url.pathname))
  if(![...A,'original'].includes(url.pathname.split('/')[1]) || !fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.html':'text/html','.svg':'image/svg+xml','.json':'application/json','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf'})[path.extname(file)]||'application/octet-stream')
  fs.createReadStream(file).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu','--no-sandbox']})
  const groups=(process.env.PRODUCTS||A.join(',')).split(',')
  for(const alias of groups){
   if(!A.includes(alias))throw Error('Unknown product')
   await Promise.all(sizes.map(async([width,height])=>{
    if(process.env.WIDTHS&&!process.env.WIDTHS.split(',').includes(String(width))) return
    const mobile=width<600, size=width+'x'+height
    const config={locale:'en-US',isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,viewport:{width,height},serviceWorkers:'block',acceptDownloads:true}
    const dir=path.join(out,process.env.ATTEMPT||'run',alias,size)
    fs.mkdirSync(dir,{recursive:true})
    if(fs.existsSync(path.join(dir,'record.json'))) throw Error('Choose another ATTEMPT to retain first run '+dir)
    const r={alias,size,startedAt:stamp(),config,origin,browser:browser.version(),actions:[],browserErrors:[],blockedNetwork:[],files:[],viewports:[]}
    const log=(action,data={})=>r.actions.push({t:stamp(),action,...data})
    const attach=(name)=>path.join(dir,name)
    const contexts=[]
    async function fresh(who='sender',app=alias) {
     const ctx=await browser.newContext(config)
     contexts.push(ctx)
     await ctx.route('**/*',route=>{const url=route.request().url()
      if(new URL(url).origin===origin)return route.continue()
      r.blockedNetwork.push({who,t:stamp(),url:url.slice(0,220)});return route.abort()})
     const p=await ctx.newPage(), cdp=await ctx.newCDPSession(p)
     p.setDefaultTimeout(2900)
     p.on('pageerror',error=>r.browserErrors.push({who,t:stamp(),type:'pageerror',error:error.stack||String(error)}))
     p.on('console',m=>{if(m.type()==='error')r.browserErrors.push({who,t:stamp(),type:'console',error:m.text()})})
     p.on('dialog',async d=>{log('native-dialog',{who,text:d.message()});await d.dismiss()})
     const selectors=lookup(alias), loc=x=>typeof x==='string'?p.locator(selectors[x]||x):x
     const wait=ms=>p.waitForTimeout(ms)
     const rect=async l=>await loc(l).boundingBox()
     const inView=async l=>await loc(l).evaluate(el=>{let b=el.getBoundingClientRect();return b.width>0&&b.height>0&&b.left+b.width/2>0&&b.left+b.width/2<innerWidth&&b.top+b.height/2>0&&b.top+b.height/2<innerHeight&&el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))})
     const view=async(label)=>{const v=await p.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,visualWidth:visualViewport.width,visualHeight:visualViewport.height,dpr:devicePixelRatio,touch:navigator.maxTouchPoints,locale:navigator.language,scrollX,scrollY}));r.viewports.push({who,label,t:stamp(),...v});return v}
     const shot=async(label,settle=0)=>{if(settle)await wait(settle);const v=await view(label);let file=label+'.png';await p.screenshot({path:attach(file)});log('screenshot',{who,file,settle,v});return file}
     const click=async(target,name,delay=100)=>{
      const l=loc(target),b=await rect(l)
      log(mobile?'tap':'click',{who,name:name||String(target),b})
      if(mobile){if(b&&!(b.x+b.width/2>=0&&b.x+b.width/2<width&&b.y+b.height/2>=0&&b.y+b.height/2<height))throw Error('Tap outside viewport '+(name||target)+' '+JSON.stringify(b));await l.tap()}
      else await l.click()
      if(delay)await wait(delay)
     }
     const menu=async label=>{
      const el=p.getByRole('menuitem',{name:new RegExp('^'+label+'(?:\\b|[. …])','i')}).first()
      await click(el,'Menu '+label,145)
     }
     const choose=async(file,waitMs=5750)=>{
      await menu('File');await menu('Open')
      const [fc]=await Promise.all([p.waitForEvent('filechooser'),menu('Open File')])
      log('choose',{who,file:path.relative(root,file),waitMs})
      await fc.setFiles(file);await wait(waitMs)
     }
     const dl=async(name,target,delay=180)=>{
      const [d]=await Promise.all([p.waitForEvent('download',{timeout:6000}),typeof target==='function'?target():click(target)])
      await d.saveAs(attach(name))
      r.files.push({who,t:stamp(),file:name,suggested:d.suggestedFilename(),bytes:fs.statSync(attach(name)).size})
      await wait(delay);return attach(name)
     }
     const drag=async(label,x,y,xx,yy,count=16,interval=19,track=null)=>{
      const points=Array.from({length:count+1},(_,i)=>({x:+(x+(xx-x)*i/count).toFixed(3),y:+(y+(yy-y)*i/count).toFixed(3)}))
      if(points.some(q=>q.x<0||q.y<0||q.x>=width||q.y>=height))throw Error('Out of view drag '+label+' '+JSON.stringify(points))
      const events=[];log('drag',{who,label,device:mobile?'touch':'mouse',events})
      for(let i=0;i<=count;i++){
       const pt=points[i],ev=i?'touchMove':'touchStart'
       if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:ev,touchPoints:[{...pt,id:1,force:.5,radiusX:1,radiusY:1}]})
       else {await p.mouse.move(pt.x,pt.y);if(i===0)await p.mouse.down()}
       events.push({at:stamp(),type:mobile?ev:i?'move':'down',...pt});await wait(interval)
       if(track&&i===Math.round(count*.55))await track(pt)
      }
      if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.mouse.up()
      events.push({at:stamp(),type:mobile?'touchEnd':'up',...points.at(-1)})
      await wait(250)
     }
     const brush=async()=>{
      if(mobile&&!await inView('#brush'))await click('#left_mobile_menu_button','Drawing tools',280)
      await click('#brush','Brush',320)
      if(mobile&&await inView('#brush'))await click('#left_mobile_menu_button','Close tools',300)
      log('tool',{who,selected:await p.locator('#tools_container .active').evaluateAll(els=>els.map(e=>e.id)),colors:await p.evaluate(()=>Array.from(document.querySelectorAll('input')).filter(e=>e.value==='#000000').map(e=>[e.id,e.value]))})
     }
     const canvas=async()=>await p.evaluate(()=>{
      const el=document.querySelector('#canvas_minipaint'), b=el.getBoundingClientRect(),w=document.querySelector('#canvas_wrapper').getBoundingClientRect(),m=document.querySelector('#main_wrapper').getBoundingClientRect()
      return {b:b.toJSON(),pixelSize:[el.width,el.height],w:w.toJSON(),m:m.toJSON(),styles:el.getAttribute('style')}
     })
     const paint=async(y,from=.10,to=.90)=>{
      const c=await canvas();log('canvas',{who,c})
      const b=c.b
      const x=b.x+(b.width-240)/2,top=b.y+(b.height-160)/2
      await drag('Brush '+y,x+240*from,top+160*y,x+240*to,top+160*y,20)
     }
     const split=async(value,track=null)=>{
      const b=await rect('art'),s=await rect('[role=slider][aria-label]')
      log('split-bounds',{who,b,s})
      await drag('Split '+value,s.x+s.width/2,s.y+s.height/2,b.x+b.width*value,s.y+s.height/2,20,20,track)
      const pos=await rect('[role=slider][aria-label]')
      const valueNow=await p.locator('[role=slider][aria-label]').evaluate(el=>[el.getAttribute('aria-valuenow'),el.getAttribute('aria-valuetext'),el.getAttribute('aria-valuemax')])
      log('split-result',{who,b,pos,valueNow});return {b,pos,valueNow}
     }
     await p.goto(origin+'/'+app+'/index.html',{waitUntil:'load',timeout:15000})
     await p.locator('#main_menu_0_0').waitFor({state:'visible',timeout:8000})
     await wait(420);await view('new')
     const state={who,p,ctx,cdp,selectors,loc,wait,rect,inView,view,shot,click,menu,choose,dl,drag,brush,canvas,paint,split}
     return state
    }
    try{await run({fresh,root,out,alias,size,width,height,mobile,r,log,attach,dir,stamp,save});r.complete=true}
    catch(e){
     r.complete=false;r.error=e.stack
     for(const [i,ctx] of contexts.entries()){const p=ctx.pages().at(-1);if(!p)continue;try{await p.screenshot({path:attach('blocked-'+i+'.png')});fs.writeFileSync(attach('blocked-'+i+'.txt'),await p.locator('body').innerText())}catch{}}
    } finally{
     for(const ctx of contexts)await ctx.close()
     r.endedAt=stamp();save(attach('record.json'),r);console.log(alias,size,r.complete?'done':r.error?.slice(0,420),r.files.map(x=>x.file).join(','),r.browserErrors.length)
    }
   }))
  }
 }finally{if(browser)await browser.close();server.close();server.closeAllConnections()}
}
module.exports={main,lookup,path,root,out,save,A,sizes}
