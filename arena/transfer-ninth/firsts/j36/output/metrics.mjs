import { run } from './harness.mjs'
await run(async({page})=>console.log(await page.evaluate(()=>{
 const c=document.createElement('canvas').getContext('2d')
 c.font='1000px "Source Code Pro"'
 return {cell:window.__asciiflow__.getCellSize(),glyphs:[...'Xy┌┐└┘─│┼►◄▼▲'].map(s=>{const m=c.measureText(s);return [s,m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent]})}
})),[[320,480]])
