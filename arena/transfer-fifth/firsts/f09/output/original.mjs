import {start,browser} from './browser.mjs'
for(const [width,height] of [[320,480],[1280,800]]) {
 let p
 try{
 p=await start(width,height,'before'+width)
 await p.open()
 await p.shot('draw')
 console.log(width,await p.locator('#svgcontent').boundingBox())
 await p.hit(78,76)
 if(width>600)await p.hit(115,75,true)
 await p.shot('selected')
 console.log(await p.paint())
 if(width>600){await p.press('#palette #js-se-palette [data-rgb="#007fff"]');console.log(await p.paint());await p.press('#tool_undo');console.log(await p.paint())}
 } catch(e){ console.log(e);await p?.shot('fail')}
}
await browser.close()
