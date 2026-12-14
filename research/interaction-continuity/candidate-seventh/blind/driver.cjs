const { chromium }=require("playwright")
const fs=require('fs'),path=require("path")
const base=path.resolve(__dirname,"../../../../arena/transfer-sixth")
const idsMap={Y17:"g32",Y21:"g29",Y11:"g26",Y33:"g35"}
const ids=['Y17','Y21','Y11','Y33']
async function page(browser,dir,w=390,h=780){
 const touch=w<700,ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,acceptDownloads:true})
 const p=await ctx.newPage()
 p.setDefaultTimeout(1800)
 p.on("pageerror", e=>console.log(dir,e.message))
 p.useDir=v=>dir=v
 await p.route("**/*",async route=>{
  const leaf=new URL(route.request().url()).pathname.slice(1)||'index.html'
  const f=path.resolve(base,dir==="original/product"?"inputs/label-sheet/product":"firsts/"+idsMap[dir]+"/site",leaf)
  return fs.existsSync(f)?route.fulfill({path:f}):route.fulfill({status:404,body:''})
 })
 await p.goto("http://paper.localhost/")
 await p.locator('#paper g').first().waitFor({state:'attached'})
 p.cmd=await ctx.newCDPSession(p)
 p.tap=async s=>touch?p.locator(s).first().tap():p.locator(s).first().click()
 p.on("dialog",async d=>{console.log("dialog",d.message());await d.accept()})
 return p
}
async function shot(p,name){await p.screenshot({path:path.join(__dirname,name+'.png'),animations:'disabled'})}
async function point(p,x,y){return await p.evaluate(([x,y])=>{const pt=new DOMPoint(x,y).matrixTransform(document.querySelector('#paper').getScreenCTM());return {x:pt.x,y:pt.y}},[x,y])}
async function gesture(p,start,end,n=9,cancel=false,step=()=>{}){
 const send=async(type,touchPoints)=>p.cmd.send('Input.dispatchTouchEvent',{type,touchPoints})
 const a=await point(p,...start),b=await point(p,...end)
 await send('touchStart',[a]);await step("down")
 for(let i=1;i<=n;i++){await send('touchMove',[{x:a.x+i*(b.x-a.x)/n,y:a.y+i*(b.y-a.y)/n}]);if(i===Math.ceil(n/2))await step("mid")}
 await step("held");await send(cancel?'touchCancel':'touchEnd',[]);await step("up")
 await p.waitForTimeout(110);await step("settled")
}
async function trace(p){
 await p.evaluate(()=>{
  window.stream=[]
  const field=n=>document.querySelector('[name="'+n+'"]')?.value
  for(const type of ["pointerdown","pointermove","gotpointercapture","pointerup","pointercancel","lostpointercapture","click","change","focusin","focusout","input"])document.addEventListener(type,e=>{
    const t=e.target.closest('button,summary,input,[data-id],[data-index],[data-sticker],svg')||e.target
    stream.push([e.type,t.id||t.name||t.dataset?.id||t.dataset?.sticker||t.tagName,e.pointerType||'',Math.round(e.clientX??0),Math.round(e.clientY??0),field("text"),field("date"),field("x"),field("y")])
  },true)
 })
}
async function state(p){return p.evaluate(()=>{
 const f=document.querySelector('#edit'),paper=document.querySelector('#paper'), rect=paper.getBoundingClientRect()
 const props=Object.fromEntries(Array.from(f.querySelectorAll('input')).map(x=>[x.name,x.value]))
 const data={props,focus:document.activeElement.id||document.activeElement.name||document.activeElement.tagName,page:document.querySelector('#pages [aria-pressed=true],#pages [aria-selected=true],#pages .active')?.textContent,paper:[rect.x,rect.y,rect.width,rect.height],selection:document.querySelector('#choose,#identity,#selected')?.parentElement.innerText,warning:document.querySelector('#warning').innerText,status:document.querySelector('#status').innerText,undo:!document.querySelector('#undo').disabled,redo:document.querySelector('#redo')? !document.querySelector('#redo').disabled:null,paperGroups:[...paper.querySelectorAll("g[transform]")].slice(0,12).map(g=>g.getAttribute('transform')),scroll:[scrollX,scrollY]}
 return data
})}
module.exports={chromium,base,ids,page,point,gesture,shot,state,trace,fs,path}
if(require.main===module)(async()=>{
 const b=await chromium.launch({args:['--disable-gpu']})
 try{
 for(const id of ids)for(const [w,h] of [[390,780],[320,568],[1366,850]]){
 const p=await page(b,id,w,h);await shot(p,id+'-'+w)
 const s=await state(p)
 console.log(id,w,s.props.date,s.paper,s.status)
 await p.context().close()
 }
 }finally{await b.close()}
})()
