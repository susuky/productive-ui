const {run,write,read,get,root,out,ids,viewports,fs,p,handout,text,delay,press,button,focus,file,nav,navButton,shown,chapter,addBtn,add,goMark,markBtn,reading,editing,choose,saveDir,edit,source,mixed,mixedEdit,previous,long,input,cmState,article,tree,navText,rename,remove,download,work,key}=require('./tech.cjs')
const insert=async(page,content)=>{await page.keyboard.insertText(content);await delay(320)}
const cases={
 mixed:async({page,record:r,shot,base,dir,log})=>{
  await file(page,input('mixed.md'))
  r.initial=await cmState(page);r.untouched=await download(page,dir+'/mixed-original','markdown',mixed)
  await chapter(page,0);r.chapter=await cmState(page)
  for(const k of ['ArrowDown','ArrowDown','End'])await key(page,k,65)
  await insert(page,' New text.');r.edited=await cmState(page)
  r.image=await shot(base+'-edit')
  r.after=await download(page,dir+'/mixed-edited','markdown',mixedEdit)
  r.beforeRaw=read(r.untouched.path);r.afterRaw=read(r.after.path);r.expected=mixedEdit
 },
 empty:async({page,record:r,shot,base})=>{
  await file(page,input('blank.md'));r.initial=await cmState(page);r.chapters=await tree(page)
  await press(page.locator('#browsersavebutton'));await delay(390);r.saved=await cmState(page)
  await page.reload();await delay(510)
  r.reload=await cmState(page);r.image=await shot(base+'-empty')
  await page.locator('.CodeMirror textarea').first().focus()
  await insert(page,'## Recovered after empty document');r.retyped=await cmState(page)
  r.after=await tree(page);r.recovered=await shot(base+'-typed')
 },
 format:async({page,record:r,shot,base})=>{
  await file(page);await chapter(page,0)
  for(const keyname of ['b','i','k','l']){
   await key(page,'Control+a',35);await insert(page,'Gate');await key(page,'Control+a',35)
   await key(page,'Control+'+keyname,300);r[keyname]=await cmState(page)
  }
  r.image=await shot(base+'-format')
 },
 motion:async({page,record:r,shot,base})=>{
  await file(page);await chapter(page,1);r.initial=await cmState(page)
  await add(page,'Return');await chapter(page,0)
  await key(page,'Control+Home');await insert(page,'Intro\n\n')
  r.after=await navText(page);await goMark(page,'Return');r.moved=await cmState(page)
  r.movedShot=await shot(base+'-moved')
  await key(page,'Control+z',380)
  r.undo=await navText(page);await goMark(page,'Return');r.restored=await cmState(page)
  for(const k of ['ArrowDown','ArrowDown','End'])await key(page,k,65)
  r.before=await cmState(page);await reading(page)
  r.read=await cmState(page);r.readShot=await shot(base+'-read')
  await editing(page);r.back=await cmState(page);r.shot=await shot(base+'-back')
 },
 legacy:async({page,record:r,shot,base,url})=>{
  r.initial=await cmState(page)
  const waiter=page.waitForEvent('filechooser',{timeout:3000}).catch(()=>null)
  await page.locator('#openbutton').click()
  const chooser=await waiter;await chooser.setFiles(input('previous.md'));await delay(460)
  r.opened=await cmState(page)
  await page.locator('#browsersavebutton').click();await delay(370)
  r.saved=await cmState(page);r.upstreamShot=await shot(base+'-upstream')
  await page.goto(url(r.id),{waitUntil:'load',timeout:14000});await delay(540)
  r.restored=await cmState(page);r.chapters=await tree(page);r.shot=await shot(base+'-opened')
 },
 keyboard:async({page,record:r,shot,base})=>{
  await file(page)
  await delay(700)
  const log=[]
  async function track(k){const f=await focus(page);log.push([k,f]);return f.join(' ')}
  await track('initial')
  const shortcut=r.id==='M04'?'Alt+n':'Alt+o'
  await key(page,shortcut,300);let target=await track(shortcut)
  for(let i=0;i<20;i++){
   if(target.includes('Notes')&&target.includes('35')){await key(page,'Enter');await track('Enter');break}
   await key(page,'Tab',40);target=await track('Tab')
   if(log.at(-1)[1][0]==='TEXTAREA')break
  }
  r.focus=log;r.position=await cmState(page);r.shot=await shot(base+'-after')
 }
}
run(async env=>{for(const id of choose){
 const doc={}
 for(const fn of ['LICENSE','README.md']){
 const data=base=>fs.readFileSync(p.join(root,base,fn),'utf8')
 doc[fn]={same:data(id)===data('original/upstream'),lines:data(id).split('\n').length,upstream:data('original/upstream').split('\n').length}
 }
 write(saveDir+'/'+id+'/docs.json',doc)
 const queue=Object.entries(cases).filter(([name])=>!process.env.CASES||process.env.CASES.split(',').includes(name))
 await Promise.all(queue.map(([name,test])=>work(env,id,name,test,1440,900,name==='legacy')))
}})
