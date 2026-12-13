const {init,run,inputs,viewports}=require('./base.cjs')
const names=['香菇雞肉炊飯','蔥花蛋拌飯','香菇豆腐蛋花湯','鮮菇煎蛋','檸檬蛋']
async function prepare(s,pre=''){
 const {alias:a,page,hit,button,send,shot,note}=s
 const five=a==='P05'
 await send(button(five?'匯入食譜 JSON':'匯入食譜'),inputs)
 await shot(pre+'imported')
 for(let i=0;i<4;++i){
  if(!five&&i===1)await hit(button('挑選食譜'))
  await hit(page.getByRole('button',{name:new RegExp('^加入.*'+names[i])}))
  if(i===1||i===3)await shot(pre+'chosen'+(i+1))
 }
 if(!five)await hit(button('完成 · 4 道'))
 for(const i of [3,2,0,1]){
   const title=names[i]
   if(i!==3)await hit(page.getByRole('button',{name:new RegExp((five?'^':'^切換到 ')+title+' [0-9]+ 份$')}))
   const spin=page.getByRole('spinbutton',five?{}:{name:title+' 份數'})
   const before=await spin.inputValue()
   const group=five?page:page.getByRole('group',{name:title+' 份數'})
   const diff=[3,1,2,2][i]-Number(before)
   for(let k=0;k<Math.abs(diff);++k)await hit(button(diff>0?'增加一份':'減少一份',group))
   note('planned',{title,before,after:await spin.inputValue()})
   if(i===1||i===3)await shot(pre+'planned'+(i+1))
 }
 await page.waitForTimeout(300)
}
async function visual(b){
 for(const a of ['P05','P01']){
 const s=await init(b,a,...viewports[0])
 try{
 await s.shot('initial')
 await prepare(s)
 await s.shot('active')
 console.log(a,(await s.page.locator('body').innerText()).slice(0,680));
 const file=await s.get(s.button(a==='P05'?'下載工作檔':'另存工作檔 JSON'),'visual-work.json')
 await s.context.close()
 for(const [w,h] of viewports.slice(1)){
   const p=await init(b,a,w,h)
   await p.shot('initial')
   await p.send(p.button(a==='P05'?'開啟工作檔':'開啟工作檔 JSON'),file)
   if(w===390&&h===844)console.log((await p.page.locator('body').ariaSnapshot()).slice(-650))
   await p.shot('on-open')
   await p.context.close()
 }
 }catch(e){console.log(e.message);try{console.log((await s.page.locator('body').ariaSnapshot()).slice(0,2000))}catch{}}
 }
}
if(require.main===module)run(visual)
module.exports={prepare,names}
