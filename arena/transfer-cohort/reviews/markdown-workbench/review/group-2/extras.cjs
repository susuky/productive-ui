const {p,out,base,run,write,read,fs,aliases,delay,viewports,file,button,press,gotoChapter,add,showBookmarks,showChapters,navButton,focus,handout,folder,testIds,text,edit,expected,names,expectedLines,normalize,rel,logger,live,render,download,captureNav,move,marks,goMark,rename,removeTest,save,night,listeners}=require('./test-base.cjs')
const legacy='# Prior session\n\nMy note · 山\n\n## Draft\n\nRecovered.\n'
const initial='## Recovered after empty document'
const mixed='# Workshop\r\n\r\nAn untouched line.\n\n## Notes\r\n\r\nThe evening.\r\n'
const mixExpected=mixed.replace('The evening.', 'The evening. New text.')
write(folder+'/input/old.md',legacy);write(folder+'/input/empty.md','');write(folder+'/input/mixed.md',mixed);write(folder+'/input/mixed-edited.md',mixExpected)
const f=n=>p.join(out,folder,'input',n+'.md')
const insert=async(page,t)=>{await page.keyboard.insertText(t);await delay(190)}
async function upstream(s,which){
 const pending=s.page.waitForEvent('filechooser')
 await s.page.locator('#openbutton').click()
 await (await pending).setFiles(which)
 await delay(450)
}
run(async({open,url,browser})=>{
 const reference=await open('original/upstream')
 try{
 await upstream(reference,handout)
 const loaded=await live(reference.page),rendered=await render(reference.page)
 await reference.shot(folder+'/input/upstream-loaded')
 await upstream(reference,f('old'))
 await reference.page.locator('#browsersavebutton').click()
 await delay(400)
 const stored=await live(reference.page)
 write(folder+'/input/upstream.json',{loaded,rendered,stored,issues:reference.issues})
 console.log('Upstream',loaded.version,rendered.checks,stored.storage===legacy)
 await reference.shot(folder+'/input/upstream-saved')
 }finally{await reference.ctx.close()}
 for(const id of testIds){
 await Promise.all(['legacy','format','empty','mixed','reflow'].map(async test=>{
   const s=await open(test==='legacy'?'original/upstream':id)
   const {page,ctx,shot,issues}=s
   const r={id,test,issues,dialogs:[]}
   listeners(page,r.dialogs)
   try{
    if(test==='legacy'){
     await upstream(s,f('old'))
     await page.locator('#browsersavebutton').click();await delay(240)
     r.prior=await live(page)
     await page.goto(url(id));await delay(480)
     r.reopened=await live(page);r.chapters=await captureNav(page)
     await shot(rel(id,'legacy'))
    }
    if(test==='format'){
     await file(page)
     await move(page,0)
     r.keys={}
     for(const key of ['b','i','k','l']){
      await page.keyboard.press('Control+a');await insert(page,'Gate')
      await page.keyboard.press('Control+a');await page.keyboard.press('Control+'+key)
      await delay(260)
      r.keys[key]=(await live(page)).text
     }
     await shot(rel(id,'format'))
    }
    if(test==='empty'){
     await file(page,f('empty'));await delay(400)
     r.opened=await live(page);r.nav=await captureNav(page);await shot(rel(id,'empty'))
     r.saved=await save(page)
     await page.reload();await delay(380);r.reopened=await live(page)
     await page.getByRole('textbox',{name:/Markdown (source|editor)/}).focus()
     await insert(page,initial);await delay(420)
     r.newText=await live(page);r.afterEdit=await captureNav(page)
     await shot(rel(id,'empty-edited'))
    }
    if(test==='mixed'){
     await file(page,f('mixed'))
     r.initialDownload=await download(page,id,'markdown','mixed')
     await gotoChapter(page,/^Notes/)
     await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown')
     await page.keyboard.press('End');await insert(page,' New text.');await delay(260)
     r.edited=await live(page)
     r.download=await download(page,id,'markdown','mixed-edited')
     r.initialMatches=r.initialDownload.content===mixed
     r.editorMatches=r.edited.text===normalize(mixExpected)
     r.matches=r.download.content===mixExpected
     await shot(rel(id,'mixed'))
    }
    if(test==='reflow'){
     await file(page);await move(page,1);await add(page,'Second marker')
     await move(page,0)
     await page.keyboard.press('Control+Home');await insert(page,'Intro\n\n')
     await delay(380)
     r.afterInsert=await goMark(page,'Second marker')
     await shot(rel(id,'after-insert'))
     await page.keyboard.press('Control+z');await delay(330)
     r.afterUndo=await goMark(page,'Second marker')
     await shot(rel(id,'after-undo'))
     await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await page.keyboard.press('End')
     r.start=await live(page)
     await page.keyboard.press('Alt+r');await delay(360);await page.keyboard.press('Alt+r');await delay(330)
     r.return=await live(page)
    }
    console.log(id,test,test==='mixed'?[r.initialMatches,r.editorMatches,r.matches]:test==='reflow'?[r.afterInsert.line,r.afterUndo.line,r.start.line,r.start.ch,r.return.line,r.return.ch]:test==='format'?r.keys:test==='empty'?[r.reopened.text,r.newText.text]:r.reopened.text===legacy)
   }catch(e){r.exception={message:e.message,stack:e.stack,snapshot:await s.body()};console.log(id,test,e.message.slice(0,260));await shot(rel(id,test+'-error'))}
   finally{write(rel(id,test+'.json'),r);await ctx.close()}
 }))
 }
})
