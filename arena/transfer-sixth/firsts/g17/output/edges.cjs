const fs=require('fs'),assert=require('node:assert/strict');
require('./common.cjs')(async({open,sizes})=>{
 const p=await open(sizes[2]);
 const tap=sel=>p.locator(sel).tap();
 const get=k=>p.locator('[name='+k+']').inputValue();
 const change=async(k,value)=>{const f=p.locator('[name='+k+']');await f.fill(value);await f.press('Enter')};
 const sample=JSON.parse(fs.readFileSync('input/product/sample.json'));
 const [one,two]=sample.pages[0].stickers;
 Object.assign(two,{x:12,y:12,date:one.date,color:one.color,motif:one.motif});
 sample.selection={page:'p-front',sticker:one.id};
 await tap('summary');
 const chooser=p.waitForEvent('filechooser');await tap('#import');
 await(await chooser).setFiles({name:'twins.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
 await p.waitForFunction(()=>document.querySelector('#warning').textContent.includes('Overlaps'));
 await p.screenshot({path:'output/coincident.png'});
 assert.match(await p.innerText('#current'),/#1 Studio pass/);
 await tap('#neighbor');assert.match(await p.innerText('#current'),/#2 Studio pass/);
 await tap('#fix');assert.equal(await get('x'),'105');
 await tap('#undo');assert.equal(await get('x'),'12');
 await tap('#redo');assert.equal(await get('x'),'105');
 await tap('#save');
 await tap('#pages button:nth-child(2)');await tap('[data-id=staff]');
 await p.reload();await p.waitForSelector('#pages button');assert.equal(await get('text'),'Volunteer');
 console.log('PASS fully covered identical text/date/motif/color, #2 selected and repaired, undo and redo, navigation alone persisted after Save');
 await change('rotation','17.333');await change('x','-4');
 await p.screenshot({path:'output/rotated-edge.png'});
 assert.match(await p.innerText('#warning'),/safe area/);
 await tap('#fix');assert.doesNotMatch(await p.innerText('#warning'),/safe area/);
 const before=await get('x');
 await p.evaluate(()=>{window.prevSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')}});
 await tap('#save');assert.match(await p.innerText('#toast'),/Export JSON/);
 await p.evaluate(()=>Storage.prototype.setItem=window.prevSet);await tap('#save');
 await p.reload();await p.waitForSelector('#pages button');assert.equal(await get('x'),before);
 console.log('PASS off-page rotated sticker, safe reposition and quota failure/retry');
 for(const [width,height] of [[390,640],[670,700],[671,700],[985,750],[986,750],[1440,900],[320,480]]){
   await p.setViewportSize({width,height});
   assert.equal(await get('text'),'Volunteer');
   const [w,scroll]=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
   console.log('resize',width,height,w,scroll);assert.equal(w,scroll)
 }
 await p.context().close();
});
