const assert=require('node:assert/strict')
const fs=require('node:fs')
module.exports=async({newPage,origin})=>{
 const p=await newPage(320)
 await p.goto(origin+'/site/')
 await p.locator('#db-name.ready').waitFor()
 const e=p.locator('#editor')
 const query="  -- Hello \n\nSELECT '木刻 <b> & #3' AS title;  \n\n"
 await e.tap()
 await e.fill(query)
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#download-sql').tap()])
 await d.saveAs('output/spaces.sql')
 assert.equal(fs.readFileSync('output/spaces.sql','utf8'),query)
 await p.reload()
 await p.locator('#db-name.ready').waitFor()
 assert.equal(await e.innerText(),query)
 console.log('PASS UTF-8 exact whitespace, middle and trailing blank lines, no DB tables, reopen')
 await p.context().close()
}
