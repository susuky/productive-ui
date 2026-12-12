const {p,out,base,run,write,read,fs,aliases,delay,viewports,file,button,press,gotoChapter,add,showBookmarks,showChapters,navButton,focus,handout,folder,testIds,text,edit,expected,names,expectedLines,normalize,rel,logger,live,render,download,captureNav,move,marks,goMark,rename,removeTest,save,night,listeners}=require('./test-base.cjs')
const {pathToFileURL}=require('node:url')
const count=16,blocks=Array.from({length:count},(_,index)=>text.replace('Field notes: observation workshop','Field notes: observation workshop '+(index+1)).replace('The evening route','Session '+(index+1)+' evening route')).join('\n')
const target=13,second=(target-1)*44+35
write(folder+'/input/long.md',blocks)
async function locate(page){
 const info=await live(page);delete info.text;delete info.storage
 return {...info,navVisible:await page.getByRole('navigation').isVisible(),geometry:await page.evaluate(()=>{
  const box=document.querySelector('.CodeMirror').getBoundingClientRect()
  const x=Math.max(1,box.left+box.width*.5),y=Math.max(1,box.top+box.height*.5)
  return {viewport:[innerWidth,innerHeight],size:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],box:[box.x,box.y,box.width,box.height],centerEditor:!!document.elementFromPoint(x,y)?.closest('.CodeMirror')}
 })}
}
run(async({open,url,browser})=>{
 for(const id of testIds){
  const t=JSON.parse(read(rel(id,'progress.json')))
  const htmlPage=await browser.newPage({viewport:{width:1000,height:900}})
  await htmlPage.goto(pathToFileURL(p.join(out,t.html.path)).href)
  const actual=await htmlPage.evaluate(()=>({charset:document.characterSet,headings:Array.from(document.querySelectorAll('h1,h2,h3'),e=>e.innerText),content:document.body.innerText,checks:Array.from(document.querySelectorAll('input[type=checkbox]'),e=>[e.checked,e.disabled]),rowCount:document.querySelectorAll('table tr').length,notes:document.querySelectorAll('.footnote-item').length}))
  await htmlPage.screenshot({fullPage:true,path:p.join(out,rel(id,'opened-html.png'))});write(rel(id,'opened-html.json'),actual)
  console.log(id,'html',actual.charset,actual.checks,actual.content.includes(edit))
  await htmlPage.close()
  await Promise.all(viewports.map(async([w,h])=>{
   const s=await open(id,w,h),{page,ctx,shot,issues}=s
   const path=rel(id,'long-'+w+'x'+h)
   const result={w,h,issues,target,expectedLine:second,expectedChapters:count*7,dialogs:[]}
   listeners(page,result.dialogs)
   try{
    await file(page,p.join(out,folder,'input','long.md'));await showChapters(page)
    const nav=page.getByRole('navigation')
    const regexes=[/^Field notes/,/^Before you start/,/^Notes\b/,/^What counts/,/^Repeat visits/,/^Handoff/]
    result.groups=[]
    for(const reg of regexes)result.groups.push(await nav.getByRole('button',{name:reg}).count())
    result.fake=await nav.getByRole('button',{name:/^This is code/}).count()
    result.chapterCount=result.groups.reduce((x,y)=>x+y,0)
    await gotoChapter(page,/^Notes\b/,2*target-1)
    result.jump=await locate(page)
    if(w===1440) {
     const trigger=page.getByRole('button',{name:/^Add bookmark$/}).first()
     const key=(await trigger.getAttribute('title'))?.match(/Alt\+.|Ctrl\+Shift\+./)?.[0]?.replace('Ctrl','Control')
     result.key=key
     if(key)await page.keyboard.press(key)
     if(await page.getByRole('dialog').isVisible()){await page.keyboard.insertText('Session Thirteen');await page.keyboard.press('Enter');await delay(300);result.byKeys=true}
     else{result.byKeys=false;await add(page,'Session Thirteen')}
    }else await add(page,'Session Thirteen')
    await showBookmarks(page)
    const bk=nav.getByRole('button',{name:/^Session Thirteen/}).first()
    result.preJumpButton=await bk.boundingBox()
    if(w===320&&h===480){
      await press(button(page,/^Rename.*Session Thirteen/))
      const dialog=page.getByRole('dialog')
      await dialog.getByRole('textbox').tap()
      await dialog.getByRole('textbox').fill('Session Thirteen · PM')
      await press(dialog.getByRole('button',{name:/Rename|Save/}).first())
      await showBookmarks(page)
      result.renamed=await nav.getByRole('button',{name:/^Session Thirteen · PM/}).isVisible()
    }
    await press(bk)
    result.mark=await locate(page)
    await press(button(page,/^Read( document)?$/))
    await delay(350)
    result.read=await page.evaluate(target=>{
      const el=Array.from(document.querySelectorAll('#out p')).find(e=>e.innerText.includes('Session '+target+' evening route'))
      const t=el?.getBoundingClientRect(),r=document.querySelector('#out').getBoundingClientRect()
      return {lineTop:t?.top,within:!!t&&t.top>=r.top&&t.bottom<=r.bottom,area:[r.top,r.bottom]}
    },target)
    await shot(path+'-read')
    await press(button(page,/^Edit( document)?$/))
    await delay(220)
    result.back=await locate(page)
    await shot(path+'-back')
    if(w===320&&h===480){
      await showBookmarks(page)
      await press(button(page,/^Remove.*Session Thirteen/))
      const dialog=page.getByRole('dialog')
      if(await dialog.isVisible())await press(dialog.getByRole('button',{name:'Remove',exact:true}))
      await showBookmarks(page)
      result.removed=!await bk.isVisible()
    }
    console.log(id,w,h,result.chapterCount,result.jump.line,result.mark.line,result.read.within,result.back.line,result.back.geometry.centerEditor,result.renamed,result.removed,result.key,result.byKeys)
   }catch(e){result.exception={message:e.message,stack:e.stack,snapshot:(await s.body()).slice(0,2500)};console.log(id,w,h,e.message.slice(0,200));await shot(path+'-exception')}
   finally{write(path+'.json',result);await ctx.close()}
  }))
 }
})
