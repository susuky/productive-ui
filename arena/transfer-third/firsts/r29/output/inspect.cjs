const assert=require('node:assert/strict')
require('./browser.cjs')(async (browser,url)=>{
  for (const [width,height] of [[320,568],[360,640],[375,812],[390,844],[760,900],[1024,768],[1280,720],[1440,900]]) {
    const mobile=width<760
    const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
    page.setDefaultTimeout(2200)
    page.on('pageerror',e=>{console.log(e);process.exitCode=1})
    await page.goto(url+'site/')
    await page.waitForSelector('#details')
    const extents=()=>page.evaluate(()=>{
      const el=id=>document.getElementById(id)
      const dims=id=>el(id).getBoundingClientRect()
      const note=el('note')
      const roomCount=[...document.querySelectorAll('.room')].filter(r=>r.getBoundingClientRect().bottom<=dims('board').bottom+.1).length
      return {w:innerWidth,h:innerHeight,flow:document.body.scrollWidth-innerWidth,overflow:document.scrollingElement.scrollHeight-innerHeight,board:Math.round(el('board').scrollHeight-el('board').clientHeight),visible:roomCount,
        note:[Math.round(dims('note').y), Math.round(dims('note').bottom), note.scrollHeight-note.clientHeight], save:Math.round(dims('save').bottom),title:el('room').innerText.trim().replace(/\s+/g,' '),status:document.querySelector(':checked[type=radio]').value}
    })
    console.log(JSON.stringify(await extents()))
    if ([760,1024,1280].includes(width)) await page.screenshot({path:'output/'+process.argv[2]+'/default-'+width+'.png'})
    const chooser=page.waitForEvent('filechooser')
    if (mobile) await page.tap('#open')
    else await page.click('#open')
    await (await chooser).setFiles('input/samples/evening-shift.json')
    await page.getByText('已匯入工作檔').waitFor()
    console.log('SHIFT',JSON.stringify(await extents()))
    if ([320,390,1024,1440].includes(width)) await page.screenshot({path:'output/'+process.argv[2]+'/import-'+width+'.png'})
    await page.close()
  }
})
