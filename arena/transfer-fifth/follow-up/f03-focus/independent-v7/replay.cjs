const { launch, editor } = require('../replay-support/editor.cjs')
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
async function run () {
  const dest = process.argv[2] || 'replay'
  fs.mkdirSync(dest,{recursive:true})
  const errors = []
  const browser=await launch()
  const records = []
  try {
    const {page,act,open,save,settle} = await editor(browser,'../reviewed-v7/site',[320,480],errors)
    async function record (key, exportFile=false) {
      await settle()
      const observation = await page.locator('#svgcontent').evaluate(el => ({
        size: ['width', 'height'].map(k=>Number(el.getAttribute(k))),
        layers: Array.from(el.querySelectorAll('g.layer > title'),n=>n.textContent),
        objects: Array.from(el.querySelectorAll('rect,line,circle,ellipse,text,path'),n=>n.id),
        text: Array.from(el.querySelectorAll('text'),n=>n.textContent)
      }))
      await page.screenshot({path:path.join(dest,key+'.png')})
      const row = {step:key,canvas:observation}
      if (exportFile) {
        row.file = key+'.svg'
        row.suggestedName = await save(path.join(dest,row.file))
      }
      records.push(row)
    }
    await record('blank')
    await open('jade.svg','tile')
    await record('open')
    await act('#tool_undo')
    await record('undo',true)
    await record('undoAfter')
    await act('#tool_redo')
    await record('redo',true)
    fs.writeFileSync(path.join(dest,'canvas.json'),JSON.stringify({records,errors},null,2))
  } finally {await browser.close()}
  execFileSync('/usr/bin/python3',['readback.py',dest],{stdio:'inherit'})
}
run().catch(err=>{console.error(err);process.exitCode=1})
