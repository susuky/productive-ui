const run=require('./shared.cjs')
run(async (make,assert)=>{
  const {page:p,errors}=await make(1110,730)
  const pageDraw=await p.evaluate(()=>{
    let nchecks=0,totalCombos=0
    for(let i=0;i<150;i++){
      const count=1+i%7,dimensions=[]
      const sources=[]
      for(let j=0;j<count;j++){
        const mix=17*i+59*j
        const sign=(mix%4<2?1:-1)
        const n=100+mix%90
        const lo=mix%85-40,hi=lo+mix%60
        const m=(i+j)%3===0?1000:1
        dimensions.push({name:'Part ',id:String(j),unit:m===1000?'mm':'µm',nominal:n/m,lower:lo/m,upper:hi/m,direction:sign})
        sources.push({min:(n+lo)*sign,max:(n+hi)*sign,n:n*sign,span:hi-lo})
      }
      const a={name:'Fixture',id:'abc',dimensions}
      const values=[]
      for(let combo=0;combo<2**count;combo++){
        values.push(sources.reduce((acc,part,k)=>acc+(combo&(2**k)?part.max:part.min),0))
        totalCombos++
      }
      const g=compute(a)
      if(g.min!==Math.min(...values)||g.max!==Math.max(...values)||g.nom!==sources.reduce((s,d)=>s+d.n,0)||
        g.parts.some(({span},k)=>span!==sources[k].span))throw Error('Mismatch '+i)
      nchecks++
    }
    return {nchecks,totalCombos}
  })
  console.log('PASS exhaustive independent endpoint grouping',pageDraw)
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'new')
  await p.keyboard.press('Enter')
  await p.keyboard.type('Keyboard project')
  await p.keyboard.press('Tab')
  await p.keyboard.press('Control+a')
  await p.keyboard.type('KBD')
  await p.keyboard.press('Enter')
  assert.equal(await p.textContent('#name'),'Keyboard project')
  await p.focus('[data-act="add"]')
  await p.keyboard.press('Space')
  await p.keyboard.type('Turned hub')
  await p.keyboard.press('Tab')
  await p.keyboard.press('Control+a')
  await p.keyboard.type('K01')
  for(let i=0;i<3;i++)await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.key),'nominal')
  for(const n of ['16.500','-0.300','0.125']){
    await p.keyboard.press('Control+a')
    await p.keyboard.type(n)
    await p.keyboard.press('Tab')
  }
  assert.deepEqual(await p.locator('#metrics strong').allTextContents(),['16.200','16.500','16.625'])
  await p.keyboard.press('Control+s')
  await p.keyboard.type('Scheme A')
  await p.keyboard.press('Enter')
  await p.fill('[data-row="0"] [data-key="nominal"]','')
  await p.reload()
  assert.equal(await p.textContent('#saved'),'Draft with errors')
  await p.click('[data-act="open"]')
  await p.screenshot({path:'output/open.png'})
  await p.click('[data-act="restore"]')
  assert.deepEqual(await p.locator('#metrics strong').allTextContents(),['16.200','16.500','16.625'])
  await p.keyboard.press('Control+z')
  assert.equal(await p.inputValue('[data-row="0"] [data-key="nominal"]'),'')
  await p.keyboard.press('Control+y')
  assert.equal(await p.inputValue('[data-row="0"] [data-key="nominal"]'),'16.500')
  console.log('PASS keyboard navigation, Ctrl+S, recovery from invalid draft after reload, undo/redo')
  await p.close()
  assert.deepEqual(errors,[])
  const {page:m,errors:err}=await make(320,720)
  const test={id:'轴—longlonglonglonglonglonglonglonglongID',name:'Very long working title with repeated words and numbers 0123456789012345678901234567890123456789012345',dimensions:Array.from({length:12},(_,i)=>({name:'Bearing washer, long part number 133.890',id:'D-'+(321+i),direction:i%2?1:-1,unit:i%2?'mm':'µm',nominal:i%2?1234.678:1234567,lower:i%2?-1:-3000,upper:i%2?0:10}))}
  await m.setInputFiles('#pick',{name:'long.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(test))})
  await m.waitForFunction(()=>document.querySelectorAll('.row').length===12)
  await m.screenshot({path:'output/long-title.png'})
  await m.locator('[data-row="11"] input[data-key="lower"]').tap()
  await m.screenshot({path:'output/long-fields.png'})
  assert.equal(await m.isVisible('#floating'),true)
  for(const w of [320,350,375,390,440,540,610,730,731,768,850,851,900,1024,1025,1100,1440]){
    await m.setViewportSize({width:w,height:690})
    const x=await m.evaluate(()=>[innerWidth,document.body.scrollWidth,document.documentElement.scrollWidth])
    assert.deepEqual(x,[w,w,w])
  }
  console.log('PASS long names, ID, 12 mixed parts, 17 widths 320–1440, no page overflow and sticky readout')
  await m.close()
  assert.deepEqual(err,[])
})
