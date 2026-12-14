const fs=require('node:fs'),path=require('node:path')
const {run}=require('./browser.cjs')
for (let name of ['images','downloads']) fs.mkdirSync(name,{recursive:true})
const save=(file,data)=>fs.writeFileSync(file+'.json',JSON.stringify(data,null,2)+'\n')
const tasks=['Cue Desk','Tool Loans','SQL Workspaces']
const names=['Rehearsal cues','Tool lending','Sqlime workspaces']
const conditions=['No skill','Productive UI · release','Productive UI · candidate','Oil UI']
const ids=['no-skill','release','candidate','oil-ui']
function tools(p,actions) {
 const w=p.viewportSize().width, touch=w<1000,role=(r,name)=>p.getByRole(r,{name,exact:true}),button=s=>role('button',s),link=s=>role('link',s),box=s=>role('combobox',s)
 const settle=async()=>{await p.waitForTimeout(140)}
 const report=(op,info)=>{actions.push({width:w,url:p.url().replace(/^https?:\/\/[^/]+/,'') ,op,...info})}
 const focus=async()=>p.evaluate(()=>{
  let a=document.activeElement,b=a.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
  const fragments=[...a.getClientRects()].map(r=>({rect:[r.left,r.top,r.right,r.bottom],hit:a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}));return {fragments,label:a.getAttribute('aria-label')||a.innerText?.slice(0,55)||a.tagName,href:a.getAttribute('href'),rect:[b.left,b.top,b.right,b.bottom].map(Math.round),inView:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,unobstructed:a.contains(document.elementFromPoint(x,y)),focusVisible:a.matches(':focus-visible'),outline:getComputedStyle(a).outline}
 })
 const screen=async tag=>{let file='images/'+w+'-'+tag+'.jpg';await p.screenshot({path:file,quality:86});return file}
 const viewport=async()=>p.evaluate(()=>({client:[innerWidth,innerHeight],pageWidth:document.documentElement.scrollWidth,dpr:devicePixelRatio,language:navigator.language,touch:navigator.maxTouchPoints}))
 const activate=async(l,label,viaTab=false)=>{
   let tabs=0
   await l.waitFor({state:'visible'})
   if(touch)await l.tap()
   else {
     if(viaTab) {
       while(!await l.evaluate(el=>el===document.activeElement)){if(++tabs>85)throw Error('Tab travel exceeded '+label);await p.keyboard.press('Tab')}
     } else await l.focus()
     await p.keyboard.press('Enter')
   }
   await settle()
   report(label,{method:touch?'tap':tabs?tabs+' Tab → Enter':'Enter'})
 }
 const choose=async(label,val)=>{
  let s=box(label)
  if(touch){await s.tap();await p.keyboard.press('Escape');await s.selectOption({label:val})}
  else {
   await s.focus()
   let delta=await s.evaluate((el,t)=>Array.from(el.options).findIndex(o=>o.label===t)-el.selectedIndex,val)
   if(Math.abs(delta)>3) await s.selectOption({label:val})
   else for(let i=0;i<Math.abs(delta);i++){await s.focus();await p.keyboard.press(delta>0?'ArrowDown':'ArrowUp')}
  }
  await settle()
  report('choose '+label,{target:val,read:await s.locator('option:checked').textContent()})
 }
 const atRun=async()=>{await box('Skill').waitFor();return {task:await box('Task').locator('option:checked').textContent(),skill:await box('Skill').locator('option:checked').textContent(),command:await p.locator('code:visible').first().innerText(),trialDisplay:(await p.locator('main').innerText()).split('\n').filter(t=>/^Repetition|^Trial/.test(t)).slice(0,2)}}
 const goStudy=async url=>{await p.goto(url);await link('Original brief').first().waitFor()}
 return {touch,w,role,button,box,link,settle,report,activate,choose,screen,focus,viewport,atRun,goStudy}
}
module.exports={run,fs,path,tools,save,names,tasks,conditions,ids}

