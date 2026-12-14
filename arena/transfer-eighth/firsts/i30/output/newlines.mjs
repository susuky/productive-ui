import {lab} from './lab.mjs'
await lab(async(root,make)=>{
const {p,c,go}=await make(1440,900)
await p.goto(root+'site/#fixtures/workshop.sqlite');await p.waitForSelector('#result td')
for(const mode of ['true','css','plaintext-only']){
 if(mode==='css')await p.addStyleTag({content:'#editor{-webkit-user-modify:read-write-plaintext-only}'})
 if(mode==='plaintext-only')await p.locator('#editor').evaluate(e=>{e.contentEditable='plaintext-only'})
 for(const sql of ['one\ntwo\n\nthree  ','four\n','five\n\n','\nsix\n  \nseven','']){
 await p.locator('#editor').fill(sql)
 console.log(JSON.stringify([mode,sql,await p.locator('#editor').evaluate(e=>[e.innerHTML,e.innerText,e.textContent])]))
 }
}
await c.close()
})
