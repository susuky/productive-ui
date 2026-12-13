const fs=require('fs'),run=require('./runner.cjs')
run(async({page})=>{
let p=await page(320)
let s=await p.locator('#review svg').evaluate(e=>e.outerHTML.slice(0,5000))
console.log(s.slice(0,270))
},'input/product')
