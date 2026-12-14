const {launch,product,sizes}=require('../private/browser.cjs')
const fs=require('node:fs')
;(async()=>{
 const b=await launch(),report={errors:[],angles:[]}
 try{
  const g=await product(b,'../inputs/graph-notes/product',sizes[0],report.errors)
  const p=g.page
  await p.locator('#review svg g.node').first().waitFor()
  await g.act('#editor');await p.waitForFunction(()=>document.activeElement.classList.contains('ace_text-input'))
  await p.keyboard.press('Control+,')
  const button=p.getByText('Vim',{exact:true})
  await button.waitFor()
  report.setting=await button.evaluate(e=>e.outerHTML)
  const mode=p.waitForResponse(resp=>resp.url().includes('keybinding-vim'))
  await button.click()
  report.vim=(await mode).status()
  await p.waitForTimeout(350)
  report.selected=await button.evaluate(e=>e.outerHTML)
  await p.screenshot({path:'graph-notes-1440/vim.png'})
  await p.keyboard.press('Escape');await p.waitForTimeout(300)
  await p.locator('#editor').click({position:{x:125,y:42}});await p.waitForTimeout(200)
  await p.keyboard.press('Escape');await p.keyboard.press('g');await p.keyboard.press('g')
  const pos=()=>p.locator('.ace_cursor').first().boundingBox()
  report.vimTop=await pos();await p.keyboard.press('j');await p.waitForTimeout(100);report.vimAfterJ=await pos()
  await g.context.close()
  const e=await product(b,'../inputs/label-sheet/product',sizes[0],report.errors)
  const page=e.page
  await page.locator('#list button').first().waitFor();await e.act('summary');await e.open('#import','label-sheet-1440/afterShape.json')
  await page.getByText('Night studio, 北場',{exact:true}).waitFor();await e.act(page.locator('#list button').filter({hasText:'Stage'}))
  const state=async()=>({x:await page.locator('[name=x]').inputValue(),y:await page.locator('[name=y]').inputValue(),warning:await page.locator('#warning').innerText(),status:await page.locator('#status').innerText()})
  report.angles.push(await state())
  for(const [name,value] of [['y','85'],['x','72']]){
    await page.locator('[name='+name+']').fill(value);await page.locator('[name='+name+']').press('Enter')
    report.angles.push(await state())
    await page.screenshot({path:'label-sheet-1440/'+name+value+'.png'})
    await e.act('#undo');report.angles.push(await state())
  }
  const box=await page.locator('#paper [data-id=angle-b]').boundingBox()
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+20,box.y+box.height/2+11,{steps:8});await page.mouse.up()
  report.drag=await state();await e.act('#undo');report.dragUndo=await state()
  await e.context.close()
 }finally{
  fs.writeFileSync('discriminating.json',JSON.stringify(report,null,2)+'\n');console.log(report)
  await b.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
