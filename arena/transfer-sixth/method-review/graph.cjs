const {run}=require('./common.cjs')
const fs=require('node:fs')
run('graph-notes',async({dir,p,click,save,url,w,h,open,log,mobile})=>{
 const loc=s=>p.locator(s)
 const key=v=>p.keyboard.press(v)
 const graph=async client=>client.evaluate(()=>({nodes:Array.from(document.querySelectorAll('#review svg g.node > title'),t=>t.textContent),edges:Array.from(document.querySelectorAll('#review svg g.edge > title'),t=>t.textContent),engine:document.querySelector('#engine select').value,format:document.querySelector('#format select').value,innerWidth,innerHeight,scale:visualViewport.scale,download:document.querySelector('#download').download}))
 const wait=async (client,node)=>client.locator('#review svg g.node').filter({has:client.locator('title',{hasText:new RegExp('^'+node+'$')})}).waitFor()
 const set=async (id,v)=>{await loc('#'+id+' select').selectOption(v)}
 const dot=fs.readFileSync('../private/graph-review.dot','utf8')
 const insert=async text=>{await click(loc('#editor'));await key('Control+a');await p.keyboard.insertText(text)}
 await p.goto(url);await wait(p,'a0')
 log.original=await graph(p);await p.screenshot({path:dir+'/original.png'})
 await insert(dot);await wait(p,'east');log.custom=await graph(p)
 await p.screenshot({path:dir+'/seven.png'})
 await save(loc('#download'),'dot.svg')
 if(!mobile){
   await click(loc('#editor'));await key('Control+z');await wait(p,'a0');log.undo=await graph(p)
   await key('Control+Shift+z');await wait(p,'east');log.redo=await graph(p)
 }
 await click(loc('#review svg g.node').filter({has:p.locator('title',{hasText:/^east$/})}))
 await set('engine','neato')
 await p.waitForURL(u=>u.searchParams.get('engine')==='neato')
 log.neato=await graph(p)
 await save(loc('#download'),'neato.svg')
 await click(loc('#toggle-btn'));await p.waitForTimeout(400)
 const transform=async()=>loc('#review svg .svg-pan-zoom_viewport').getAttribute('transform')
 log.view={before:await transform()}
 await click(loc('#svg-pan-zoom-zoom-in'));await p.waitForTimeout(300)
 log.view.zoom=await transform()
 const startX=mobile?455:610,startY=mobile?630:300
 if(!mobile){
   await p.mouse.move(startX,startY);await p.mouse.down();await p.mouse.move(startX+60,startY+35,{steps:6});await p.mouse.up()
 }else{
   const cdp=await p.context().newCDPSession(p)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:startX,y:startY}]})
   for(let i=1;i<6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:startX+i*25,y:startY+i*12}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 await p.waitForTimeout(200);log.view.pan=await transform()
 await p.screenshot({path:dir+'/neato.png'})
 await click(loc('#toggle-btn'));await p.waitForTimeout(400)
 await set('format','png');await loc('#review img').waitFor()
 log.pngFile=await save(loc('#download'),'neato.png.download.png')
 await set('format','json');await loc('#review #text').waitFor()
 const json=JSON.parse(await loc('#review #text').textContent())
 log.json={nodes:json.objects.map(k=>k.name),edges:json.edges.length,download:await loc('#download').getAttribute('download')}
 await set('format','svg');await wait(p,'east')
 await click(loc('#raw input'));await loc('#review #text').waitFor()
 log.raw=(await loc('#review #text').textContent()).slice(0,100)
 await click(loc('#raw input'));await wait(p,'east')
 await click(loc('#share'));await loc('#shareurl').waitFor()
 const share=await loc('#shareurl').inputValue()
 log.share={form:new URL(share).searchParams.has('compressed')?'compressed':'other'}
 const recv=await open(w,h);await recv.goto(share);await wait(recv,'east')
 log.shared=await graph(recv)
 log.sharedExact=decodeURIComponent(new URL(recv.url()).hash.slice(1))===dot
 await recv.goto(url);await wait(recv,'a0');log.clean=await graph(recv)
 await recv.context().close()
 if(mobile){
   const exact=await open(w,h,false);await exact.goto(url);await wait(exact,'a0');log.cssOnly=await graph(exact)
   await exact.screenshot({path:dir+'/original-exact-css.png'});await exact.context().close()
 }else{
   await p.bringToFront();await loc('#editor').click({position:{x:130,y:40}});await p.waitForFunction(()=>document.activeElement.classList.contains('ace_text-input'));log.focus=await p.evaluate(()=>document.activeElement.className)
   await key('Control+f');await loc('.ace_search').waitFor()
   await loc('.ace_search input').first().fill('archive');await key('Enter');log.search=await loc('.ace_search').innerText();await key('Escape')
   await p.waitForTimeout(220);await key('Control+,');await p.waitForTimeout(500)
   log.settings=await p.evaluate(()=>Array.from(document.querySelectorAll('select')).map(v=>[v.id,v.value,Array.from(v.options,t=>t.value)]).filter(a=>a[2].some(k=>/vim/i.test(k))))
   await p.screenshot({path:dir+'/settings.png'})
   const mode=loc('select').filter({has:p.locator('option',{hasText:/vim/i})})
   if(await mode.count()){await mode.selectOption({value:log.settings[0][2].find(v=>/vim/i.test(v))});await p.waitForTimeout(500);log.vim=await mode.inputValue()}
 }
})
