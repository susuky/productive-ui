const {base,study,launch,shot,links,info,save}=require("./visit.cjs")
async function hit(el,w){await el[w<500?'tap':'click']({timeout:12000})}
async function route(p,w,run,entry,log,images=true){
 const stem=entry+'-'+run+'-'+w
 const front=entry==='study'
 const trial=front?p.locator('a[href$="run=transfer4-'+run+'"]'):p.locator('a[data-run="transfer4-'+run+'"]:visible').filter({hasText:/12\/12/})
 await trial.waitFor({timeout:30000})
 log.entrance=await info(p)
 await hit(trial,w)
 const a=p.locator('#run-content a[href="candidates/transfer4-'+run+'/index.html"]')
 await a.waitFor({timeout:30000})
 await p.waitForTimeout(350)
 log.results=await info(p)
 log.links=await links(p.locator('#run-content'))
 log.disclosure=(await p.locator("body").innerText()).split("\n").filter(s=>/isolated|storage|import a workspace|original source|existing work|preview sources|import your/i.test(s))
 log.detail=(await p.locator('#run-content').innerText()).slice(0,520)
 await a.scrollIntoViewIfNeeded()
 await p.waitForTimeout(100)
 if(images)await shot(p,stem+'-links')
 log.previewActionBox=await a.boundingBox()
 return a
}
module.exports={hit,route}
if(require.main===module)launch(async visit=>{
 let output=[]
 for(const entry of ['study','arena'])for(const run of ['r10','r11','r12']){
 await Promise.all([1440,390,320].map(async w=>{
  const log={entry,run,w},stem=entry+'-'+run+'-'+w;output.push(log)
  let p
  try{
   p=await visit(entry==='study'?study:base+'?view=results',w,w===1440?900:undefined)
   if(entry==='study'&&run==='r10'){
    const line=p.getByText(/Each live preview/);await line.scrollIntoViewIfNeeded();await shot(p,"disclosure-"+w)
    log.explanation=await line.innerText()
    await p.getByText('Original preview sources',{exact:true}).scrollIntoViewIfNeeded();await shot(p,"index-"+w)
   }
   const a=await route(p,w,run,entry,log)
   await hit(a,w);await p.waitForURL("**/candidates/transfer4-"+run+"/index.html",{timeout:12000})
   await p.waitForLoadState('load');await p.waitForTimeout(280)
   log.opened=await info(p)
   log.firstScreen=(await p.locator("body").innerText()).slice(0,320)
   await shot(p,stem+"-open")
   console.log(stem, log.results.sw,log.opened.sw,log.opened.title,log.disclosure.join(' | ').slice(0,220))
  }catch(e){log.error=String(e);console.log(stem,log.error.slice(0,200))}finally{await p?.context().close();save('entries.json',output)}
 }))
 }
})
