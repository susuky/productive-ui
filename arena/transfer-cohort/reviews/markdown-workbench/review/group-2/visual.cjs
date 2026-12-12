const {run,write,aliases,viewports,delay}=require('./harness.cjs')
const {file,button,press,nav,gotoChapter,focus,add,showBookmarks,showChapters,navButton}=require('./actions.cjs')
run(async({open})=>{for(const id of aliases){await Promise.all(viewports.map(async([w,h])=>{
 const {page,ctx,issues,shot,body}=await open(id,w,h)
 const root=(process.env.VIS||'visual')+'/'+id+'/'+w+'x'+h,steps=[]
 async function record(state){
  const path=await shot(root+'-'+state)
  const item={state,path,focus:await focus(page),screen:await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]),navVisible:await page.getByRole('navigation').isVisible(),snapshot:await body()}
  steps.push(item)
  if(state==='read'&&w===320&&h===480)console.log(id,'reader',item.snapshot.split('\n').filter(l=>/Edit|Write|Read|Back/.test(l)).map(l=>l.slice(0,110)))
 }
 page.on('dialog',async d=>{steps.push({dialog:d.message()});await d.accept()})
 try{
  await file(page)
  await record('initial')
  await showChapters(page);await record('chapters')
  await gotoChapter(page,/^Notes\b/,0);await record('morning')
  await gotoChapter(page,/^Notes\b/,1);await record('evening')
  await add(page,'South gate · 17:00',record);await record('modified')
  await showBookmarks(page);await record('bookmarks')
  await press(page.getByRole('navigation').getByRole('button',{name:/^South gate/}).first())
  await record('jump')
  await press(button(page,/^Read( document)?$/));await record('read')
  await press(button(page,/Edit|Write|Back to editor|^Read( document)?$/).first());await record('return')
  console.log(id,w,h,'done')
 }catch(err){steps.push({error:err.message});await record('error');console.log(id,w,h,'error',err.message.slice(0,240))}
 write(root+'.json',{id,w,h,steps,issues})
 await ctx.close()
}))}})
