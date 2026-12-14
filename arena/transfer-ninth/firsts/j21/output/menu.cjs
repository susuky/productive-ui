const {run,assert,fs}=require('./harness.cjs')
run(async({page,ctx,mobile,width,height,tid,txt,use,drawing,drag,paste,shot,origin})=>{
  const svg=tid('svg-preview').locator('svg')
  const focused=()=>page.evaluate(()=>document.activeElement.innerText)
  const press=k=>page.keyboard.press(k)
  const equalRows=async(l,s)=>assert.deepEqual(await l.locator('text').allTextContents(),s.split('\n'))
  const inspect=async()=>console.log('layout',await page.evaluate(()=>({
    width:[innerWidth,document.documentElement.scrollWidth],height:innerHeight,
    boxes:[...document.querySelectorAll('[data-testid="export-dialog"] button,[data-testid="svg-preview"],[data-testid="svg-preview"] svg')].map(el=>{const {x,y,width,height}=el.getBoundingClientRect();return [el.nodeName==="BUTTON"?el.innerText:el.nodeName,...[x,y,width,height].map(Math.round)]})
  })))
  async function save(text){
    const [d]=await Promise.all([page.waitForEvent('download'),use(tid('download-svg'))])
    assert.equal(d.suggestedFilename(),'asciiflow.svg')
    await d.saveAs('output/download.svg')
    fs.copyFileSync('output/download.svg','output/test-'+width+'.svg')
    const standalone=await ctx.newPage()
    try{
      await standalone.goto(origin+'/download.svg')
      await standalone.evaluate(()=>document.fonts.ready)
      assert.equal(await standalone.locator('parsererror').count(),0)
      assert.equal(await standalone.locator('script,foreignObject,image').count(),0)
      await equalRows(standalone,text)
      console.log('standalone',await standalone.evaluate(()=>{
        const root=document.documentElement
        const {width,height}=root.viewBox.baseVal
        const rows=[...document.querySelectorAll('text')].map(v=>v.getBBox())
        const sel=window.getSelection()
        sel.selectAllChildren(root.querySelector('g'))
        return {width,height,ns:root.namespaceURI,fonts:[...document.fonts].map(f=>[f.family,f.status]),selection:sel.toString().slice(0,100),clipped:rows.some(r=>r.x<0||r.y<0||r.x+r.width>width||r.y+r.height>height)}
      }))
      if(!mobile) await standalone.locator('svg').screenshot({path:'output/standalone.png'})
    }finally{await standalone.close()}
  }
  if(!mobile){
    await paste(fs.readFileSync('input/inputs/api.txt','utf8').replace('API          ','API <&> "Z"  '))
    for(let i=0;i<13;i++){
      await press('Tab')
      if(await focused()==='export')break
    }
    assert.equal(await focused(),'export')
    await press('Enter')
    console.log('opened, focused',await focused())
    for(let i=0;i<3;i++)await press('Tab')
    assert.equal(await focused(),'SVG')
    await press('Space')
  }else{
    await use(tid('tool-boxes'))
    await drag(40,height/2-84,width-40,height/2+84)
    assert((await drawing()).includes('┌'))
    await use(tid('export-button'))
    await use(tid('export-dialog').getByText('SVG',{exact:true}))
  }
  const original=await drawing()
  assert(original.length>0)
  await equalRows(svg,original)
  await inspect()
  await shot('svg')
  await save(original)
  const charBtn=page.getByRole('button',{name:/character set/})
  const wrapBtn=page.getByRole('button',{name:/wrap:/})
  if(!mobile){
    for(let i=0;i<7&&!(await focused()).includes('extended');i++)await press('Shift+Tab')
    assert((await focused()).includes('extended'))
    console.log('settings focus',await focused())
    await press('Enter'); await press('ArrowDown'); await press('Enter')
    await press('Tab');await press('Space');await press('End');await press('Enter')
  }else{
    await use(charBtn);await use(txt('basic'))
    await use(wrapBtn)
    if(width===320)await shot('menu')
    await use(txt('; semicolon'))
  }
  const wrapped=original.split('\n').map(s=>'; '+s.replace(/[└┘┐┌┬]/g,'+').replaceAll('─','-').replaceAll('│','|').replaceAll('►','>')).join('\n')
  await equalRows(svg,wrapped)
  await inspect()
  await save(wrapped)
  await use(tid('export-dialog').getByText('text',{exact:true}))
  await use(txt('[preview]'))
  assert.equal(await tid('export-text').textContent(),wrapped)
  await use(tid('copy-to-clipboard'))
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),wrapped)
  if(!mobile){await press('Escape');assert.equal(await focused(),'export')}
  else await use(tid('export-button'))
  assert.equal(await drawing(),original)
  await use(txt('[undo]'))
  assert.equal(await drawing(),'')
  await use(txt('[redo]'))
  assert.equal(await drawing(),original)
  await page.reload()
  await tid('export-button').waitFor()
  assert.equal(await drawing(),original)
  await use(tid('export-button'))
  await use(tid('export-dialog').getByText('SVG',{exact:true}))
  await equalRows(svg,wrapped)
  console.log('two SVG downloads, settings, clipboard, original drawing, undo/redo and reload passed')
},[[320,480]])
