const {run,save,entries,sizes}=require('./host.cjs')
run(async start=>{for(const a of entries){await Promise.all(sizes.map(async size=>{let {p,c,m,width}=await start(a,size),file='live/'+a+'-'+width
await p.waitForTimeout(1450)
let ok=p.getByText('OK',{exact:true}).filter({visible:true}).first()
if(await ok.isVisible())await ok[m?'tap':'click']()
let trigger=p.getByText('Palettes',{exact:true}).filter({visible:true}).first()
await p.waitForTimeout(220);await p.screenshot({path:file+'.png'});console.log(file,await trigger.boundingBox().catch(()=>null), (await p.locator('body').innerText()).slice(0,90))
if(await trigger.isVisible()){try{await trigger[m?'tap':'click']();await p.waitForTimeout(250);await p.screenshot({path:file+'-open.png'})}catch(e){console.log(e.message.slice(0,260))}}
await c.close()}))}})

