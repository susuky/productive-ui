import {test,sizes} from './test-lib.mjs'
const tag=process.argv[2]||'first'
await test('site',async open=>{
 for(const size of sizes){
  const p=await open(size)
  const w=size[0]
  const shot=async name=>p.screenshot({path:'output/'+tag+'-'+w+'-'+name+'.png'})
  await shot('ready')
  await p.locator('[data-id=studio-21]')[w===1440?'click':'tap']()
  await p.fill('[name=x]','96');await p.keyboard.press('Enter')
  console.log(w,await p.evaluate(()=>[innerWidth,innerHeight,document.scrollingElement.scrollHeight,document.scrollingElement.scrollWidth,scrollY, document.querySelector('#warning').innerText,document.querySelector('#geometry').scrollHeight, document.querySelector('#geometry').clientHeight]))
  await shot('overlap')
  await p.locator('#resolve')[w===1440?'click':'tap']()
  console.log('moved',await p.inputValue('[name=x]'),await p.innerText('#warning'))
  await p.click('#right')
  await shot('rotate')
  if(w<700) {
   await p.tap('#choose')
   await shot('pick')
   await p.tap('#list button:nth-child(2)')
   await p.tap('#edit-words')
   await shot('text')
  }
  await p.context().close()
 }
})
