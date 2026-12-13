const run=require('./runner.cjs'),fs=require('fs'),assert=require('assert/strict')
const dir='output/'+process.argv[2]+'/';fs.mkdirSync(dir,{recursive:true})
const dot='digraph graph_test {\n'+Array.from({length:120},(_,i)=>'  // comment '+i+' with a long line of text about graph connections').join('\n')+'\n a -> b;\n}\n'
run(async({page})=>{
for(const w of [1440,390,320]) {
 const p=await page(w), s=n=>p.locator(n), key=x=>p.keyboard.press(x), wait=(n=300)=>p.waitForTimeout(n)
 const click=n=>w>500?s(n).click():s(n).tap()
 const shot=n=>p.screenshot({path:dir+n+w+'.png'})
 try{
 await click('#dot');await click('#editor');await key('Control+a');await p.keyboard.insertText(dot);await wait(500)
 await key('Control+Home');for(let i=0;i<4;i++)await key('PageDown');await key('End');await p.keyboard.insertText(' ANCHOR')
 await wait(600);await shot('before')
 const caret=()=>p.locator('.ace_cursor').first().boundingBox()
 const before=await caret()
 await click('#toggle-btn');await wait(160)
 await click('#dot');await wait(300);await shot('after')
 console.log(w,'caret',before,await caret())
 await p.keyboard.insertText(' AFTER')
 await wait(500)
 const promise=p.waitForEvent('download');await click('#save');let d=await promise;let f=dir+'source'+w+'.json';await d.saveAs(f)
 let out=JSON.parse(fs.readFileSync(f))
 assert(out.dot.includes(' ANCHOR AFTER'))
 assert.equal(out.dot.replace(' ANCHOR AFTER',''),dot)
 console.log(w,'keyboard insert after switch passed')
 }catch(e){console.log(w,e);await shot('failed');process.exitCode=1}
}
})
