import {lab} from './lab.mjs'
await lab(async(root,make)=>{
 const {p,c}=await make(1440,900)
 try{
   if(process.argv[2]==='isolated') {
    await p.route('**/test/suite.js',async r=>{
      const response=await r.fetch()
      const code=(await response.text()).replace('    await testLoadGist();','').replace('    await testLoadGistInvalid();','').replace('    localStorage.removeItem("sqlime.query.new.db");','    localStorage.removeItem("sqlime.workspace./site/");\n    localStorage.removeItem("sqlime.query.new.db");')
      await r.fulfill({response,body:code})
    })
   }
   await p.goto(root+'site/test/suite.html')
   await p.locator('iframe').evaluate(el=>{el.width=1440;el.height=900})
   await p.waitForFunction(()=>/All tests passed|FAILED/.test(document.querySelector('#console').innerText),null,{timeout:29000})
 }catch(e){console.log(e.message)}
 console.log(await p.locator('#console').innerText())
 await c.close()
})
