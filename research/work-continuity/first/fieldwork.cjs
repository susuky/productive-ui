module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
const check=async(h,r,q,state)=>{await h.locator('#rowNumber').waitFor();let t=await snap(h,state);mark(state,[r,q]);assert(t.text.includes('Row '+r+' of 90'));assert(t.text.includes('\n'+q+'\n'))}
await hit(g,'Weave')
for(let [n,count] of [[54,407],[34,627]]){
 await id('rowNumber').fill(String(n));w===1440?await key(g,btn(g,'Go')):await hit(g,'Go');await check(g,n,count,'row'+n)
}
await hit(g,'Undo jump');await check(g,54,407,'undo')
await hit(g,'Export');let f=await download(g,id('downloadFile'),'bloom.json');assert.equal(JSON.parse(read(f)).done,53)
await g.keyboard.press('Escape');await g.reload();await check(g,54,407,'reload');let c=g.context();await g.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await c.setOffline(true);let h=await page(a,w,c);await check(h,54,407,'offline');await c.setOffline(false)
let k=await page(a,w);await put(k,f);await check(k,54,407,'restored');await hit(k,'New');await snap(k,'new');mark('empty menu',(await ui(k)).slice(-480));await k.locator('#title').fill('New pattern');await hit(k,'Create');await snap(k,'empty');await k.context().close()

}
