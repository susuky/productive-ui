const {base,study,launch,shot,info,save}=require('./visit.cjs')
launch(async visit=>{
 const p=await visit(study,390),log={};let link=p.getByRole('link',{name:'Original preview sources'}),href=await link.getAttribute('href')
 p.on("response",r=>{if(r.request().isNavigationRequest())(log.navigation??=[]).push({url:r.url(),status:r.status()})})
 await link.tap();await p.waitForURL(href,{timeout:25000,waitUntil:'load'});await p.waitForTimeout(2000)
 log.title=await p.title();log.body=(await p.locator("body").innerText()).slice(0,480);console.log(log);await shot(p,"index-link");save("index-link.json",log)
})
