const {run,write,ids,delay,button,press,file,nav,chapter,addBtn,focus}=require('./ui.cjs')
run(async({open})=>{for(const id of ids){await Promise.all([[1440,900],[320,480]].map(async([w,h])=>{
 const {page,ctx,body,shot,issues,dialogs}=await open(id,w,h)
 const f='explore/'+id+'-'+w+'-probe',r={issues,dialogs}
 try{
 await file(page);await nav(page);r.nav=await body();await chapter(page,1);r.jump=await focus(page)
 await press(addBtn(page));r.modal=await body();r.add=await focus(page)
 await shot(f)
 const name=page.getByRole('textbox',{name:/bookmark|name/i}).last()
 if(await name.isVisible()){await name.fill('South gate · 17:00');await page.keyboard.press('Enter');await delay(320);await nav(page,true);r.marks=await body()}
 }catch(e){r.exception=e.message;r.failure=await body()}
 write(f+'.json',r)
 console.log(id,w,r.jump,r.add,dialogs,r.exception?.slice(0,240),r.modal?.split('\n').filter(s=>s.length<180&&s.match(/dialog|name|bookmark|cancel|save|create|Line 35/i)).slice(-11),r.marks?.split('\n').filter(s=>s.includes('South gate')&&s.length<150))
 await ctx.close()
}))}})
