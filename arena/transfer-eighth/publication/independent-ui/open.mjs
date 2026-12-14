import {run,save,log,view,link,openPage,opts,product,shot,controls,tick} from './common.mjs'
const six={i01:1440,i02:1440,i03:1440,i25:320,i26:320,i30:320}
await run(async(b,base)=>{
 let entries=[],images=[]
 for(const w of [1440,390,320]){
 const idx=await b.newPage(opts(w));await idx.goto(base+'transfer-eighth-study.html')
 const rows=await idx.locator('a[href*="run=eighth-i"]').evaluateAll(ls=>ls.map(e=>new URL(e.href).searchParams.get('run')))
 await idx.close()
 for(let i=0;i<rows.length;i+=3) await Promise.all(rows.slice(i,i+3).map(async name=>{
 let id=name.slice(7),c=await b.newContext(opts(w)),issue=[],p=await openPage(c,e=>issue.push(e)),path=base+'runs/'+name+'.json'
 try{
 const j=await (await c.request.get(path)).json(),target=base+j.source
 const resp=await p.goto(target,{waitUntil:'load'});await tick(400)
 const visible=await p.locator('body').innerText()
 const data={id,w,url:link(p),status:resp.status(),issue,firstText:visible.trim().slice(0,440),...await view(p)}
 let capture=six[id]===w
 if(capture||issue.length||data.width<data.scroll||data.screen!==w||!visible.trim().length){
 data.screenFile='screens/open-'+id+'-'+w+'.png'
 await shot(p,data.screenFile)
 }
 if(capture)save('events/controls-'+id+'.json',{controls:await controls(p),text:visible.slice(0,2200)})
 log('events/products.jsonl',data);entries.push(data)
 const size={1440:'desktop',390:'mobile',320:'short'}[w]
 for(const [state,obj] of [['initial',j.screenshots],['active',j.activeScreenshots]]){
 const src=base+obj[size],im=await c.newPage(),r=await im.goto(src)
 const img={id,w,state,url:link(im),http:r.status(),mime:r.headers()['content-type'],...await im.locator('img').evaluate(async i=>{await i.decode();return {width:i.naturalWidth,height:i.naturalHeight}})}
 images.push(img);log('events/previews.jsonl',img);await im.close()
 }
 }catch(e){log('events/open-exception.jsonl',{id,w,issue,message:e.stack});console.log(id,w,e.message);await shot(p,'screens/open-exception-'+id+'-'+w+'.png').catch(()=>{})}finally{await c.close()}
 }))
 console.log(w,entries.length,images.length)
 }
 console.log('abnormal',entries.filter(d=>d.issue.length||d.screen!==d.w||d.width<d.scroll||!d.firstText).map(d=>[d.id,d.w,d.width,d.scroll,d.issue]))
})
