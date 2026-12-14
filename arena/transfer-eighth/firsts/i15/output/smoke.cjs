const env=require('./env.cjs');
env('site',async(url,newPage,dims)=>{
 for(const dim of dims) {
  const p=await newPage(dim)
  await p.goto(url+(dim[0]===390?'':'#fixtures/workshop.sqlite'))
  await p.waitForTimeout(400)
  console.log(dim,await p.evaluate(()=>({
    viewport:[innerWidth,innerHeight,document.documentElement.scrollWidth], body:document.body.innerText, sql:document.querySelector('sqlime-editor').value
  })))
  await p.screenshot({path:'output/first-'+dim[0]+'.png'})
  if(dim[0]<600){
    await p.tap('#workspace')
    await p.screenshot({path:'output/first-ws-'+dim[0]+'.png'})
    await p.tap('#close-files')
  }
  await p.locator('#editor').focus()
  await p.keyboard.press('Control+a')
  await p.keyboard.insertText('SELECT 1;\nSELECT 2;\n')
  console.log('sql after input',JSON.stringify(await p.innerText('#editor')))
  await p.keyboard.press('Control+Enter')
  console.log('result',await p.innerText('#result'))
  await p.reload()
  await p.waitForTimeout(300)
  console.log('reloaded',JSON.stringify(await p.innerText('#editor')))
  await p.context().close()
 }
})
