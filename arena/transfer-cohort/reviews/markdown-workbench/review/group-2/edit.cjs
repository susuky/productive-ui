const {run,write,aliases,viewports,delay}=require('./harness.cjs')
const {file,button,press,nav,gotoChapter,focus,add,showBookmarks,showChapters,navButton}=require('./actions.cjs')
run(async({open})=>{for(const id of aliases){await Promise.all(viewports.map(async([w,h])=>{
 const {page,ctx,issues,shot,body}=await open(id,w,h)
 const root='edit/'+id+'/'+w+'x'+h,steps=[]
 try{
  await file(page);await showChapters(page)
  if(w===1440){
    const k=page.keyboard
    for(let i=0;i<28;i++){
      await k.press('Tab')
      let f=await focus(page)
      steps.push(f)
      if(f[0]==='BUTTON'&&(f[2]?.includes('Notes')||f[1]?.includes('Notes'))&&[f[1],f[2]].join(' ').includes('35')){await k.press('Enter');await delay(180);break}
      if(i>4&&f[0]==='TEXTAREA')break
    }
    console.log(id,'tab',JSON.stringify(steps).slice(0,1150))
    if(![...steps.at(-1)].join(' ').includes('35'))await gotoChapter(page,/^Notes\b/,1)
  }else await gotoChapter(page,/^Notes\b/,1)
  await add(page);await showBookmarks(page)
  await press(page.getByRole('navigation').getByRole('button',{name:/^South gate/}).first())
  await page.keyboard.press('ArrowDown');await page.keyboard.insertText('Checked at 17:00.')
  await delay(680);await shot(root+'-text')
  const txt=await body();await showChapters(page);await shot(root+'-index')
  write(root+'.json',{id,w,h,steps,issues,txt,index:await body()})
  console.log(id,w,h,txt.match(/.{0,45}Checked at 17:00.{0,50}/)?.[0])
 }catch(err){write(root+'-error.json',{id,w,h,steps,issues,err:err.message});console.log(id,w,h,err.message.slice(0,180))}
 await ctx.close()
}))}})
