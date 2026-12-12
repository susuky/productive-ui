const {withUI,save,read,dst,sample}=require('./fixture.cjs')
const key=process.argv[2]||'paths'
withUI(key,async({start,attempt,base,check})=>{
 const local=[]
 for(const [a,file] of [['s','index.html'],['s','playback.html'],['f','index.html'],['g','index.html']])await attempt(a+file,async()=>{
  const x=await start(a,1440,900,file)
  const {p,at,role,ctx,btn,wait,shot}=x
  const links=async stage=>{
   const list=await p.locator('a:visible').evaluateAll(nodes=>nodes.map(n=>[n.textContent.trim(),n.getAttribute('href'),n.href]))
   for(const [text,href,abs] of list) {
    if(!abs.startsWith(base+'/'))continue
    const hit=await ctx.request.head(abs)
    const row={a,file,stage,text,href,resolved:new URL(abs).pathname+new URL(abs).search,status:hit.status(),ok:hit.ok()}
    local.push(row);save(key+'-links.json',local)
   }
  }
  await links('entrance')
  if(file==='playback.html'){await ctx.close();return}
  if(a==='s')await at(/Try Sundown/)
  if(a==='f'){await at(/Try Sunday/);await at(x.txt('How shared costs and discounts split'));await links('guide')}
  if(a==='g'){await at('Files');await at('Try a cut example');await wait(360);await shot(key+'-g-example')}
  await at('Files');await links('files')
  await at('Close')
  await wait(470)
  const view=await shot(key+'-'+a+'-open')
  const url=p.url()
  await p.close()
  await ctx.setOffline(true)
  const q=await ctx.newPage()
  await q.goto(url,{waitUntil:'domcontentloaded',timeout:6500})
  await q.waitForTimeout(550)
  const data=await q.evaluate(()=>({url:location.href,text:document.body.innerText,sw:Boolean(navigator.serviceWorker.controller),net:navigator.onLine,media:[...document.querySelectorAll('video')].map(v=>({ready:v.readyState,duration:v.duration})),fields:[...document.querySelectorAll('textarea')].map(e=>e.value)}))
  const title=key+'-'+a+'-offline-tab'
  save(title+'.json',data);await q.screenshot({path:dst(title+'.png')})
  const ok=a==='g'?data.text.includes('My steps (2)'):a==='f'?data.text.includes('$40.50'):data.fields.some(v=>v.includes('A higher note follows.'))
  check(key+'-'+a,ok&&!data.net&&data.sw,'open a new tab after closing original while offline',data.text.slice(0,370),[title+'.json',title+'.png'])
  await ctx.close()
 })
 check(key+'-hrefs',local.every(e=>e.ok),'every local href responds to HEAD',{total:local.length,bad:local.filter(e=>!e.ok)},[key+'-links.json'])
})
