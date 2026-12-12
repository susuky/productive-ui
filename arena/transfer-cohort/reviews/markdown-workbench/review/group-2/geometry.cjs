const {p,out,base,run,write,read,fs,aliases,delay,viewports,file,button,press,gotoChapter,add,showBookmarks,showChapters,navButton,focus,handout,folder,testIds,text,edit,expected,names,expectedLines,normalize,rel,logger,live,render,download,captureNav,move,marks,goMark,rename,removeTest,save,night,listeners}=require('./test-base.cjs')
run(async({open})=>{for(const id of testIds){await Promise.all(viewports.map(async([w,h])=>{
 const s=await open(id,w,h),{page,ctx,shot}=s
 const measure=async()=>page.evaluate(()=>{
  const nav=document.querySelector('nav'), cm=document.querySelector('.CodeMirror')
  const n=nav.getBoundingClientRect(),c=cm.getBoundingClientRect()
  const area=Math.max(0,Math.min(c.right,n.right)-Math.max(c.left,n.left))*Math.max(0,Math.min(c.bottom,n.bottom)-Math.max(c.top,n.top))
  return {centerEditor:!!document.elementFromPoint(c.left+c.width/2,c.top+c.height/2).closest('.CodeMirror'),navWidth:n.width,editorWidth:c.width,editorHeight:c.height,overlapPct:+(100*area/(c.width*c.height)).toFixed(2),inert:!!cm.closest('[inert]'),horizontalOverflow:document.documentElement.scrollWidth-innerWidth}
 })
 const report={id,w,h}
 try{
  await file(page,p.join(out,folder,'input','long.md'))
  report.initial=await measure()
  await showChapters(page);await gotoChapter(page,/^Notes\b/,25)
  report.jump=await measure()
  await add(page,'Deep note')
  report.afterAdd=await measure()
  await shot(rel(id,'deep-'+w+'x'+h+'-after-add'))
  await showBookmarks(page)
  const mark=page.getByRole('navigation').getByRole('button',{name:/^Deep note/}).first()
  report.markBeforeScrolling=await mark.boundingBox()
  await shot(rel(id,'deep-'+w+'x'+h+'-nav'))
  await press(mark)
  report.afterMark=await measure()
  console.log(id,w,h,report.afterAdd.overlapPct,report.afterAdd.inert,Math.round(report.markBeforeScrolling.y),report.afterMark.overlapPct)
 }catch(e){report.exception=e.message;console.log(id,e.message.slice(0,150))}
 finally{write(rel(id,'geometry-'+w+'x'+h+'.json'),report);await ctx.close()}
}))}})
