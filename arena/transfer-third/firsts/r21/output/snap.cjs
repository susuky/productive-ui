module.exports = async ({open,shift,sample}) => {
 const stage = process.argv[3] || 'first'
 for(const [w,h] of [[1366,768],[390,844],[320,568],[1024,768]]) {
  const p = await open(w,h)
  const snap = async tag => {
   await p.screenshot({path:'output/'+stage+'-'+w+tag+'.png'})
   console.log(w,h,tag,await p.evaluate(()=>[document.body.scrollWidth,document.documentElement.scrollHeight,...['#rooms','#room','#note','#save','#next'].map(id=>{const r=document.querySelector(id).getBoundingClientRect();return [r.y,r.height].map(Math.round).join('+')})].join(' ')))
  }
  await snap('')
  if(w===320 || w===1024) {
   await p.locator('#file').setInputFiles(sample)
   await p.waitForFunction(()=>document.querySelector('#name').textContent==='交誼廳')
   await snap('-import')
   await p.locator('#note').fill('茶水櫃少一個杯子\n請晚班補上\n已完成巡檢')
   await snap('-draft')
  }
  await p.close()
 }
}
