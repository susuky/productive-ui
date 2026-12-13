const {init,run,inputs,viewports}=require('./base.cjs')
const {prepare,names}=require('./visual.cjs')
const fs=require('fs'),path=require('path')
const dirs=(alias,w=1440,h=900)=>path.resolve('review/tests',alias+'-'+w+'x'+h)
async function start(b,a,w,h,group='tests'){
 const s=await init(b,a,w,h,group)
 const {page,button,hit,note,shot,get,send,touch,write}=s
 const five=a==='P05', spin=page.getByRole('spinbutton')
 const pos=loc=>loc.evaluate(el=>{
    const {x,y,width,height}=el.getBoundingClientRect()
    const cx=x+width/2,cy=y+height/2
    const target=document.elementFromPoint(cx,cy)
    const scrolls=[]
    for(let p=el.parentNode;p&&p.nodeType===1;p=p.parentNode)if(p.scrollHeight>p.clientHeight+2)scrolls.push([p.tagName,p.scrollTop,p.scrollHeight,p.clientHeight])
    return {x,y,width,height,inView:x>=0&&y>=0&&x+width<=innerWidth+1&&y+height<=innerHeight+1,enabled:!el.disabled,centerHits:el.contains(target),focused:document.activeElement===el,value:el.value,text:el.innerText,scrollX,scrollY,scrolls,bodyWidth:document.documentElement.scrollWidth,viewport:[innerWidth,innerHeight]}
 })
 const state=async(id,title='蔥花蛋拌飯')=>{
   const heading=page.getByRole('heading',{name:title,exact:true})
   const rows=await page.getByRole('checkbox').evaluateAll(items=>items.map(el=>({text:el.getAttribute('aria-label'),on:el.checked})))
   const ui={heading:await pos(heading),spin:await pos(spin),plus:await pos(button('增加一份')),minus:await pos(button('減少一份')),csv:await pos(button('下載 CSV')),rows,visibleText:await page.locator('body').innerText()}
   note(id,ui)
   write(id+'.json',ui)
   await shot(id)
   return ui
 }
 const move=async(name,loc)=>{note(name,await pos(loc));await hit(loc)}
 const csv=async name=>await get(button('下載 CSV'),name+'.csv')
 const portable=async name=>{
   if(five&&touch)await move('工作檔',button('工作檔'))
   return get(button(five?'下載工作檔':'另存工作檔 JSON'),name+'.json')
 }
 const receive=async file=>send(button(five?'開啟工作檔':'開啟工作檔 JSON'),file)
 const adjust=async (label,wanted)=>{
   const before=await pos(spin)
   const x=before.x+before.width/2,y=before.y+before.height/2
   if(before.inView&&before.centerHits){
      if(touch)await page.touchscreen.tap(x,y)
      else await page.mouse.click(x,y)
   }else{note(label+'-adjust-scroll',before);await hit(spin)}
   const tap=await pos(spin)
   await page.keyboard.type(String(wanted),{delay:50})
   const typed=await pos(spin)
   await page.keyboard.press('Enter')
   await page.waitForTimeout(160)
   const commit=await pos(spin)
   const first={wanted,before,tap,typed,commit}
   note(label+'-first',first)
   write(label+'-first.json',first)
   await shot(label+'-first')
   if(commit.value!==String(wanted)){
      await hit(spin)
      await page.keyboard.press('Control+a')
      await page.keyboard.type(String(wanted))
      await page.keyboard.press('Enter')
      await page.waitForTimeout(150)
      note(label+'-select-all-correction',await pos(spin))
   }
   if(await spin.inputValue()!==String(wanted)){
      const diff=wanted-Number(await spin.inputValue())
      if(Math.abs(diff)<=5)for(let i=0;i<Math.abs(diff);++i)await move('stepper correction',button(diff>0?'增加一份':'減少一份'))
   }
   console.log(a,w,h,label,before.value,'=>',typed.value,'commit',commit.value,'final',await spin.inputValue())
 }
 const mode=async()=>{
   await move('picker open',button(five?'食譜':'挑選食譜'))
   await shot('mode-open')
   await move('picker close',button(five?'關閉食譜':'關閉'))
   await page.waitForTimeout(140)
   await state('mode-return')
 }
 return Object.assign(s,{five,spin,pos,move,state,csv,portable,receive,adjust,mode})
}
module.exports={start,dirs,run,inputs,viewports,prepare,names}

