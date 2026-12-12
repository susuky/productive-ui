const {run,write,read,get,root,out,ids,viewports,fs,p,handout,text,delay,press,button,focus,file,nav,navButton,shown,chapter,addBtn,add,goMark,markBtn,reading,editing,choose,saveDir,edit,source,mixed,mixedEdit,previous,long,input,cmState,article,tree,navText,rename,remove,download,work,key}=require('./tech.cjs')
const pos=long.split('\n').findIndex(l=>l.startsWith('Session 13 evening route'))-1
const visible=loc=>loc.evaluate(el=>{
 const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2
 return {label:el.innerText.slice(0,110),rect:[r.x,r.y,r.width,r.height],center:el.contains(document.elementFromPoint(cx,cy)),onScreen:r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight}
})
run(async env=>{for(const id of choose){
 await Promise.all(viewports.filter(([w,h])=>!process.env.SIZE||process.env.SIZE.split(',').includes(w+'x'+h)).map(async([w,h])=>{
 await work(env,id,'long-'+w+'x'+h,async({page,shot,record:r,base})=>{
 const note='Session Thirteen'
 const step=async(name,photo=true)=>{r[name]={...await cmState(page,false),nav:await shown(page),shot:photo?await shot(base+'-'+name):undefined}}
 r.expected=pos
 await file(page,input('long.md'));await delay(280);await step('start')
 r.navCount=(await tree(page)).length
 const target=page.getByRole('navigation').getByRole('button',{name:/^Notes\b/}).nth(25)
 r.target=await visible(target)
 await chapter(page,25);await step('jump')
 await add(page,note);await step('added')
 await nav(page,true);r.markBefore=await visible(markBtn(page,note))
 r.menu=await shot(base+'-bookmarks')
 await goMark(page,note);await step('atBookmark')
 await reading(page);await delay(420)
 r.paragraph=await visible(page.locator('#out p').filter({hasText:'Session 13 evening route'}).first())
 r.view=await page.locator('#out').evaluate(el=>{const {x,y,width,height}=el.getBoundingClientRect();return {x,y,width,height,scrollTop:el.scrollTop,atTop:document.elementFromPoint(x+width/2,y+45)?.innerText?.slice(0,170)}})
 await step('reading');await editing(page);await step('returned')
 if(w===320&&h===480){
 r.dialog=await rename(page,note,'Evening return')
 r.renamed=await visible(markBtn(page,'Evening return'));r.renamedShot=await shot(base+'-renamed')
 await goMark(page,'Evening return');await step('jumpRenamed')
 r.removed=await remove(page,id,'Evening return',false);r.removedShot=await shot(base+'-removed')
 }
 },w,h)
 }))
}})
