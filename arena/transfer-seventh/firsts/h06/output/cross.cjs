const fs=require('node:fs'),assert=require('node:assert/strict')
require('./browser.cjs')(async ({open,width,log})=>{
 const {ctx,p,hit,key,shot,state,drag}=await open()
 const src=width===1440?320:1440
 const f=p.waitForEvent('filechooser')
 await hit('#main_menu_0_0');await hit('#main_menu_1_2');await hit('#main_menu_2_0')
 await (await f).setFiles('output/final-'+src+'-comparison.json')
 await p.waitForSelector('#proof-tools[data-pinned]')
 const initial=await state()
 await hit('#open-proof')
 await p.waitForTimeout(70)
 await shot('cross')
 assert.equal(await p.locator('#proof-pixels').textContent(),'Split at 74 / 240 px')
 await hit('[data-view="before"]')
 const dl=p.waitForEvent('download')
 await hit('#proof-export')
 const file='output/cross-'+width+'.png'
 await (await dl).saveAs(file)
 const channels=await p.evaluate(async imgs=>{
   async function pixels(url) {
    const i=new Image();i.src=url;await i.decode()
    const c=document.createElement('canvas')
    c.width=i.width;c.height=i.height
    c.getContext('2d').drawImage(i,0,0)
    return c.getContext('2d').getImageData(0,0,c.width,c.height).data
   }
   const [a,b]=await Promise.all(imgs.map(pixels))
   return a.every((v,i)=>v===b[i])&&a.length===b.length?a.length:0
 },['output/final-'+src+'-split.png',file].map(f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64')))
 assert.equal(channels,240*160*4)
 await hit('[data-view="split"]')
 await drag('#proof-image',74/240,.823)
 await hit('#back-editor')
 await p.waitForTimeout(100)
 assert.deepEqual(await state(),initial)
 log('Imported from',src,'re-exported split from full before view with all',channels,'matching channels, moved divider, retained editor.')
 await ctx.close()
})
