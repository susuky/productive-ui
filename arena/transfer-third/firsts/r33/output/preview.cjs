const {run, assert, shot, load, state, sample} = require('./browser.cjs')
const phase = process.argv[2]||'first'
run(async pageFor => {
  for (const [w,h] of [[1366,768],[320,568],[390,844],[360,640],[899,680],[1024,768]]) {
    const p=await pageFor(w,h)
    const info=()=>p.evaluate(()=>({
      viewport:[window.innerWidth,window.innerHeight],
      doc:[document.body.scrollWidth,document.body.scrollHeight],
      overflow:[...document.querySelectorAll('button, .choices label, .place, .floor-tag, h1')].filter(x=>x.scrollWidth>x.clientWidth).map(x=>x.textContent.trim()),
      selected:document.querySelector('#room').textContent,
      checked:document.querySelector('input[type=radio]:checked')?.value,
      layout:['#list','#room','#note','#save','#next'].map(selector=>{
        const {x,y,width,height}=document.querySelector(selector).getBoundingClientRect()
        return [selector,...[x,y,width,height].map(Math.round)]
      })
    }))
    await shot(p,phase+'-'+w)
    console.log(await info())
    await load(p)
    await shot(p,phase+'-'+w+'-loaded')
    assert.deepEqual(await state(p),sample)
    await p.locator('.choices label').filter({hasText:'待修'}).click()
    await shot(p,phase+'-'+w+'-dirty')
    console.log('dirty',await info())
    await p.close()
  }
}).catch(err=>{console.error(err);process.exitCode=1})
