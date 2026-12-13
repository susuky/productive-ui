const {sample,source,snap,read,run}=require('./runner.cjs'),assert=require('node:assert/strict')
run(async({open})=>{
 for(const [width,height] of [[1344,768],[320,480]]){
 const p=await open(width,height,width<500)
 const chooser=p.waitForEvent('filechooser')
 await p.click('#openbutton')
 await (await chooser).setFiles(sample)
 await p.waitForFunction(text=>editor.getValue()===text,source)
 await snap(p,'original-'+width)
 await p.click('#browsersavebutton')
 assert.equal(await p.evaluate(()=>localStorage.getItem('content')),source)
 await p.waitForTimeout(400)
 await snap(p,'original-save-'+width)
 console.log('Opened and saved exact source',width,await p.evaluate(()=>({viewport:innerWidth,bar:document.getElementById('navbar').getBoundingClientRect().height})))
 }
},'input/app')
