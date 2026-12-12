const {run,write,aliases,delay}=require('./harness.cjs'),{button,file,press,focus}=require('./actions.cjs')
run(async({open})=>{for(const id of aliases){
 const {page,ctx,body,shot}=await open(id)
 await file(page)
 const tips=await page.getByRole('button').evaluateAll(nodes=>nodes.map(x=>x.title).filter(s=>s.match(/Alt\+./)))
 const steps=[]
 const key=async k=>{await page.keyboard.press(k);await delay(k==='Tab'?20:200);const e=await page.evaluate(()=>{let x=document.activeElement;return [x.tagName,x.getAttribute('aria-label')||x.innerText?.slice(0,95),x.title]});steps.push([k,...e]);return e.join(' ')}
 const altPath=tips.find(t=>t.startsWith('Chapters'))?.match(/Alt\+./)?.[0]
 const altMark=tips.find(t=>t.startsWith('Add bookmark'))?.match(/Alt\+./)?.[0]
 if(altPath){
 let f=await key(altPath)
 if(!await page.getByRole('navigation').isVisible())f=await key(altPath)
 for(let i=0;i<25;i++){
  if(/Notes/.test(f)&&/35/.test(f)){await key('Enter');break}
  f=await key('Tab');if(f.startsWith('TEXTAREA'))break
 }
 }
 if(altMark){await key(altMark);if(await page.getByRole('dialog').isVisible()){await page.keyboard.insertText('Evening');await key('Enter');await delay(250)}}
 await key('Alt+r');await key('Alt+r')
 await shot('first-look/'+id+'-keyboard')
 const check=await body()
 write('first-look/'+id+'-keyboard.json',{tips,steps,check})
 console.log(id,JSON.stringify(tips),steps.map(s=>[s[0],s[2]?.slice(0,20)]),check.split('\n').filter(l=>l.includes('Evening')&&l.length<140))
 await ctx.close()
}})
