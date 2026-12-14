import {run} from './host.mjs'
await run(async({open})=>{
 const p=await open(1440,'site/index.html',{permissions:['clipboard-read','clipboard-write']})
 await p.evaluate(()=>{const el=document.createElement("div");el.contentEditable="plaintext-only";el.id="probe";el.style.whiteSpace="pre-wrap";document.body.prepend(el);el.focus()})
 const f=()=>p.locator('#probe').evaluate(el=>[el.innerHTML,el.innerText,getSelection().anchorOffset])
 for (const sql of ["a\nb", "\nabc\n\nxyz\n", "\n", "text", "b\n", "b\n\n", "a\nb\n  \n", "\n\nend"]){
   await p.locator('#probe').evaluate(x=>x.textContent='')
   await p.keyboard.press('Control+a');await p.evaluate(s=>navigator.clipboard.writeText(s),sql);await p.keyboard.press('Control+v')
   console.log('paste',JSON.stringify(sql),await f())
   await p.keyboard.press('Control+a');await p.keyboard.press('Backspace')
   console.log('after deletion',await f())
   await p.keyboard.insertText(sql);console.log('ime input',await f())
 }
 await p.locator('#probe').evaluate(x=>x.textContent='')
 await p.keyboard.type('abc')
 await p.keyboard.press('Enter');console.log('enter',await f())
 await p.keyboard.press('Enter');console.log('enter',await f())
 await p.keyboard.type('def');console.log('typing',await f())
 await p.keyboard.press('Control+z');console.log('undo',await f())
})
