const {chromium}=require('playwright')
;(async()=>{
  const b=await chromium.launch({headless:true});
  for (const width of [1240,320]) for (const variant of ['spread','aside']){
    const p=await b.newPage({viewport:{width,height:width===320?568:825}})
    await p.goto('file://'+process.cwd()+'/work/original/index.html')
    await p.evaluate(v=>{
      const form=document.createElement('form')
      form.innerHTML='<b>Morrow bowl</b> <select><option>Lower shelf</option><option>Upper shelf</option></select><label>X <input value="20"></label><label>Y <input value="20"></label><button>Move</button>'
      document.querySelector('#shelves').after(form)
      document.querySelector('main').className=v
      form.onsubmit=e=>{e.preventDefault(); state.pieces[0].x=Number(form.querySelector('input').value);render()}
    },variant)
    await p.addStyleTag({content:`body{font:14px/1.4 system-ui}header,main{padding:12px}h1{font-size:22px}header p{display:none}input{width:4em}form{background:white;padding:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}form>*{margin:0}select,input{min-height:36px}main.aside{display:grid;grid-template-columns:1fr 300px;gap:10px}.aside .toolbar,.aside #pieces{grid-column:1/-1}.aside form{align-content:start}.aside form b,.aside form select{width:100%}#shelves{gap:16px;margin-bottom:14px}.shelf h2{font-size:18px}button{padding:6px 10px;min-height:36px}.toolbar{margin-bottom:12px}.toolbar input{width:110px}.shelf svg{background:#eee6d9} @media(max-width:600px){main.aside{display:flex;flex-direction:column}.aside .shelf:nth-child(2){display:none}.spread #shelves{display:flex;flex-wrap:wrap}.spread .shelf{width:100%}.spread form{position:sticky;bottom:0}.toolbar input{display:none} .shelf p{margin:0 0 4px}}`})
    await p.fill('main form input','45');await p.click('main form button')
    console.log(width,variant,await p.locator('.piece').first().textContent())
    await p.screenshot({path:'work/'+variant+width+'.png'})
    await p.close()
  }
  await b.close()
})()
