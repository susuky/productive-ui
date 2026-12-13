const {base,study,launch,shot,info,save}=require('./visit.cjs')
const {route,hit}=require('./entries.cjs')
const fs=require('node:fs')
launch(async visit=>{
 const log={};let p=await visit(study,390)
 try{
  await route(p,390,'r12','study',log,false)
  let preview=p.getByRole('link',{name:'Short phone after action'})
  log.webp=await preview.getAttribute('href')
  let waiting=p.waitForResponse(log.webp,{timeout:30000})
  await hit(preview,390);let response=await waiting
  await p.waitForLoadState('load')
  log.webpStatus=response.status();fs.writeFileSync("path-r12-active.webp",await response.body())
  log.display=await p.locator("img").first().evaluate(e=>[e.naturalWidth,e.naturalHeight,e.complete])
  await shot(p,'path-webp')
  await p.goto(study)
  const index=p.getByRole('link',{name:'Original preview sources'})
  log.index=await index.getAttribute('href');await hit(index,390);await p.waitForLoadState('domcontentloaded');log.indexTitle=await p.title();await shot(p,'path-index')
  log.raw=log.index.replace('github.com','raw.githubusercontent.com').replace('/blob/','/')
  const r=await p.request.get(log.raw);log.rawStatus=r.status()
  log.match=(await r.json()).find(t=>log.webp.endsWith(t.published))
  log.png=log.raw.split('arena/transfer-fourth/')[0]+log.match.original
  let source=await p.goto(log.png,{waitUntil:'load',timeout:35000});log.pngStatus=source.status()
  fs.writeFileSync("path-r12-active.png",await source.body())
  log.sourceDisplay=await p.locator('img').first().evaluate(e=>[e.naturalWidth,e.naturalHeight,e.complete])
  await shot(p,'path-png')
 }catch(e){log.error=String(e)}finally{save('path.json',log);delete log.links;delete log.detail;console.log(log)}
})
