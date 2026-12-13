import {run} from './runtime.mjs'
await run('site',async(browser,url)=>{
const p=await browser.newPage({viewport:{width:1240,height:780}})
p.on('pageerror',e=>console.log('ERR',e.stack))
p.on('console',m=>console.log('LOG',m.text().slice(0,180)))
p.setDefaultTimeout(2500)
await p.goto(url)
await p.screenshot({path:'output/initial-repeat-v1.png'})
console.log(await p.evaluate(()=>[editor.node.childs[2].childs[0].getPath(),document.querySelector('#target').innerText,document.querySelector('[data-active]')?.outerHTML.slice(0,1000),document.querySelector('.jsoneditor-tree').getBoundingClientRect(),document.querySelector('body').scrollWidth]))
await p.locator('#toggle').click()
await p.locator('#note').fill('週三多帶一本。')
await p.locator('.jsoneditor-expand-all').click()
await p.locator('.jsoneditor-number').last().click()
console.log(await p.evaluate(()=>[document.querySelector('#target').innerText,document.querySelector('#toggle').innerText]))
await p.locator('#toggle').click()
await p.locator('#note').fill('西區留一本給讀書會，週五送到。')
await p.locator('.bookmark').first().click()
for(const width of [1240,390,320]){
 await p.setViewportSize({width,height:width===320?568:780})
 await p.locator('#target').click()
 await p.screenshot({path:'output/paint-'+width+'-repeat-v1.png'})
 console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('#target').innerText,document.querySelector('[data-active]')?.getBoundingClientRect().top,document.activeElement.outerHTML.slice(0,100)]))
}
})
