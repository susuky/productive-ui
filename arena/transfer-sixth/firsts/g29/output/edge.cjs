const run=require('./harness.cjs')
const fs=require('fs')
const sample=JSON.parse(fs.readFileSync('input/product/sample.json'))
const tag=process.argv[2]||'1'
const base='edge-'+tag+'/'
fs.mkdirSync('output/'+base,{recursive:true})
run(async({app,assert,blocked,errors})=>{
  for(const [w,h] of [[320,480],[390,640],[1440,900]]) {
    const a=await app(w,h)
    const {p,ctx,click,loc,snap,down,mobile}=a
    const value=n=>loc('[name='+n+']').inputValue()
    const field=async (n,v)=>{const f=loc('[name='+n+']');await click(f);await p.keyboard.press('Control+a');await p.keyboard.type(String(v));await p.keyboard.press('Enter')}
    const json=async name=>{await click('summary');await down('#export',base+name+w+'.json');return JSON.parse(fs.readFileSync('output/'+base+name+w+'.json'))}
    try{
      if(process.env.DENY_STORAGE){
        await click('[data-id=studio-21]')
        await field('x',92.25)
        await click('#save')
        console.log('storage',w,await loc('#toast').textContent())
        await snap(base+'unsaved-'+w)
        assert.match(await loc('#toast').textContent(),/unavailable/)
        const out=await json('unsaved')
        assert.equal(out.pages[0].stickers[1].x,92.25)
        assert.equal(out.selection.sticker,'studio-21')
        await ctx.close()
        continue
      }
      const box=await loc('[data-id=workshop]').boundingBox()
      const x=box.x+box.width/2, y=box.y+box.height/2
      const paper=await loc('#paper').boundingBox()
      const move=paper.height*70/297
      if(mobile){
        const cdp=await ctx.newCDPSession(p)
        const touch=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+dy,id:1,radiusX:1,radiusY:1}]})
        await touch('touchStart',0)
        for(let i=1;i<=12;i++)await touch('touchMove',move*i/12)
        await touch('touchEnd')
        await cdp.detach()
        await p.waitForTimeout(600)
      }else{
        await p.mouse.move(x,y)
        await p.mouse.down()
        await p.mouse.move(x,y+move,{steps:12})
        await p.mouse.up()
      }
      await snap(base+'drag-'+w)
      console.log('drag',w,await value('text'),await value('y'))
      assert.equal(await value('text'),'Print workshop')
      assert(Math.abs(Number(await value('y'))-223)<.2)
      const controls=async()=>console.log(await p.evaluate(()=>[document.querySelector('#undo').title,document.querySelector('#redo').title,document.activeElement.id,document.querySelector('#undo').disabled,document.querySelector('#paper').classList.value,document.querySelector('[name=y]').value]))
      await controls()
      await click('#undo')
      await controls()
      await p.waitForTimeout(200)
      await controls()
      assert.equal(await value('y'),'153')
      await click('#redo')
      assert(Math.abs(Number(await value('y'))-223)<.2)
      await field('rotation',16.25)
      assert.match(await loc('#warning').textContent(),/5 mm/)
      await click('#clear')
      await snap(base+'cleared-'+w)
      assert.match(await loc('#status').textContent(),/Ready/)
      const fixed=await json('angled')
      assert.equal(fixed.pages[0].stickers[8].rotation,16.25)
      assert.deepEqual(fixed.pages[0].stickers.slice(0,8),sample.pages[0].stickers.slice(0,8))
      assert.deepEqual(fixed.pages[1],sample.pages[1])
      await click('#save')
      await click('#pages button:nth-child(2)')
      await click('[data-id=staff]')
      await a.open()
      assert.equal(await value('text'),'Volunteer')
      const old=await json('beforeBad')
      fs.writeFileSync('output/'+base+'invalid.json','{"version":1,"pages":[]}')
      await a.upload(base+'invalid.json')
      assert.match(await loc('#toast').textContent(),/Choose/)
      const again=await json('afterBad')
      assert.deepEqual(old,again)
      await a.upload('original.json')
      assert.equal(await value('text'),'Studio pass')
      assert.equal(await value('date'),'2027-03-20')
      await click('#undo')
      assert.equal(await value('text'),'Volunteer')
      const custom=structuredClone(sample)
      custom.pages[1].stickers[4].id='studio-20'
      custom.pages[1].stickers[4].text='Studio pass'
      custom.pages[1].stickers[4].date='2027-03-20'
      custom.selection={page:'p-spare',sticker:'studio-20'}
      fs.writeFileSync('output/'+base+'repeated.json',JSON.stringify(custom))
      await a.upload(base+'repeated.json')
      assert.equal(await loc('#number').textContent(),'#5')
      assert.equal(await value('x'),'132')
      await click('#save')
      await a.open()
      assert.deepEqual(await json('roundtrip'),custom)
      await click('#zoom-in')
      await click('#zoom-in')
      await snap(base+'zoom-'+w)
      await p.setViewportSize(mobile?{width:1440,height:900}:{width:320,height:480})
      await loc('#paper').waitFor()
      await snap(base+'resized-'+w)
      await p.setViewportSize({width:w,height:h})
      assert.equal(await loc('#fit').textContent(),'200%')
      await click('#fit')
      assert.equal(await value('x'),'132')
      console.log('passed edge',w)
    }catch(e){await snap(base+'first-failure-'+w);console.log(errors,blocked);throw e}
    finally{await ctx.close()}
  }
})
