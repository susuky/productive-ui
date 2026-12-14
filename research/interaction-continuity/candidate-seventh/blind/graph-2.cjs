const {chromium,base,fs,path}=require('./driver.cjs')
const root=path.resolve(base,'inputs/graph-notes')
const sites={Y25:'g33',Y31:'g30',Y18:'g36',Y24:'g27'}
const ids=['Y25','Y31','Y18','Y24']
const idsMap={Y25:['toggle-btn','diagram-btn','menu'],Y31:['dot-btn','diagram-btn','tools'],Y18:['source','toggle-btn','file-menu'],Y24:['dot','toggle-btn','menu']}
const example=fs.readFileSync(path.join(root,'dependencies.dot'),'utf8')
const dir=path.join(__dirname,process.argv[2]||"graph-1")
const url='http://graph.localhost/'
fs.mkdirSync(dir,{recursive:true})
const node=(p,id)=>p.locator('g.node').filter({has:p.locator('title').filter({hasText:new RegExp('^'+id+'$')})}).first()
async function open(browser,id,w,h,link=url){
 const touch=w<=500,ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,acceptDownloads:true})
 const p=await ctx.newPage()
 p.setDefaultTimeout(2800)
 p.on("pageerror", e=>console.log(id,w,e.message))
 p.on("dialog",async d=>{console.log(id,"dialog",d.message());await d.accept()})
 await p.route("**/*",async route=>{
  const leaf=new URL(route.request().url()).pathname.slice(1)||'index.html'
  const f=path.resolve(base,'firsts',sites[id],'site',leaf)
  return fs.existsSync(f)?route.fulfill({path:f}):route.fulfill({status:404,body:''})
 })
 p.tap=async s=>{const el=typeof s==='string'?p.locator(s).first():s;return touch?el.tap():el.click()}
 await p.goto(link)
 await p.locator('g.node').first().waitFor({state:'attached',timeout:6500})
 p.view=async target=>{const [dot,diagram]=idsMap[id];const which='#'+(target==='dot'?dot:diagram)
 if(target==='dot' && await p.locator('#editor').isVisible())return
 if(target==='diagram' && await node(p,'check_east').isVisible())return
 await p.tap(which)
 }
 p.shot=async tag=>p.screenshot({path:path.join(dir,id+'-'+w+'-'+tag+'.png'),animations:'disabled'})
 return p
}
async function read(p){
 return p.evaluate(()=>{
 const get=s=>document.querySelector(s)
 const note=get("#note")
 const obj=get("#editor")?.env?.editor
 const box=s=>{const x=get(s)?.getBoundingClientRect();return x?[x.x,x.y,x.width,x.height]:null}
 return {active:document.activeElement?.id||document.activeElement?.className,editor:obj?.getValue(),cursor:obj?.getCursorPosition(),selection:obj?.getSelectedText(),engine:get('#engine select')?.value,format:get('#format select')?.value,note:note?.value,nodes:[...document.querySelectorAll('g.node')].map(x=>[x.querySelector("title")?.textContent,x.getAttribute('class'),x.getAttribute('aria-selected'),x.getAttribute('aria-pressed')]),edges:[...document.querySelectorAll('g.edge title')].map(x=>x.textContent),body:document.body.innerText.slice(-780),noteBox:box('#note'),diagramBox:box('#review svg'),view:get('.svg-pan-zoom_viewport')?.getAttribute('transform'),url:location.href}
 })
}
async function run(browser,id,w,h){
 let p,q
 const out={id,w,h,tokens:null,cost:null,steps:[]}
 const take=async (label,obj=p)=>{const s=await read(obj);out.steps.push([label,s]);return s}
 try{
 p=await open(browser,id,w,h)
 await take('open');await p.shot("initial")
 if(!await node(p,'check_east').count()){
 await p.view('dot');await p.tap('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText(example);await node(p,'check_east').waitFor({state:'attached'});await p.view('diagram')
 }
 await p.tap(node(p,"check_east").locator('text').first())
 await take('east selected')
 await p.tap('#note');await p.keyboard.insertText("Paris\nEast gate")
 await p.tap(node(p,"check_west").locator('text').first())
 await take('west selected')
 await p.tap('#note');await p.keyboard.insertText("Oslo\nWest gate")
 await p.shot("west")
 await p.view('dot');await take('DOT')
 await p.tap('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText(example.replace("records -> publish;","records -> publish;\n  check_west -> publish;"))
 await p.waitForTimeout(1700);await take('edited')
 await p.keyboard.press('Control+z');await p.waitForTimeout(1700);await take('undo')
 await p.keyboard.press('Control+Shift+z');await p.waitForTimeout(1700);await take('redo')
 await p.view('diagram');await take('back to diagram');await p.shot('after')
 if(!await p.locator("#engine select").isVisible())await p.tap('#'+idsMap[id][2])
 await p.locator('#engine select').selectOption({label:'circo'})
 await p.waitForTimeout(400);await take('engine')
 await p.keyboard.press("Escape")
 if(id==='Y25'&&await p.locator('#menu[aria-expanded=true]').count())await p.tap('#menu')
 if(id==='Y31'&&await p.locator('#tools[aria-expanded=true]').count())await p.tap('#tools')
 await p.tap('#share');await take('share')
 const link=await p.locator('#shareurl').inputValue();out.link=link
 q=await open(browser,id,w===390?1180:390,w===390?760:780,link)
 await take('recipient',q)
 await q.tap(node(q,"check_east").locator('text').first());await take("east resumed",q)
 await q.tap(node(q,"check_west").locator('text').first());await take("west resumed",q)
 await q.tap('#note');await q.keyboard.press('End');await q.keyboard.insertText(' + reply');await take("reply",q)
 }catch(e){out.error=e.message;console.log(id,w,e.message.slice(0,400));if(p)await p.shot("error");if(q)await q.shot("import-error")}
 finally{fs.writeFileSync(path.join(dir,id+'-'+w+'.json'),JSON.stringify(out,null,1));await p?.context().close();await q?.context().close()}
 console.log(id,w,out.steps.map(([t,s])=>t+'='+[s.engine,s.note?.replace(/\n/g,' '),s.edges.length,s.cursor?.row].join('/')).join(' '))
}
module.exports={chromium,root,ids,idsMap,open,read,dir,node,fs,path,example,url}
if(require.main===module)(async()=>{const browser=await chromium.launch({args:['--disable-gpu']});try{for(const id of ['Y24'])await Promise.all([[390,780],[1366,850]].map(a=>run(browser,id,...a)))}finally{await browser.close()}})()
