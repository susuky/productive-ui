const {p,out,base,run,write,read,fs,aliases,delay,viewports}=require('./harness.cjs')
const {file,button,press,gotoChapter,add,showBookmarks,showChapters,navButton,focus,handout}=require('./actions.cjs')
const folder=process.env.ATTEMPT||'run-1'
const testIds=process.env.IDS?.split(',')||aliases
const text=fs.readFileSync(handout,'utf8'),edit='Checked at 17:00. 南門，Léo'
const expected=text.replace('## Notes\n\nThe evening','## Notes\n'+edit+'\nThe evening')
const names=['North gate · 07:30','South gate · 17:00']
const expectedLines=text.split('\n').flatMap((s,i)=>([1,5,14,18,31,35,39].includes(i+1)?[{title:s.replace(/^#+ /,''),line:i+1,level:s.indexOf(' ')}]:[]))
const normalize=s=>s.replace(/\r\n?/g,'\n')
const rel=(id,name)=>folder+'/'+id+'/'+name
const logger=id=>{let acts={};return {acts,log:(key,val)=>{acts[key]=val;write(rel(id,'progress.json'),acts)}}}
const live=page=>page.evaluate(()=>{const cm=document.querySelector('.CodeMirror')?.CodeMirror;const c=cm.getCursor(),r=cm.cursorCoords(null,'window'),s=cm.getScrollerElement().getBoundingClientRect();return {version:CodeMirror.version,text:cm.getValue(),line:c.line+1,ch:c.ch,lineText:cm.getLine(c.line),focused:cm.hasFocus(),visible:r.top>=s.top-2&&r.top<Math.min(s.bottom,innerHeight),cursorTop:r.top,screen:[innerWidth,innerHeight],storage:localStorage.getItem('content')}})
async function render(page,html){
 return page.evaluate(html=>{
  const root=html==null?document.querySelector('#out'):new DOMParser().parseFromString(html,'text/html').body
  const all=s=>Array.from(root.querySelectorAll(s)),txt=e=>e.textContent.trim()
  return {headings:all('h1,h2,h3,h4,h5,h6').map(e=>[e.tagName,txt(e)]),table:all('table tr').map(r=>Array.from(r.children).map(txt)),
  checks:all('input[type=checkbox]').map(e=>[e.checked,e.disabled]),list:all('ul li').map(txt),code:all('pre code').map(txt),note:all('.footnote-item').map(txt),references:all('.footnote-ref a').map(e=>[txt(e),e.hash]),edited:root.textContent.includes('Checked at 17:00. 南門，Léo'),top:all('h2').filter(e=>txt(e)==='Notes').map(e=>e.getBoundingClientRect().top),raw:root.innerText?.slice(-340)}
 },html)
}
async function download(page,id,kind,label=kind){
 const ctl=page.locator('#savebutton')
 if(!await ctl.isVisible())await press(button(page,/More options/))
 await press(ctl)
 const action=kind==='workspace'?page.locator('#saveas-workspace, dialog #workspace').first():page.locator('#saveas-'+kind)
 const pending=page.waitForEvent('download',{timeout:5000}).catch(()=>null)
 await press(action)
 const dl=await pending
 if(!dl)throw Error('download not observed '+kind)
 const path=rel(id,'downloads/'+label+'/'+dl.suggestedFilename())
 await dl.saveAs(p.join(out,path))
 const bytes=fs.readFileSync(p.join(out,path))
 return {path,bytes:bytes.length,content:bytes.toString('utf8')}
}
async function captureNav(page){
 const items=page.getByRole('navigation')
 return {snapshot:await items.ariaSnapshot(),buttons:await items.getByRole('button').evaluateAll(nodes=>nodes.map(b=>{
  const walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT)
  let n;const spans=[]
  while(n=walker.nextNode()){if(!n.textContent.trim())continue;const r=document.createRange();r.selectNode(n);spans.push([n.textContent,Math.round(r.getBoundingClientRect().left)])}
  return {text:b.innerText,aria:b.getAttribute('aria-label'),class:b.className,title:b.title,spans}
 }))}
}
async function move(page,n){await showChapters(page);await gotoChapter(page,/^Notes\b/,n);await delay(170);return live(page)}
async function marks(page){await showBookmarks(page);return (await captureNav(page)).snapshot}
async function goMark(page,name){await showBookmarks(page);await press(page.getByRole('navigation').getByRole('button',{name:new RegExp('^'+name)}).first());await delay(100);return live(page)}
async function rename(page,old,newName){
 await showBookmarks(page)
 await press(button(page,new RegExp('^Rename.*'+old)))
 const field=page.getByRole('dialog').getByRole('textbox')
 await field.fill(newName)
 await page.keyboard.press('Enter')
 await delay(260)
 return marks(page)
}
async function removeTest(page){
 await showBookmarks(page)
 const del=button(page,/^Remove.*Temporary/),dialog=page.getByRole('dialog')
 await press(del)
 let method,recovered,removed
 if(await dialog.isVisible()){
   method='Cancel'
   await press(dialog.getByRole('button',{name:'Cancel'}))
   recovered=await marks(page)
   await press(del);await press(dialog.getByRole('button',{name:'Remove',exact:true}))
 }else if(await button(page,/^Undo$/i).isVisible()){
   method='Undo'
   await press(button(page,/^Undo$/i))
   recovered=await marks(page)
   await press(del)
 }else method='immediate'
 removed=await marks(page)
 return {method,recovered,removed}
}
async function save(page){
 if(!await page.locator('#browsersavebutton').isVisible())await press(button(page,/More options/))
 await press(page.locator('#browsersavebutton'))
 await delay(390);return live(page)
}
async function night(page){
 const night=page.locator('#nightbutton')
 if(!await night.isVisible())await press(button(page,/More options/))
 await press(night)
 return page.evaluate(()=>({pressed:document.querySelector('#nightbutton').getAttribute('aria-pressed'),classes:document.body.className,out:getComputedStyle(document.querySelector('#out')).color,bg:getComputedStyle(document.querySelector('#out')).backgroundColor}))
}
function listeners(page,dialogs){page.on('dialog',async d=>{dialogs.push([d.type(),d.message()]);await d.accept()})}
module.exports={p,out,base,run,write,read,fs,aliases,delay,viewports,file,button,press,gotoChapter,add,showBookmarks,showChapters,navButton,focus,handout,folder,testIds,text,edit,expected,names,expectedLines,normalize,rel,logger,live,render,download,captureNav,move,marks,goMark,rename,removeTest,save,night,listeners}

