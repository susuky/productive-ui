const env=require('./env.cjs')
env('site',async(url,newPage,dims)=>{
 const p=await newPage(dims[0])
 await p.goto(url)
 await p.waitForFunction(()=>document.getElementById('local-state').innerText)
 for(let method of ['fill','type','insertText','set'])for(let s of ['test\n','\n','two\n\n','multi\nmore','x\n\nselect 2;\n\n','hi\n\nthere','x\n   y\n','']){
   await p.evaluate(()=>{editor.value='';editor.focus()})
   if(method==='fill') await p.locator('#editor').fill(s)
   if(method==='type') await p.keyboard.type(s)
   if(method==='insertText') await p.keyboard.insertText(s)
   if(method==='set') await p.evaluate(s=>editor.value=s,s)
   console.log(method,JSON.stringify([s,...await p.evaluate(()=>[editor.innerHTML,editor.innerText,editor.textContent,editor.value])]))
 }
})
