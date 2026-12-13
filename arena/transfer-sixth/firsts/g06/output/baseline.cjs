require('./harness.cjs')(async ({open,fs,base})=>{
 const p=await open();
 await p.waitForSelector('.node');
 await p.locator('.node').first().click();
 await p.screenshot({path:'output/before.png'});
 await p.locator('#editor').click();
 await p.keyboard.press('Control+f');
 console.log('Find',await p.locator('.ace_search').isVisible());
 await p.keyboard.press('Escape');
 await p.evaluate(d=>GraphvizOnline.editor.session.setValueAndRenderGraphImmediately(d),fs.readFileSync('input/dependencies.dot','utf8'));
 await p.waitForFunction(()=>document.querySelectorAll('.node').length===5);
 await p.locator('#share').click();
 await p.waitForFunction(()=>document.querySelector('#shareurl').value.includes('compressed'));
 console.log('Share',await p.inputValue('#shareurl'));
 console.log(await p.evaluate(async()=>{
 const v=await Viz.instance(); let {objects,edges}=JSON.parse(v.render(GraphvizOnline.editor.getValue(),{format:'json'}).output);
 return [objects.map(({name,label,_gvid})=>[name,label,_gvid]),edges.map(({tail,head,_gvid})=>[tail,head,_gvid]),document.querySelector('.node').outerHTML]
 }));
 const m=await open(320,480,await p.inputValue('#shareurl'));await m.waitForSelector('.node');
 await m.screenshot({path:'output/before-phone.png'});
})
