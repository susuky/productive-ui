const {run,write,ids,file,delay,focus}=require('./ui.cjs')
run(async({open})=>{for(const id of ['M01','M04']){
 const {page,ctx,shot,body,issues}=await open(id)
 const steps=[]
 async function press(key){await page.keyboard.press(key);await delay(key==='Tab'?20:150);const target=await focus(page);steps.push([key,target]);return target.join(' ')}
 await file(page)
 let target=await press(id==='M04'?'Alt+n':'Alt+o')
 if(!await page.getByRole('navigation').first().isVisible())target=await press(id==='M04'?'Alt+n':'Alt+o')
 for(let i=0;i<20;i++){
  if(/Notes/.test(target)&&/35/.test(target)){await press('Enter');break}
  target=await press('Tab');if(steps.at(-1)[1][0]==='TEXTAREA')break
 }
 await press('Alt+b')
 if(await page.getByRole('dialog',{name:/^Add bookmark/}).isVisible()){
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText('Evening');await press('Enter')
 }
 await press('Alt+r');await press('Alt+r');await delay(330)
 await shot('explore/'+id+'-two-keys')
 const snapshot=await body()
 console.log(id,steps.map(([k,f])=>k+' '+(f[1]||f[2]||f[0]).slice(0,14)),snapshot.split('\n').filter(l=>l.length<130&&l.includes('Evening')))
 write('explore/'+id+'-two-keys.json',{steps,snapshot,issues});await ctx.close()
}})
