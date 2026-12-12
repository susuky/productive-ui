const {p,out,base,run,write,read,fs,aliases,delay,viewports,file,button,press,gotoChapter,add,showBookmarks,showChapters,navButton,focus,handout,folder,testIds,text,edit,expected,names,expectedLines,normalize,rel,logger,live,render,download,captureNav,move,marks,goMark,rename,removeTest,save,night,listeners}=require('./test-base.cjs')
write(folder+'/input/handout.md',text);write(folder+'/input/expected.md',expected)
write(folder+'/input/reference.json',{names,expectedLines,edit})
run(async({open,url})=>{
 for(const id of testIds){
 const {acts,log}=logger(id),dialogs=[]
 const s=await open(id)
 const {page,shot,ctx,issues}=s
 listeners(page,dialogs)
 let stage='open'
 try{
  await file(page);await showChapters(page)
  log('opened',await live(page));log('rendered',await render(page));log('chapters',await captureNav(page))
  await shot(rel(id,'opened'))
  stage='jumps'
  log('am',await move(page,0));await add(page,names[0]);log('addedAM',await marks(page))
  log('pm',await move(page,1))
  stage='edit'
  await page.keyboard.press('ArrowDown');await page.keyboard.insertText(edit);await delay(720)
  log('edited',await live(page));log('livePreview',await render(page));await shot(rel(id,'edited'))
  await page.keyboard.press('Control+z');await delay(300);log('undone',await live(page))
  if(acts.undone.text===text){await page.keyboard.insertText(edit);await delay(470)}
  log('restored',await live(page))
  stage='bookmark'
  await move(page,1);await add(page,'West gate');log('addedPM',await marks(page))
  log('renamed',await rename(page,'West gate',names[1]))
  await showChapters(page);await gotoChapter(page,/^What counts/)
  await add(page,'Temporary')
  log('temporary',await marks(page))
  log('delete',await removeTest(page))
  await shot(rel(id,'marks'))
  log('amBookmark',await goMark(page,names[0]))
  log('pmBookmark',await goMark(page,names[1]))
  stage='reading'
  await page.keyboard.press('Alt+r');await delay(430)
  log('reading',{focus:await focus(page),editor:await page.locator('.CodeMirror').isVisible(),preview:await render(page)})
  await shot(rel(id,'reading'))
  await page.keyboard.press('Alt+r');await delay(350);log('back',await live(page))
  log('night',await night(page));await shot(rel(id,'night'));log('day',await night(page))
  stage='save'
  log('saved',await save(page))
  stage='download-md'
  log('md',await download(page,id,'markdown'))
  stage='download-html'
  const html=await download(page,id,'html');log('html',{path:html.path,bytes:html.bytes,rendered:await render(page,html.content)})
  stage='download-json'
  const workspace=await download(page,id,'workspace')
  log('json',{path:workspace.path,bytes:workspace.bytes,body:JSON.parse(workspace.content)})
  stage='reload'
  await page.reload();await delay(550)
  log('reload',await live(page));log('reloadNames',await marks(page))
  log('reloadAm',await goMark(page,names[0]));log('reloadPm',await goMark(page,names[1]))
  await shot(rel(id,'reload'))
  stage='transfer'
  const other=await open(id,320,568)
  try{
   const phone=other.page;listeners(phone,dialogs)
   log('freshBefore',await live(phone))
   await file(phone,p.join(out,workspace.path));await delay(380)
   log('fresh',await live(phone));await other.shot(rel(id,'phone-open'))
   log('freshNames',await marks(phone));await other.shot(rel(id,'phone-marks'))
   log('freshAm',await goMark(phone,names[0]));log('freshPm',await goMark(phone,names[1]))
   await other.shot(rel(id,'phone-pm'))
   log('freshMd',await download(phone,id,'markdown','phone'))
   log('phoneIssues',other.issues)
  }finally{await other.ctx.close()}
  console.log(id,'done',acts.edited.text===expected,acts.md.content===expected,acts.fresh.text===expected,acts.freshMd.content===expected,acts.rendered.checks,acts.html.rendered.checks,acts.delete.method)
 }catch(e){const error={stage,message:e.message,stack:e.stack,snapshot:await s.body()};log('exception',error);await shot(rel(id,'exception'));console.log(id,stage,e.message.slice(0,360))}
 finally{log('issues',{issues,dialogs});await ctx.close()}
 }
})
