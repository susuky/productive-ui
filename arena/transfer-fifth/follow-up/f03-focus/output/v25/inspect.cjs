const fs = require('node:fs')
const { launch, editor, screens } = require('../../replay-support/editor.cjs')
const site = '../../app/dist/editor'
const vendor = '../../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'
const run = async (browser, root, name, id, save) => {
  const errors = []
  const e = await editor(browser, root, screens[0], errors)
  const p = e.page
  p.on("dialog",async d=>{console.log("dialog",d.message());await d.accept()})
  try {
    await e.open(name, id)
    await e.settle()
    if (save) {
      if (root!==vendor) await p.locator('#tool_open').waitFor({state:'hidden'})
      if (!await p.locator('#tool_save').isVisible()) await e.act('#main_button')
      await p.locator('#tool_save').waitFor({state:'visible'})
      console.log('menu', await p.locator('#tool_save').isVisible(),await p.locator('#tool_save_as').isVisible())
      const got=p.waitForEvent('download',{timeout:4000}).catch(()=>null)
      await e.act('#tool_save')
      const file=await got
      if(file){await file.saveAs(save);console.log('SAVE', root, save, file.suggestedFilename())}
      else {await p.screenshot({path:'no-save.png'});console.log('dialog?',(await p.locator('body').innerText()).slice(0,500))}
    } else {
      const geometry = await p.locator('#svgcontent text').evaluateAll(nodes => nodes.map(e => {
        const fields = []
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT)
        for (let n=walk.nextNode();n;n=walk.nextNode()) {
          const range = document.createRange()
          const boxes = []
          for(let i=0;i<n.length;i++){
            range.setStart(n,i);range.setEnd(n,i+1)
            const b=range.getBoundingClientRect()
            boxes.push([n.nodeValue[i],b.x,b.y,b.width,b.height])
          }
          fields.push([n.parentElement.id,n.nodeValue,boxes])
        }
        return {id:e.id, text:e.textContent, ws:getComputedStyle(e).whiteSpace, fields, glyphs:Array.from({length:e.getNumberOfChars()},(_,i)=> { const s=e.getStartPositionOfChar(i), b=e.getExtentOfChar(i);return [i,s.x,s.y,b.width,b.height] }) }
      }))
      fs.writeFileSync(name+'.geometry.json',JSON.stringify(geometry,null,2))
      for(let data of geometry) console.log(data.id,JSON.stringify(data.text),data.glyphs.length, data.glyphs.map(([i,x,y,w])=>i+':'+Math.round(x)+'@'+Math.round(y)).join(' '))
    }
  } finally { await p.context().close(); if(errors.length) console.error(errors) }
}
;(async()=>{const browser=await launch();try{
  if(!fs.existsSync('upstream.svg')) await run(browser,vendor,'tide.svg','sail','upstream.svg')
  await run(browser,site,'tide.svg','sail','direct.svg')
  for(let name of ['tide.svg','upstream.svg','baseline/upstream-round.svg'].filter(f=>fs.existsSync(f))) await run(browser,site,name,name.includes('baseline')?'fir':'sail')
} finally {await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
