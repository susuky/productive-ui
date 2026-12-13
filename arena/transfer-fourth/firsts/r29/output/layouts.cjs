require('./run.cjs')(async({browser,base,phone,desktop})=>{
 const p=await browser.newPage({viewport:desktop});
 for (const mode of ['a','b'])for(const [name,viewport] of Object.entries({desktop,phone})){
 await p.setViewportSize(viewport);await p.goto(base+'output/layouts.html?'+mode);await p.waitForSelector('.active');
 if(mode==='b'&&name==='phone')await p.locator('.active').scrollIntoViewIfNeeded();
 await p.screenshot({path:'output/'+mode+name+'.png'});
 }
})
