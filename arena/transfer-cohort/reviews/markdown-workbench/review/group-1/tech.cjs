const ui=require('./ui.cjs')
const {run,write,read,get,root,out,ids,viewports,fs,p,handout,text,delay,press,button,focus,file,nav,navButton,shown,chapter,addBtn,add,goMark,markBtn,reading,editing}=ui
const choose=ids.filter(id=>!process.env.IDS||process.env.IDS.split(',').includes(id))
const saveDir=process.env.ATTEMPT||'run-1'
const edit='Checked at 17:00. 南門，Léo'
const source=text.replace('## Notes\n\nThe evening','## Notes\n'+edit+'\nThe evening')
const mixed='# Workshop\r\n\r\nAn untouched line.\n\n## Notes\r\n\r\nThe evening.\r\n'
const mixedEdit=mixed.replace('The evening.','The evening. New text.')
const previous='# Prior session\n\nMy note · 山\n\n## Draft\n\nRecovered.\n'
const long=Array.from({length:16},(_,index)=>text.replace('Field notes: observation workshop','Field notes: observation workshop '+(index+1)).replace('The evening route','Session '+(index+1)+' evening route')).join('\n')
const input=name=>p.join(out,'inputs',name)
const outputs={'reference.md':source,'mixed.md':mixed,'mixed-edit.md':mixedEdit,'blank.md':'','previous.md':previous,'long.md':long,'handout.md':text}
for(const [key,content] of Object.entries(outputs))if(!fs.existsSync(input(key)))write('inputs/'+key,content)
const cmState=async(page,full=true)=>page.evaluate(full=>{
 const cm=document.querySelector('.CodeMirror').CodeMirror,c=cm.getCursor(),v=cm.getValue()
 const rect=document.querySelector('.CodeMirror').getBoundingClientRect(),probe=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
 const color=sel=>getComputedStyle(document.querySelector(sel)).backgroundColor
 const out=document.querySelector('#out')
 return {line:c.line+1,ch:c.ch,lineText:cm.getLine(c.line),next:cm.getLine(c.line+2),text:full?v:undefined,length:v.length,focused:cm.hasFocus(),stored:full?localStorage.getItem('content'):undefined,version:CodeMirror.version,editor:[rect.x,rect.y,rect.width,rect.height],hit:!!(rect.width&&rect.height&&probe?.closest('.CodeMirror')),screen:[innerWidth,innerHeight,document.documentElement.scrollWidth],background:[color('body'),color('.CodeMirror'),color('#out')],night:document.querySelector('#nightbutton')?.getAttribute('aria-pressed'),visible:!!out?.clientWidth}
},full)
const article=(page,standalone=false)=>page.evaluate(standalone=>{
 const body=standalone?document.body:document.getElementById('out')
 const all=selector=>Array.from(body.querySelectorAll(selector))
 return {heads:all('h1,h2,h3').map(e=>[e.tagName,e.textContent.trim()]),grid:all('table tr').map(row=>[...row.cells].map(e=>e.textContent)),code:all('pre code').map(e=>e.textContent),boxes:all('input[type=checkbox]').map(e=>[e.checked,e.disabled]),footnotes:all('.footnote-item').map(e=>e.textContent.trim()),refs:all('.footnote-ref a').map(e=>e.getAttribute('href')),content:body.textContent.trim()}
},standalone)
const tree=async page=>{await nav(page);return page.getByRole('navigation').getByRole('button').evaluateAll(items=>items.map(el=>{
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node,x;while(node=w.nextNode()){if(!node.textContent.trim()||node.parentElement.closest('[aria-hidden=true]'))continue;const range=document.createRange();range.selectNodeContents(node);x=range.getBoundingClientRect().x;break}
 return {label:el.innerText.replace(/\s+/g,' '),accessible:el.ariaLabel,title:el.title,x}
}).filter(e=>/L\d+$/.test(e.label)))}
const navText=async page=>{await nav(page,true);return page.getByRole('navigation').getByRole('button').evaluateAll(els=>els.map(el=>[el.innerText.trim().replace(/\s+/g,' '),el.ariaLabel]))}
async function rename(page,from,to){
 await nav(page,true)
 await press(button(page.getByRole('navigation'),new RegExp('^Rename.*'+from)))
 const dialog=page.locator('dialog[open]').last()
 const before=await dialog.ariaSnapshot()
 if(page.viewportSize().width<600){await dialog.getByRole('textbox').fill(to);await press(dialog.locator('button[type=submit],button.primary').first())}
 else{await page.keyboard.press('Control+a');await page.keyboard.insertText(to);await page.keyboard.press('Enter')}
 await delay(210)
 return before
}
async function remove(page,id,name,restore=true){
 await nav(page,true)
 const start=async()=>{if(id==='M01'){await press(button(page.getByRole('navigation'),new RegExp('^Rename.*'+name)));await press(page.locator('#removeMark'))}
 else await press(button(page.getByRole('navigation'),new RegExp('^Remove.*'+name)))}
 const confirm=page.locator(id==='M01'?'#confirmRemove':'#confirm')
 const log={}
 await start()
 if(id==='M01'||id==='M03'){
 log.modal=await page.locator('dialog[open]').last().ariaSnapshot()
 if(restore){
 await press(button(page.locator('dialog[open]').last(),/^Cancel$/))
 log.cancel=await markBtn(page,name).count()
 if(id==='M01')await press(page.locator('#removeMark'));else await start()
 }
 await press(confirm)
 }else if(restore){
 log.removed=await markBtn(page,name).count()
 await press(button(page,/^Undo$/));log.restored=await markBtn(page,name).count()
 await start()
 }
 log.left=await markBtn(page,name).count()
 return log
}
async function download(page,base,type='markdown',reference){
 const trigger=button(page,/^Download\b/)
 if(!await trigger.isVisible())await press(button(page,/^More options/))
 await press(trigger)
 const waiter=page.waitForEvent('download',{timeout:4500}).catch(()=>null)
 await press(page.locator('#saveas-'+type))
 const dl=await waiter
 if(!dl)throw Error('no download '+type)
 const path=base+({markdown:'.md',html:'.html',workspace:'.json'})[type]
 await dl.saveAs(p.join(out,path))
 const data=fs.readFileSync(p.join(out,path))
 return {path,name:dl.suggestedFilename(),bytes:data.length,expectedBytes:reference!=null?Buffer.byteLength(reference):undefined,equal:reference!=null?data.equals(Buffer.from(reference)):undefined}
}
async function work(env,id,task,fn,w=1440,h=900,original=false){
 const dir=saveDir+'/'+id,base=dir+'/'+task
 const record={id,task,screen:[w,h],start:new Date().toISOString()}
 const items=[]
 const open=async (source=id,width=w,height=h)=>{const v=await env.open(source,width,height);items.push(v);return v}
 const log=async (stage,info)=>{record[stage]=info;write(base+'.json',record)}
 try{
 const app=await open(original?'original/upstream':id)
 await fn({...env,...app,record,log,open,base,dir})
 }catch(e){
 record.error=e.stack
 record.snapshots=await Promise.all(items.map(async({shot,body},i)=>({image:await shot(base+'-stopped-'+i).catch(()=>null),body:await body().catch(()=>null)})))
 }finally{
 record.contexts=items.map(({issues,dialogs})=>({issues,dialogs}));record.end=new Date().toISOString();write(base+'.json',record)
 await Promise.all(items.map(({ctx})=>ctx.close()))
 console.log(id,task,record.error?.slice(0,260)||'done')
 }
}
const key=async(page,k,ms=140)=>{await page.keyboard.press(k);await delay(ms)}
module.exports={...ui,choose,saveDir,edit,source,mixed,mixedEdit,previous,long,input,cmState,article,tree,navText,rename,remove,download,work,key}
