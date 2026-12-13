const {once}=require('node:events')
const assert=require('node:assert/strict')
require('./runner.cjs')(async({pageAt,fs})=>{
 const shots=async(p,name)=>p.screenshot({path:'output/'+name+'.png'})
 const p=await pageAt(320,568)
 const d=await pageAt(1280,800)
 const sample=JSON.parse(fs.readFileSync('input/samples/evening-shift.json'))
 await shots(p,'phone-start')
 await shots(d,'desktop-start')
 for (const page of [p,d]){
    const picker=page.waitForEvent('filechooser')
    if(page===p)await page.locator('#open').tap()
    else {await page.keyboard.press('Tab');await page.keyboard.press('Enter')}
    await (await picker).setFiles('input/samples/evening-shift.json')
    await page.waitForFunction(()=>document.getElementById('message').textContent.includes('已匯入'))
    const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('room-ledger/v1')))
    assert.deepStrictEqual(state,sample)
    await shots(page,page===p?'phone-import':'desktop-import')
    console.log(await page.evaluate(()=>({width:innerWidth,height:innerHeight,pageHeight:document.body.scrollHeight,focus:document.activeElement.id})))
 }
 await d.keyboard.press('Tab')
 console.log('tab after import',await d.evaluate(()=>[document.activeElement.name,document.activeElement.value]))
 await d.keyboard.press('Tab')
 console.log('second tab',await d.evaluate(()=>[document.activeElement.id, document.activeElement.value]))
 await shots(d,'desktop-tab')
 await d.close()
 console.log('Ready for x,y raw taps')
 const timer=setTimeout(()=>process.stdin.destroy(),130000)
 try{
  const line=(await once(process.stdin,'data'))[0].toString().trim()
  const points=JSON.parse(line)
  let n=0
  for(const [x,y,s] of points) {
   const hit=await p.evaluate(([x,y])=>{const node=document.elementFromPoint(x,y);return [node.tagName,node.id,node.value,node.closest('button')?.id,scrollY]},[x,y])
   await p.touchscreen.tap(x,y)
   if(s) await p.keyboard.insertText(s)
   const after=await p.evaluate(()=>({focus:document.activeElement.id||document.activeElement.name,state:document.querySelector('#status input:checked').value,room:document.querySelector('#room').innerText,note:document.querySelector('#note').value,message:document.querySelector('#message').textContent,scrollY}))
   console.log('tap',x,y,hit,after)
   await shots(p,'first-'+(++n))
  }
 }finally {clearTimeout(timer);process.stdin.pause();process.stdin.destroy()}
})
