const {run,write,ids,delay,viewports,button,press,file,nav,chapter,addBtn,focus,shown,add,goMark,reading,editing}=require('./ui.cjs')
run(async({open})=>{for(const id of ids){await Promise.all(viewports.map(async([w,h])=>{
 const {page,ctx,body,shot,issues,dialogs}=await open(id,w,h)
 const root=(process.env.VIS||'visual')+'/'+id+'/'+w+'x'+h,steps=[]
 async function record(key){const path=await shot(root+'-'+key);steps.push({key,path,focus:await focus(page),nav:await shown(page),screen:await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]),snapshot:await body()})}
 try{
 await file(page);await record('initial')
 await nav(page);await record('chapters')
 await chapter(page,0);await record('morning')
 await chapter(page,1);await record('evening')
 await add(page,'South gate · 17:00',record);await record('modified')
 await nav(page,true);await record('bookmarks')
 await goMark(page,'South gate');await record('jump')
 await reading(page);await record('read')
 await editing(page);await record('back')
 await page.keyboard.press('ArrowDown');await page.keyboard.insertText('Checked at 17:00.');await delay(750)
 await record('text')
 console.log(id,w,h,steps.map(s=>s.nav?s.key:'').filter(Boolean).join(','),steps.at(-1).snapshot.includes('Checked at 17:00.'))
 }catch(e){steps.push({error:e.message});await record('error');console.log(id,w,h,'error',e.message.slice(0,150))}
 write(root+'.json',{id,w,h,steps,issues,dialogs});await ctx.close()
}))}})
